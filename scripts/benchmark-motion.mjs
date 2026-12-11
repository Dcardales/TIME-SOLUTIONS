import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const override = process.argv.slice(2);
if (override.length && override.length !== 4) {
  throw new Error('Uso: node scripts/benchmark-motion.mjs <A> <B> <C> <evidencias>');
}

const [baseline, before, after, output] = override.length ? override : [
  '.cache/motion-baseline', '.cache/motion-fix-001/before',
  '.cache/motion-fix-001/after', '.cache/motion-fix-001',
];
await mkdir(output, { recursive: true });

const mime = {
  '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.woff2': 'font/woff2', '.js': 'text/javascript', '.css': 'text/css',
};

async function serve(directory) {
  const root = resolve(directory);
  const server = createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname.replace(/^\/time-solutions-web(?=\/)/, '');
    const file = resolve(root, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(root + sep)) return response.writeHead(404).end();
    try {
      const body = await readFile(file);
      response.setHeader('Content-Type', mime[extname(file)] ?? 'application/octet-stream');
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { server, url: 'http://127.0.0.1:' + server.address().port + '/' };
}

const builds = { A: baseline, B: before, C: after };
const profiles = [
  { name: 'desktop', width: 1440, height: 900, windowMs: 2500 },
  { name: 'mobile', width: 390, height: 844, windowMs: 2500 },
  { name: 'limited', width: 390, height: 844, windowMs: 4500, slow: true },
];
const traceNames = ['Paint', 'Layout', 'UpdateLayoutTree', 'RunTask', 'DroppedFrame'];

async function openSample(browser, viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  const client = await context.newCDPSession(page);
  await client.send('Network.enable');
  await client.send('Network.setCacheDisabled', { cacheDisabled: true });
  return { context, page, client };
}

async function record(client) {
  const events = [];
  client.on('Tracing.dataCollected', ({ value }) => events.push(...value));
  await client.send('Tracing.start', {
    categories: 'devtools.timeline,blink.user_timing,toplevel,benchmark',
    transferMode: 'ReportEvents',
  });
  return async () => {
    const done = new Promise((resolve) => client.once('Tracing.tracingComplete', resolve));
    await client.send('Tracing.end');
    await done;
    return events;
  };
}

function traceWindow(events, startMark, endMark) {
  const start = events.find(({ name }) => name === startMark);
  const end = events.find(({ name, pid, tid }) => name === endMark && pid === start?.pid && tid === start?.tid);
  if (!start || !end) throw new Error('Faltan marcas temporales de la traza');
  const durationMs = (end.ts - start.ts) / 1000;
  const items = events.filter(({ ts, pid, tid }) => ts >= start.ts && ts < end.ts && pid === start.pid && tid === start.tid);
  const stages = Object.fromEntries(traceNames.map((name) => {
    const eventName = name === 'RunTask' ? 'ThreadControllerImpl::RunTask' : name;
    const matches = items.filter((entry) => entry.name === eventName);
    const totalMs = matches.reduce((sum, entry) => sum + Math.min(entry.dur ?? 0, end.ts - entry.ts), 0) / 1000;
    return [name, { count: matches.length, totalMs, perSecondMs: totalMs * 1000 / durationMs }];
  }));
  return { durationMs, stages };
}

async function sample(browser, url, profile, rawPath) {
  const { width, height, windowMs, slow } = profile;
  const { context, page, client } = await openSample(browser, { width, height });
  try {
    if (slow) {
      await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await client.send('Network.emulateNetworkConditions', {
        offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750,
      });
    }

    await page.addInitScript((windowMs) => {
      performance.mark('motion-start');
      const metrics = { lcp: 0, cls: 0, shifts: [], longTasks: [], frames: [] };
      window.motionBenchmark = new Promise((resolve) => {
        const start = performance.now();
        const end = start + windowMs;
        const receive = (entry) => {
          if (entry.startTime > end) return;
          if (entry.entryType === 'largest-contentful-paint') metrics.lcp = entry.startTime;
          if (entry.entryType === 'layout-shift' && !entry.hadRecentInput) {
            metrics.shifts.push({
              time: entry.startTime,
              value: entry.value,
              sources: entry.sources.map(({ node, previousRect, currentRect }) => ({
                element: node?.nodeName,
                className: node?.getAttribute?.('class'),
                before: previousRect.toJSON(),
                after: currentRect.toJSON(),
              })),
            });
          }
          if (entry.entryType === 'longtask') metrics.longTasks.push(entry.duration);
        };
        const observers = ['largest-contentful-paint', 'layout-shift', 'longtask'].map((type) => {
          const observer = new PerformanceObserver((list) => list.getEntries().forEach(receive));
          observer.observe({ type, buffered: true });
          return observer;
        });
        let previous;
        function tick(time) {
          if (time >= end) return;
          if (previous !== undefined) metrics.frames.push(time - previous);
          previous = time;
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        setTimeout(() => {
          for (const observer of observers) {
            observer.takeRecords().forEach(receive);
            observer.disconnect();
          }
          let sessionStart = -Infinity;
          let previousShift = -Infinity;
          let sessionScore = 0;
          for (const { time, value } of metrics.shifts) {
            if (time - previousShift >= 1000 || time - sessionStart >= 5000) {
              sessionStart = time;
              sessionScore = 0;
            }
            previousShift = time;
            sessionScore += value;
            metrics.cls = Math.max(metrics.cls, sessionScore);
          }
          performance.mark('motion-end');
          resolve(metrics);
        }, windowMs);
      });
    }, windowMs);
    const stop = await record(client);
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    const metrics = await page.evaluate(() => window.motionBenchmark);
    const events = await stop();
    if (rawPath) await writeFile(rawPath, gzipSync(JSON.stringify({ traceEvents: events })));
    return { metrics, trace: traceWindow(events, 'motion-start', 'motion-end') };
  } finally {
    await context.close();
  }
}

async function activity(browser, url, scenario) {
  const { context, page, client } = await openSample(browser, { width: 1440, height: 900 });
  try {
    await page.goto(url);
    if (scenario === 'hidden') {
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { value: true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
    } else if (scenario === 'offscreen') {
      await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    }
    // Let intersection delivery and the new visual state settle before starting the window.
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const paused = await page.locator('.circuit-nodes').evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).animationPlayState));
    const stop = await record(client);
    await page.evaluate(async (scenario) => {
      performance.mark('activity-start');
      const end = performance.now() + 1200;
      for (let frame = 0; performance.now() < end; frame++) {
        if (scenario === 'scroll') {
          scrollTo({ top: frame % 2 ? 0 : document.documentElement.scrollHeight, behavior: 'instant' });
        }
        await new Promise(requestAnimationFrame);
      }
      performance.mark('activity-end');
    }, scenario);
    return { paused, trace: traceWindow(await stop(), 'activity-start', 'activity-end') };
  } finally {
    await context.close();
  }
}

async function sizes(root) {
  const pages = {};
  for (const route of ['index.html', 'reparaciones/index.html']) {
    const html = await readFile(resolve(root, route), 'utf8');
    pages[route] = {
      gzipHtml: gzipSync(html).length,
      inlineCss: Buffer.byteLength([...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1]).join('')),
      inlineModules: Buffer.byteLength([...html.matchAll(/<script\b[^>]*type="module"[^>]*>([\s\S]*?)<\/script>/g)].map((match) => match[1]).join('')),
    };
  }
  return pages;
}

const sites = {};
let browser;
try {
  for (const [name, root] of Object.entries(builds)) sites[name] = await serve(root);
  browser = await chromium.launch();
  const result = { chromium: browser.version(), builds, profiles, samples: [], activity: [], sizes: {} };
  for (const [name, root] of Object.entries(builds)) result.sizes[name] = await sizes(root);
  const names = Object.keys(sites);
  for (const profile of profiles) {
    for (let repeat = 0; repeat < 3; repeat++) {
      for (const build of [...names.slice(repeat), ...names.slice(0, repeat)]) {
        const trace = profile.name === 'desktop' && repeat === 0
          ? resolve(output, 'trace-' + build + '-desktop.json.gz') : undefined;
        result.samples.push({ build, profile: profile.name, repeat, ...await sample(browser, sites[build].url, profile, trace) });
      }
    }
    console.log('Perfil completado', profile.name);
  }
  for (const scenario of ['scroll', 'offscreen', 'hidden']) {
    for (let repeat = 0; repeat < 3; repeat++) {
      for (const build of [...names.slice(repeat), ...names.slice(0, repeat)]) {
        result.activity.push({ build, scenario, repeat, ...await activity(browser, sites[build].url, scenario) });
      }
    }
  }
  await writeFile(resolve(output, 'benchmark.json'), JSON.stringify(result, null, 2));
} finally {
  await browser?.close();
  Object.values(sites).forEach(({ server }) => server.close());
}
