import { expect, test, type Page } from '@playwright/test';
import { projectUrl } from './targets';

async function expectCurrent(page: Page, label: string, value = 'location') {
  for (const selector of ['.desktop-nav', '#mobile-navigation']) {
    const current = page.locator(`${selector} [aria-current]`);
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText(label);
    await expect(current).toHaveAttribute('aria-current', value);
  }
}

test('reconcilia la sección anterior en ambas navegaciones al reactivar Inicio', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(projectUrl);
  await expectCurrent(page, 'Inicio');

  await page.evaluate(async () => {
    dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    await new Promise(requestAnimationFrame);
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await expectCurrent(page, 'Contacto');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.mobile-menu summary').click();
  await page.locator('#mobile-navigation a[href="#servicios"]').click();
  await expect(page).toHaveURL(/#servicios$/);
  await expect(page.locator('#servicios')).toBeFocused();
  await expect(page.locator('.mobile-menu')).not.toHaveAttribute('open', '');
  await expectCurrent(page, 'Servicios');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expectCurrent(page, 'Servicios');

  await page.evaluate(async () => {
    for (const top of [0, document.documentElement.scrollHeight, 0]) {
      scrollTo({ top, behavior: 'instant' });
      await new Promise(requestAnimationFrame);
    }
  });
  await expectCurrent(page, 'Inicio');

  const repairs = new URL('reparaciones/', projectUrl).href;
  for (let visit = 0; visit < 2; visit++) {
    await page.locator('.desktop-nav a[href$="/reparaciones/"]').click();
    await expect(page).toHaveURL(repairs);
    await expectCurrent(page, 'Reparaciones', 'page');
    await page.goBack();
    await expect(page).toHaveURL(/#servicios$/);
    if (visit === 0) {
      await page.goForward();
      await expectCurrent(page, 'Reparaciones', 'page');
      await page.goBack();
      await expect(page).toHaveURL(/#servicios$/);
    }
    const label = await page.evaluate(() => {
      // History restores the scroll offset independently of the anchor in the URL.
      const edge = document.querySelector('.site-header')!.getBoundingClientRect().bottom + 28;
      return [...document.querySelectorAll<HTMLAnchorElement>('.desktop-nav a[href^="#"]')]
        .filter((link) => document.getElementById(link.hash.slice(1))!.getBoundingClientRect().top <= edge)
        .at(-1)?.textContent?.trim() ?? 'Inicio';
    });
    await expectCurrent(page, label);
  }
});

test('el pulso y los nodos se mueven y se pausan al salir, ocultar o reducir movimiento', async ({ page }) => {
  await page.addInitScript(() => {
    const NativeObserver = window.IntersectionObserver;
    window.IntersectionObserver = class extends NativeObserver {
      constructor(private readonly callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        super(callback, options);
      }

      override observe(target: Element) {
        super.observe(target);
        if (!target.matches('.hero')) return;
        // Deliver an intersection that was queued before disconnect().
        document.addEventListener('motion-test:stale-entry', () => {
          this.callback([{ target, isIntersecting: true } as IntersectionObserverEntry], this);
        }, { once: true });
      }
    };
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(projectUrl);
  const hero = page.locator('.hero');
  await expect(hero.locator(':scope > div').first()).toHaveClass(/hero-content/);
  const pulse = hero.locator('.circuit-pulse').first();
  const nodes = hero.locator('.circuit-nodes');
  const pulseStates = () => pulse.evaluate((element) =>
    element.getAnimations().map(({ playState }) => playState));
  await expect(hero).toHaveAttribute('data-circuit-running', '');
  await expect.poll(() => pulse.evaluate((element) => Number(getComputedStyle(element).opacity))).toBeGreaterThan(.1);
  const matrices = await pulse.evaluate(async (element) => {
    const first = getComputedStyle(element).transform;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return [first, getComputedStyle(element).transform];
  });
  expect(matrices[0]).not.toBe(matrices[1]);
  await expect(nodes).toHaveCSS('animation-name', 'circuit-float');

  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(nodes).toHaveCSS('animation-play-state', 'paused');
  await expect.poll(pulseStates).toEqual(['paused', 'paused']);
  const frozen = await pulse.evaluate(async (element) => {
    const first = getComputedStyle(element).transform;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return first === getComputedStyle(element).transform;
  });
  expect(frozen).toBe(true);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(nodes).toHaveCSS('animation-play-state', 'running');

  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect(hero).toHaveAttribute('data-circuit-paused', '');
  await expect.poll(pulseStates).toEqual(['paused', 'paused']);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect(hero).not.toHaveAttribute('data-circuit-paused', '');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(hero.locator('.circuit-pulse').nth(1)).toHaveCSS('display', 'none');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(pulse).toHaveCSS('animation-name', 'none');
  await expect(nodes).toHaveCSS('animation-name', 'none');
  await expect(hero).not.toHaveAttribute('data-circuit-running', '');
  await page.evaluate(() => document.dispatchEvent(new Event('motion-test:stale-entry')));
  await expect(hero).not.toHaveAttribute('data-circuit-running', '');
  await expect(hero.getByRole('heading', { level: 1 })).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(nodes).toHaveCSS('animation-name', 'circuit-float');
});
