import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { fixtureWhatsAppPath, projectUrl } from './targets';

test.describe('Premium Tech Motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('Hero visible, circuito finito, servicios escalonados y foco y puntero', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 1440, height: 720 });
    await page.goto(projectUrl);
    const hero = page.locator('.hero');
    await expect(hero.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(hero.getByRole('heading', { level: 1 })).toHaveCSS('opacity', '1');
    await expect(hero).toHaveAttribute('data-circuit-running', '');
    await expect(hero.locator('.circuit-nodes')).toHaveCSS('animation-iteration-count', '1');
    const cta = hero.getByRole('link', { name: 'Solicitar cotización' });
    await expect(cta).toHaveAttribute('href', '#contacto');
    await cta.evaluate((link) => link.focus({ preventScroll: true }));
    expect(await cta.evaluate((link) => getComputedStyle(link, '::after').animationName)).toBe('button-shine');

    const cards = page.locator('.service-card');
    const first = cards.first();
    const second = cards.nth(1);
    await expect(first).not.toHaveAttribute('data-revealed', '');
    const delays = await first.evaluate((card) => {
      const row = [...card.parentElement!.children].slice(0, 3);
      return new Promise<string[]>((resolve) => {
        const seen = new Map<Element, string>();
        function record(event: AnimationEvent) {
          if (event.animationName !== 'motion-reveal' || !(event.target instanceof Element)
            || !row.includes(event.target)) return;
          seen.set(event.target, getComputedStyle(event.target).animationDelay);
          if (seen.size === row.length) {
            document.removeEventListener('animationstart', record);
            resolve(row.map((item) => seen.get(item)!));
          }
        }
        document.addEventListener('animationstart', record);
        window.scrollTo({ top: window.scrollY + card.getBoundingClientRect().top - 160, behavior: 'instant' });
      });
    });
    expect(delays.map(Number.parseFloat)).toEqual([0, 0.075, 0.15]);
    await expect(second).toHaveAttribute('data-revealed', '');
    await expect(first).not.toHaveAttribute('data-revealing', '');
    await expect(first).toHaveCSS('opacity', '1');
    await expect(hero).toHaveAttribute('data-circuit-paused', '');

    await first.hover({ position: { x: 40, y: 45 } });
    await expect(first).toHaveAttribute('data-spotlit', '');
    await expect.poll(() => first.evaluate((card) =>
      Math.abs(parseFloat(getComputedStyle(card).getPropertyValue('--spot-x')) - 40),
    )).toBeLessThan(2);
    await expect(first).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -6)');
    await expect(first.locator('img')).toHaveCSS('transform', 'matrix(1.035, 0, 0, 1.035, 0, 0)');
    await page.mouse.move(0, 0);
    await expect(first).not.toHaveAttribute('data-spotlit', '');
    const inquiry = first.getByRole('link', { name: /Consultar servicio/ });
    await inquiry.focus();
    await expect(inquiry).toHaveCSS('outline-style', 'solid');
    await expect(first).not.toHaveAttribute('data-revealing', '');

    const faq = page.locator('.faq details').first();
    const summary = faq.locator('summary');
    await summary.focus();
    await page.keyboard.press('Space');
    await expect(faq).toHaveAttribute('open', '');
    await expect(summary.locator('svg')).toHaveCSS('rotate', '180deg');
    await page.keyboard.press('Space');
    await expect(faq).not.toHaveAttribute('open', '');
    await expect(faq.locator('p')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('progreso, sección activa e historial nativo entre Inicio y Reparaciones', async ({ page, browserName }) => {
    await page.addInitScript(() => {
      window.addEventListener('pagereveal', (event) => {
        document.documentElement.toggleAttribute('data-page-transition', Boolean((event as PageRevealEvent).viewTransition));
      });
    });
    await page.goto(projectUrl);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const nav = page.locator('.desktop-nav');
    const progress = page.locator('.scroll-progress');
    const ratio = () => progress.evaluate((bar) => new DOMMatrixReadOnly(getComputedStyle(bar).transform).a);
    await expect.poll(ratio).toBeCloseTo(0, 2);
    await page.evaluate(() => scrollTo({
      top: (document.documentElement.scrollHeight - innerHeight) / 2, behavior: 'instant',
    }));
    await expect.poll(ratio).toBeCloseTo(.5, 2);
    await expect(page.locator('.site-header')).toHaveAttribute('data-scrolled', '');
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect.poll(ratio).toBeCloseTo(1, 2);
    await expect(nav.getByRole('link', { name: 'Contacto' })).toHaveAttribute('aria-current', 'location');

    const scroll = await page.evaluate(() => scrollY);
    const repairsLink = await nav.getByRole('link', { name: 'Reparaciones' }).boundingBox();
    expect(repairsLink).not.toBeNull();
    const { x, y, width, height } = repairsLink!;
    await page.mouse.click(x + width / 2, y + height / 2);
    await expect(page).toHaveURL(/\/reparaciones\/$/);
    await expect(nav.getByRole('link', { name: 'Reparaciones' })).toHaveAttribute('aria-current', 'page');
    if (browserName === 'chromium') await expect(page.locator('html')).toHaveAttribute('data-page-transition', '');
    await page.goBack();
    await expect(page).toHaveURL(projectUrl);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await expect.poll(async () => Math.abs(scroll - await page.evaluate(() => scrollY))).toBeLessThan(1);
    await page.goForward();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Reparaciones exitosas/);
  });

  test('el progreso usa el cálculo alternativo cuando falta el timeline CSS', async ({ page }) => {
    await page.addInitScript(() => {
      const supports = CSS.supports.bind(CSS);
      CSS.supports = (condition: string, value?: string) => condition === 'animation-timeline: scroll(root block)'
        ? false
        : value === undefined ? supports(condition) : supports(condition, value);
    });
    await page.goto(projectUrl);
    await page.addStyleTag({ content: '.scroll-progress { animation: none !important; }' });
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect(page.locator('.scroll-progress')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  });

  test('limpia y reinicia la observación con el ciclo de vida de la página', async ({ page }) => {
    await page.addInitScript(() => {
      let disconnects = 0;
      const NativeObserver = window.IntersectionObserver;
      window.IntersectionObserver = class extends NativeObserver {
        override disconnect() {
          document.documentElement.dataset.observerDisconnects = String(++disconnects);
          super.disconnect();
        }
      };
    });
    await page.goto(projectUrl);
    await expect(page.locator('.hero')).toHaveAttribute('data-circuit-running', '');
    await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
    await expect(page.locator('html')).toHaveAttribute('data-observer-disconnects', '2');
    await expect(page.locator('.hero')).not.toHaveAttribute('data-circuit-running', '');
    await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
    await expect(page.locator('.hero')).toHaveAttribute('data-circuit-running', '');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('html')).toHaveAttribute('data-observer-disconnects', '4');
    await expect(page.locator('.hero')).not.toHaveAttribute('data-circuit-running', '');
  });

  test('táctil con movimiento reducido y enlace comercial intacto', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce',
    });
    try {
      const page = await context.newPage();
      await page.goto(projectUrl);
      await expect(page.locator('.hero h1')).toHaveCSS('animation-name', 'none');
      await expect(page.locator('.hero')).not.toHaveAttribute('data-circuit-running', '');
      const shortcut = page.locator('.whatsapp-float');
      await expect(shortcut).toHaveAttribute('href', new RegExp(`^https://wa\\.me${fixtureWhatsAppPath}\\?`));
      await expect(shortcut.locator('img')).toHaveCSS('animation-name', 'none');
      await page.locator('.mobile-menu summary').tap();
      await page.locator('.mobile-menu nav').getByRole('link', { name: 'Servicios' }).tap();
      await expect(page.locator('#servicios')).toBeFocused();
      const card = page.locator('.service-card').first();
      await expect(card).not.toHaveAttribute('data-revealing', '');
      await expect(card).toHaveCSS('opacity', '1');
      await expect(card).not.toHaveAttribute('data-spotlit', '');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await card.locator('img').tap();
      await expect(card).not.toHaveAttribute('data-spotlit', '');
    } finally {
      await context.close();
    }
  });

  test('HTML legible, anclas y FAQ con JavaScript deshabilitado', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'no-preference' });
    try {
      const page = await context.newPage();
      await page.goto(projectUrl);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.getByRole('link', { name: 'Conocer nuestros servicios' }).click();
      await expect(page).toHaveURL(/#servicios$/);
      await expect(page.locator('.service-card').first()).toHaveCSS('opacity', '1');
      await expect(page.locator('[data-revealed]')).toHaveCount(0);
      const faq = page.locator('.faq details').first();
      await faq.locator('summary').click();
      await expect(faq.locator('p')).toBeVisible();
      await expect(page.locator('#contacto a[href^="https://wa.me/"]')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Enviar a WhatsApp' })).toBeDisabled();
    } finally {
      await context.close();
    }
  });

  if (process.env.CAPTURE_MOTION === '1') {
    for (const [width, height] of [[390, 844], [1440, 900]] as const) {
      test(`captura de movimiento a ${width} px`, async ({ page, browserName }) => {
        await mkdir('.cache/motion-qa', { recursive: true });
        await page.setViewportSize({ width, height });
        await page.goto(projectUrl);
        await page.screenshot({ path: `.cache/motion-qa/hero-${browserName}-${width}.png`, animations: 'disabled' });
        await page.locator('#servicios').evaluate((section) => section.scrollIntoView({ behavior: 'instant' }));
        await page.screenshot({ path: `.cache/motion-qa/servicios-${browserName}-${width}.png`, animations: 'disabled' });
      });
    }
  }
});
