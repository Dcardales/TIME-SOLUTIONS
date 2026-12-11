import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { fixtureWhatsAppPath, pagesUrl, repairsFixtureUrl, responsiveWidths } from './targets';

const portfolioPath = 'reparaciones/';
const generalMessage = 'Hola, TIME SOLUTIONS. Encontré su página web y me gustaría recibir información sobre sus servicios técnicos.';
const commercialPath = '/573215576118';
const capturesDir = 'docs/screenshots/002';

test.beforeEach(async ({ page }) => {
  await page.route('https://wa.me/**', (route) => route.abort());
});

test('el portafolio vacío tiene navegación y conserva la opción de contacto', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#trabajos')).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Navegación principal', exact: true })
    .getByRole('link', { name: 'Reparaciones' }).click();
  await expect(page).toHaveURL(/\/reparaciones\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Reparaciones exitosas y trabajos realizados');
  await expect(page.getByRole('heading', { name: 'Aún no hay trabajos publicados' })).toBeVisible();
  await expect(page.locator('.repair-filter, .repair-card')).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Ruta de navegación' }).getByRole('link', { name: 'Inicio' }).click();
  await expect(page).toHaveURL('/');
  await page.getByRole('navigation', { name: 'Navegación del pie de página' })
    .getByRole('link', { name: 'Reparaciones' }).click();
  await page.getByRole('link', { name: 'Ver opciones de contacto' }).click();
  await expect(page).toHaveURL('/#contacto');
});

test('GitHub Pages sirve el portafolio y los enlaces comerciales bajo el prefijo real', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => { if (!response.ok()) errors.push(response.url()); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(pagesUrl);
  await page.locator('.mobile-menu summary').click();
  await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('link', { name: 'Reparaciones' }).click();
  await expect(page).toHaveURL(pagesUrl + portfolioPath);
  await expect(page).toHaveTitle('Reparaciones exitosas | TIME SOLUTIONS');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://example.invalid/TIME-SOLUTIONS/reparaciones/');
  const sitemap = await request.get(`${pagesUrl}sitemap-0.xml`);
  expect(await sitemap.text()).toContain('<loc>https://example.invalid/TIME-SOLUTIONS/reparaciones/</loc>');
  await expect(page.locator('main [id^="trabajo-de-prueba-"]')).toHaveCount(0);

  const contacts = page.locator('a[href^="https://wa.me/"]');
  expect(await contacts.count()).toBeGreaterThanOrEqual(4);
  for (const contact of await contacts.all()) {
    const url = new URL((await contact.getAttribute('href'))!);
    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe(commercialPath);
    expect(url.searchParams.get('text')).toBe(generalMessage);
  }
  await expect(page.getByRole('link', { name: 'WhatsApp · +57 321 557 6118' })).toBeVisible();
  const icon = page.locator('.whatsapp-float img');
  await expect(icon).toHaveAttribute('src', '/TIME-SOLUTIONS/images/whatsapp.svg');
  await expect.poll(() => icon.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.mobile-menu')).not.toHaveAttribute('open');
  await page.locator('.mobile-menu summary').click();
  const nav = page.getByRole('navigation', { name: 'Navegación móvil' });
  await expect(nav.getByRole('link', { name: 'Reparaciones' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: 'Contacto' }).click();
  await expect(page).toHaveURL(`${pagesUrl}#contacto`);
  await expect(page.getByRole('link', { name: '+57 321 557 6118', exact: true })).toBeVisible();
  const service = page.getByRole('link', { name: 'Consultar servicio de Reparación electrónica' });
  const serviceUrl = new URL((await service.getAttribute('href'))!);
  expect(serviceUrl.pathname).toBe(commercialPath);
  expect(serviceUrl.searchParams.get('text')).toBe('Hola, TIME SOLUTIONS. Quisiera información sobre este servicio: Reparación electrónica.');
  expect(errors).toEqual([]);
});

test('destacados, filtros y fotografías opcionales con datos de prueba', async ({ page }) => {
  await page.goto(repairsFixtureUrl);
  const gallery = page.locator('#trabajos');
  await expect(gallery.getByRole('heading', { name: 'Reparaciones exitosas' })).toBeVisible();
  await expect(gallery.getByRole('article')).toHaveCount(6);
  await expect(gallery.getByRole('heading', { name: 'Circuito de prueba' })).toHaveCount(0);
  await expect(gallery.getByRole('heading', { name: 'Tarjeta de prueba' })).toHaveCount(0);
  const firstFeatured = gallery.getByRole('article').first();
  await expect(firstFeatured.getByText('Resultado', { exact: true })).toBeVisible();
  await expect(firstFeatured.getByRole('img')).toHaveAttribute('loading', 'lazy');
  const inquiry = firstFeatured.getByRole('link', { name: 'Consultar por WhatsApp sobre Pantalla de prueba' });
  const url = new URL((await inquiry.getAttribute('href'))!);
  expect(url.hostname).toBe('wa.me');
  expect(url.pathname).toBe(fixtureWhatsAppPath);
  expect(url.searchParams.get('text')).toBe('Hola, TIME SOLUTIONS. Vi el trabajo «Pantalla de prueba» en su portafolio y me gustaría consultar por un caso similar.');

  await page.getByRole('link', { name: 'Ver portafolio completo' }).click();
  await expect(page).toHaveURL(repairsFixtureUrl + portfolioPath);
  const filter = page.getByRole('group', { name: 'Categoría' });
  await expect(filter.getByRole('radio')).toHaveCount(5);
  await expect(filter.locator('label')).toHaveText(['Todas', 'Televisores', 'Electrónica', 'Equipos de sonido', 'CCTV']);
  await expect(page.getByRole('status')).toHaveText('8 trabajos');
  const cards = page.getByRole('article');
  await expect(cards).toHaveCount(8);
  const first = page.locator('#trabajo-de-prueba-1');
  await expect(first.locator('figcaption')).toHaveText(['Antes', 'Después']);
  await expect(first.getByText('Marca de prueba T-01')).toBeVisible();
  await expect(first.getByText('Ejemplo de información técnica sobre una solución.')).toBeVisible();
  await expect(first.locator('time')).toHaveAttribute('datetime', '2026-10-18');
  await expect(first.getByRole('img', { name: 'Ilustración adicional de prueba' })).toHaveAttribute('loading', 'lazy');
  await expect(page.locator('#trabajo-de-prueba-2').getByRole('img')).toHaveCount(1);
  await expect(page.locator('#trabajo-de-prueba-2 figcaption')).toHaveCount(0);
  await expect(page.locator('#trabajo-de-prueba-3 figcaption')).toHaveText(['Después']);
  for (const image of await page.locator('#repair-list img').all()) {
    await expect(image).toHaveAttribute('src', /^\/TIME-SOLUTIONS\/images\/repairs\/prueba\//);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth)).toBe(640);
  }

  await filter.getByText('Electrónica', { exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('3 trabajos');
  await expect(cards.getByRole('heading')).toHaveText(['Circuito de prueba', 'Módulo de prueba', 'Tarjeta de prueba']);
  await filter.getByText('CCTV', { exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('1 trabajo');
  await expect(cards.getByRole('heading')).toHaveText(['Cámara de prueba']);
  await filter.getByText('Todas', { exact: true }).click();
  await expect(cards).toHaveCount(8);
});

test('las fichas estáticas están disponibles sin JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(repairsFixtureUrl + portfolioPath);
    await expect(page.getByRole('article')).toHaveCount(8);
    await expect(page.getByRole('group', { name: 'Categoría' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Consultar por WhatsApp sobre Pantalla de prueba' })).toBeVisible();
  } finally {
    await context.close();
  }
});

const captureHeights: Record<number, number> = {
  320: 568, 360: 800, 375: 812, 390: 844, 414: 896, 430: 932,
  768: 1024, 1024: 768, 1280: 800, 1440: 900, 1920: 1080,
};

async function capture(page: Page, name: string) {
  await mkdir(capturesDir, { recursive: true });
  await page.screenshot({ path: `${capturesDir}/${name}.png` });
}

const collisionTargets = [
  '.repair-media img:last-of-type',
  '.repair-media figcaption',
  '.repair-body > p:not(.repair-category)',
  '.repair-filter label',
  '.contact-banner h2',
  '.contact-banner p',
  '.contact-banner a',
  '.site-footer p',
  '.site-footer a',
];

async function alignTargetWithShortcut(target: ReturnType<Page['locator']>) {
  await target.scrollIntoViewIfNeeded();
  await target.evaluate((element) => {
    const shortcut = document.querySelector('.whatsapp-float')!;
    const shortcutBounds = shortcut.getBoundingClientRect();
    const bounds = element.getBoundingClientRect();
    const center = shortcutBounds.top + shortcutBounds.height / 2;
    window.scrollBy({ top: bounds.top + bounds.height / 2 - center, behavior: 'instant' });
  });
}

async function getVisualCollisionReport(page: Page) {
  return page.locator('.whatsapp-float').evaluate((shortcut) => {
    const float = shortcut.getBoundingClientRect();
    const selectors = [
      'h1, h2, h3, h4, h5, h6, p, li, img, figcaption, dt, dd, time, .brand strong, .brand small',
      'a[href], button, input, select, textarea, summary, label',
    ];
    const elements = new Set(selectors.flatMap((selector) => [...document.querySelectorAll(selector)]));
    const clearance = 10;
    const collisions = [...elements].filter((element) => {
      if (element === shortcut || element.contains(shortcut) || shortcut.contains(element)) return false;
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      const rectangles = element.matches('h1, h2, h3, h4, h5, h6, p, li, figcaption, dt, dd, time, .brand strong, .brand small')
        ? (() => {
          const textRects: DOMRect[] = [];
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (!node.textContent?.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            textRects.push(...range.getClientRects());
          }
          return textRects;
        })()
        : [element.getBoundingClientRect()];
      return rectangles.some((bounds) => bounds.width > 0 && bounds.height > 0
        && bounds.left < float.right + clearance && bounds.right > float.left - clearance
        && bounds.top < float.bottom + clearance && bounds.bottom > float.top - clearance);
    }).map((element) => `${element.tagName.toLowerCase()}${element.classList.length ? `.${[...element.classList].join('.')}` : ''}`);
    return { visible: getComputedStyle(shortcut).visibility !== 'hidden', collisions };
  });
}

for (const width of responsiveWidths) {
  test(`portafolio responsive a ${width} px`, async ({ page }, testInfo) => {
    const height = captureHeights[width] ?? 820;
    const shouldCapture = !!captureHeights[width] && testInfo.project.name === 'chromium' && process.env.CAPTURE_REPAIRS === '1';
    const columns = width >= 1024 ? 3 : width >= 768 ? 2 : 1;
    await page.setViewportSize({ width, height });
    for (const path of ['', portfolioPath]) {
      await page.goto(repairsFixtureUrl + path);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const grid = page.locator('.repair-grid');
      expect(await grid.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length)).toBe(columns);
      if (width < 1024) await expect(page.locator('.mobile-menu')).toBeVisible();
      else await expect(page.locator('.mobile-menu')).toBeHidden();
      if (path) {
        const filter = page.getByRole('group', { name: 'Categoría' });
        await expect(filter).toBeVisible();
        for (const label of await filter.locator('label').all()) {
          const bounds = await label.boundingBox();
          expect(bounds?.height).toBeGreaterThanOrEqual(44);
        }
        for (const action of await grid.getByRole('link').all()) {
          const bounds = await action.boundingBox();
          expect(bounds?.height).toBeGreaterThanOrEqual(44);
        }
      }
      if (shouldCapture) {
        const name = path ? 'portafolio-fixtures' : 'inicio-destacados-fixtures';
        if (!path) await page.locator('#trabajos').evaluate((section) => section.scrollIntoView());
        const photosInView = await grid.locator('img').all();
        for (const img of photosInView) {
          const bounds = await img.boundingBox();
          if (bounds && bounds.y >= -bounds.height && bounds.y < height) {
            await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
          }
        }
        await capture(page, `${name}-${width}x${height}`);
      }
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect(page.getByRole('contentinfo')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    await page.goto(pagesUrl + portfolioPath);
    await page.setViewportSize({ width, height });
    await expect(page.getByRole('heading', { name: 'Aún no hay trabajos publicados' })).toBeVisible();
    await expect(page.locator('.repair-card, .repair-filter')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (shouldCapture) {
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await capture(page, `portafolio-produccion-${width}x${height}`);
    }
  });
}

test('el flotante cambia de tamaño y cede lugar a los controles del portafolio', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(repairsFixtureUrl + portfolioPath);
  const shortcut = page.locator('.whatsapp-float');
  await expect(shortcut).toBeHidden();
  await expect(shortcut.locator('span')).toBeHidden();
  let box = (await shortcut.boundingBox())!;
  expect([box.width, box.height]).toEqual([56, 56]);
  expect(390 - box.x - box.width).toBeCloseTo(14.4, 0);
  expect(844 - box.y - box.height).toBeCloseTo(14.4, 0);
  await page.locator('.mobile-menu summary').click();
  await expect(shortcut).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(shortcut).toBeHidden();

  await page.setViewportSize({ width: 1024, height: 768 });
  const categoryFilter = page.getByRole('group', { name: 'Categoría' });
  await categoryFilter.getByText('CCTV', { exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('1 trabajo');
  await expect(shortcut).toBeVisible();
  await expect(shortcut.locator('span')).toHaveText('Escribir por WhatsApp');
  await expect(shortcut.locator('span')).toBeVisible();
  box = (await shortcut.boundingBox())!;
  expect(box.width).toBeGreaterThan(56);
  expect(box.height).toBeGreaterThanOrEqual(56);
  await categoryFilter.getByText('Todas', { exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('8 trabajos');
  const action = page.locator('#trabajo-de-prueba-3').getByRole('link', { name: 'Consultar por WhatsApp sobre Audio de prueba' });
  await action.evaluate((link) => {
    window.scrollBy({ top: link.getBoundingClientRect().bottom + 18 - innerHeight, behavior: 'instant' });
  });
  await expect(shortcut).toBeHidden();
  await expect.poll(() => action.evaluate((link) => {
    const { left, right, top, height } = link.getBoundingClientRect();
    return link.contains(document.elementFromPoint(right - 4, top + height / 2))
      && link.contains(document.elementFromPoint(left + 4, top + height / 2));
  })).toBe(true);

  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(repairsFixtureUrl + portfolioPath);
  await page.addStyleTag({ content: 'html { font-size: 32px !important; }' });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const sound = page.getByRole('group', { name: 'Categoría' }).getByText('Equipos de sonido', { exact: true });
  await sound.scrollIntoViewIfNeeded();
  await sound.evaluate((category) => {
    window.scrollTo({ top: scrollY + category.getBoundingClientRect().bottom + 35 - innerHeight, behavior: 'instant' });
  });
  // WebKit can round the scroll offset independently of the fractional chip bounds.
  await expect.poll(() => sound.evaluate((category) =>
    Math.abs(category.getBoundingClientRect().bottom - (innerHeight - 35)),
  )).toBeLessThan(1);
  const chip = (await sound.boundingBox())!;
  const circle = (await shortcut.boundingBox())!;
  const x = (circle.x + Math.min(chip.x + chip.width, circle.x + circle.width)) / 2;
  const y = (circle.y + Math.min(chip.y + chip.height, circle.y + circle.height)) / 2;
  expect(x).toBeGreaterThan(Math.max(circle.x, chip.x));
  expect(y).toBeGreaterThan(Math.max(circle.y, chip.y));
  await expect(shortcut).toBeHidden();
  await sound.click({ position: { x: x - chip.x, y: y - chip.y } });
  await expect(page.getByRole('radio', { name: 'Equipos de sonido' })).toBeChecked();
  await expect(page.getByRole('status')).toHaveText('2 trabajos');
});

test('el flotante cede a texto, imágenes, filtros, CTA y pie en toda la matriz solicitada', async ({ page }, testInfo) => {
  const viewports = [
    { width: 320, height: 568 },
    { width: 360, height: 800 },
    { width: 390, height: 844 },
    { width: 430, height: 932 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
    { width: 1440, height: 900 },
  ];
  const captures = process.env.CAPTURE_FLOAT_FIX === '1' && testInfo.project.name === 'chromium';

  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.goto(repairsFixtureUrl + portfolioPath);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const columns = viewport.width >= 1024 ? 3 : viewport.width >= 768 ? 2 : 1;
    const rightmostCard = page.locator('.repair-card').nth(columns - 1);

    for (const selector of collisionTargets) {
      const target = selector === '.repair-filter label'
        ? page.locator(selector).last()
        : selector.startsWith('.contact-banner') || selector.startsWith('.site-footer')
          ? page.locator(selector).last()
          : rightmostCard.locator(selector).last();
      if (!await target.count()) continue;

      await alignTargetWithShortcut(target);
      const bounds = await target.boundingBox();
      const floating = await page.locator('.whatsapp-float').boundingBox();
      expect(bounds).not.toBeNull();
      expect(floating).not.toBeNull();
      const intersects = bounds!.x < floating!.x + floating!.width
        && bounds!.x + bounds!.width > floating!.x
        && bounds!.y < floating!.y + floating!.height
        && bounds!.y + bounds!.height > floating!.y;

      if (captures && ((viewport.width === 320 && selector === '.repair-media img:last-of-type')
        || (viewport.width === 1440 && selector === '.repair-body > p:not(.repair-category)'))) {
        const suffix = viewport.width === 320 ? '320x568' : '1440x900';
        await page.locator('.whatsapp-float').evaluate((element) => element.setAttribute('data-clear', ''));
        await expect(page.locator('.whatsapp-float')).toBeVisible();
        await capture(page, `portafolio-interferencia-antes-${suffix}`);
        await page.reload();
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        const repeatedTarget = selector === '.repair-media img:last-of-type'
          ? page.locator('.repair-card').nth(columns - 1).locator(selector).last()
          : page.locator('.repair-card').nth(columns - 1).locator(selector).last();
        await alignTargetWithShortcut(repeatedTarget);
        await expect.poll(async () => {
          const report = await getVisualCollisionReport(page);
          return !report.visible && report.collisions.length > 0;
        }).toBe(true);
        await capture(page, `portafolio-interferencia-despues-${suffix}`);
        continue;
      }

      await expect.poll(async () => {
        const report = await getVisualCollisionReport(page);
        return report.visible === (report.collisions.length === 0);
      }, `${selector} at ${viewport.width}px; target intersects=${intersects}`).toBe(true);
    }
  }
});

test('horizontal y texto ampliado al 200 % con teclado y controles táctiles', async ({ page }) => {
  await page.goto(repairsFixtureUrl + portfolioPath);
  await page.addStyleTag({ content: 'html { font-size: 32px !important; text-size-adjust: 100%; -webkit-text-size-adjust: 100%; }' });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 667, height: 375 }]) {
    await page.setViewportSize(viewport);
    const layout = await page.evaluate(() => {
      const clipped: string[] = [];
      const root = document.documentElement;
      for (const element of document.querySelectorAll('.portfolio h1, .repair-filter label span, .repair-body h2, .repair-body p, .repair-details dd, .repair-body a, figcaption')) {
        const range = document.createRange();
        range.selectNodeContents(element);
        if ([...range.getClientRects()].some(({ left, right }) => left < -1 || right > root.clientWidth + 1)) {
          clipped.push(element.textContent ?? '');
        }
      }
      return { width: root.scrollWidth, clipped };
    });
    expect(layout).toEqual({ width: viewport.width, clipped: [] });
    const filter = page.getByRole('group', { name: 'Categoría' });
    const all = filter.getByRole('radio', { name: 'Todas' });
    const cctv = filter.getByRole('radio', { name: 'CCTV' });
    expect((await filter.getByText('CCTV', { exact: true }).boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await cctv.focus();
    await expect(cctv).toBeFocused();
    await page.keyboard.press('Space');
    await expect(cctv).toBeChecked();
    await expect(page.getByRole('status')).toHaveText('1 trabajo');
    const action = page.locator('#trabajo-de-prueba-4').getByRole('link');
    expect((await action.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await all.focus();
    await page.keyboard.press('Space');
    await expect(all).toBeChecked();
  }
});

test('auditoría automatizada WCAG 2.2 AA del catálogo de reparaciones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(repairsFixtureUrl + portfolioPath);
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(result.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target) }))).toEqual([]);
});
