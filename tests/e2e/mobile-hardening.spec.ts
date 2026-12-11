import { expect, test, type Locator } from '@playwright/test';
import { fixtureWhatsAppPath, pagesUrl, projectUrl } from './targets';

test.use({ hasTouch: true, isMobile: true });

const phoneViewports = [
  { width: 320, height: 568 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 667, height: 375 },
];

async function alignControl(locator: Locator, distanceFromBottom: number) {
  await locator.evaluate((element, distance) => {
    const bounds = element.getBoundingClientRect();
    window.scrollBy({ top: bounds.bottom + distance - window.innerHeight, behavior: 'instant' });
  }, distanceFromBottom);
}

async function controlHitTargets(locator: Locator) {
  return locator.evaluate((element) => {
    const { left, right, top, bottom, width, height } = element.getBoundingClientRect();
    const points = [
      { x: left + 5, y: top + 5 },
      { x: left + width / 2, y: top + height / 2 },
      { x: right - 5, y: bottom - 5 },
    ];
    return points.map(({ x, y }) => ({
      x,
      y,
      hitsControl: element.contains(document.elementFromPoint(x, y)),
    }));
  });
}

for (const viewport of phoneViewports) {
  test(`la cotización recibe toques en toda su superficie a ${viewport.width} × ${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const messages: Array<{ path: string; text: string | null }> = [];
    await page.route('https://wa.me/**', async (route) => {
      const url = new URL(route.request().url());
      messages.push({ path: url.pathname, text: url.searchParams.get('text') });
      await route.fulfill({ contentType: 'text/plain', body: 'WhatsApp interceptado' });
    });

    const name = 'Lina Muñoz';
    const details = 'Pantalla sin señal & sonido. ¿Se puede revisar?\nModelo A+B.';
    const service = 'Reparación de televisores';
    const expected = `Hola, TIME SOLUTIONS. Quisiera solicitar una cotización.\n\nNombre: ${name}\nServicio: ${service}\nDescripción: ${details}`;
    const send = page.getByRole('button', { name: 'Enviar a WhatsApp' });

    for (const [pointIndex, distance] of [18, 32, 46].entries()) {
      await page.goto(projectUrl);
      await expect(send).toBeEnabled();
      await page.getByLabel('Nombre').fill(name);
      await page.getByLabel('Servicio requerido').selectOption(service);
      await page.getByLabel('Descripción del problema').fill(details);
      await expect(page.locator('.whatsapp-float')).toBeHidden();

      for (const control of [
        page.getByLabel('Nombre'),
        page.getByLabel('Servicio requerido'),
        page.getByLabel('Descripción del problema'),
        send,
      ]) {
        await alignControl(control, distance);
        await expect.poll(async () => (await controlHitTargets(control)).map(({ hitsControl }) => hitsControl))
          .toEqual([true, true, true]);
      }

      const point = (await controlHitTargets(send))[pointIndex]!;
      const navigation = page.waitForURL('https://wa.me/**');
      await page.touchscreen.tap(point.x, point.y);
      await navigation;
      expect(messages[pointIndex]).toEqual({ path: fixtureWhatsAppPath, text: expected });
    }
    expect(messages).toHaveLength(3);
  });
}

test('el flotante deja libres FAQ, menú y enlaces del pie durante el scroll', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(projectUrl);
  const floating = page.getByRole('link', { name: 'Escribir por WhatsApp a TIME SOLUTIONS' });
  const menu = page.locator('summary[aria-controls="mobile-navigation"]');
  await menu.tap();
  await expect(floating).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();

  const benefit = page.getByText('Compromiso con la calidad');
  await alignControl(benefit, 20);
  await expect(page.locator('.whatsapp-float')).toHaveCount(1);
  const controls = [page.locator('#preguntas summary').last(), page.getByRole('link', { name: 'Volver al inicio' })];
  for (const control of controls) {
    await alignControl(control, 20);
    await expect.poll(async () => (await controlHitTargets(control)).every(({ hitsControl }) => hitsControl))
      .toBe(true);
  }

  await page.goto('/');
  await expect(page.locator('.whatsapp-float')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Enviar a WhatsApp' })).toBeDisabled();
});

test('la acción de cotizar cabe en la primera pantalla a 320 × 568', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(projectUrl);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const primary = page.getByRole('link', { name: 'Solicitar cotización', exact: true });
  const box = await primary.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  expect(box!.y + box!.height).toBeLessThanOrEqual(568);
  expect((await controlHitTargets(primary)).every(({ hitsControl }) => hitsControl)).toBe(true);
  await primary.tap();
  await expect(page).toHaveURL(/#contacto$/);
});

for (const width of [320, 390]) {
  for (const fontSize of [16, 24, 32]) {
    test(`el texto fluye y los controles funcionan a ${width} px y ${fontSize / 16 * 100} %`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(projectUrl);
      // Keep automatic mobile text inflation separate from the chosen user font size.
      await page.addStyleTag({
        content: `html { font-size: ${fontSize}px !important; text-size-adjust: 100%; -webkit-text-size-adjust: 100%; }`,
      });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));

      const readLayout = () => page.evaluate(() => {
        const root = document.documentElement;
        const menu = document.querySelector('.mobile-menu summary')!.getBoundingClientRect();
        const clipped: string[] = [];
        const overlapping: string[] = [];
        const elements = document.querySelectorAll(
          '.brand strong, .brand small, .hero h1, .hero-copy, .hero-actions a, .service-body h3, .service-body p, .service-link, .quote-form h3, .quote-form label, .quote-form button, .site-footer a:not(.brand), .site-footer p',
        );
        for (const element of elements) {
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const range = document.createRange();
            range.selectNodeContents(node);
            for (const rect of range.getClientRects()) {
              if (!rect.width || !rect.height) continue;
              let left = 0;
              let right = root.clientWidth;
              for (let parent = node.parentElement; parent; parent = parent.parentElement) {
                if (['auto', 'hidden', 'clip', 'scroll'].includes(getComputedStyle(parent).overflowX)) {
                  const box = parent.getBoundingClientRect();
                  left = Math.max(left, box.left);
                  right = Math.min(right, box.right);
                }
              }
              if (rect.left < left - 1 || rect.right > right + 1) clipped.push(range.toString());
              if (element.closest('.header-inner') && rect.right > menu.left && rect.left < menu.right
                && rect.bottom > menu.top && rect.top < menu.bottom) overlapping.push(range.toString());
            }
          }
        }
        const title = document.querySelector('h1')!;
        const actualSize = Math.round(Number.parseFloat(getComputedStyle(title).fontSize));
        return { width: root.scrollWidth, actualSize, clipped, overlapping };
      });
      await expect.poll(readLayout).toEqual({ width, actualSize: Math.round(fontSize * 2.65), clipped: [], overlapping: [] });

      const menu = page.locator('summary[aria-controls="mobile-navigation"]');
      const menuBox = await menu.boundingBox();
      expect(menuBox?.width).toBeGreaterThanOrEqual(44);
      expect(menuBox?.height).toBeGreaterThanOrEqual(44);
      await menu.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('navigation', { name: 'Navegación móvil' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(menu).toBeFocused();
      await menu.tap();
      await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('link', { name: 'Servicios', exact: true }).tap();
      await expect(page.locator('#servicios')).toBeFocused();
      await expect(page.locator('.service-card')).toHaveCount(6);
      await page.getByLabel('Nombre').fill('Lina Muñoz');
      await expect(page.getByLabel('Nombre')).toHaveValue('Lina Muñoz');
      await page.getByRole('link', { name: 'Volver al inicio' }).tap();
      await expect(page).toHaveURL(/#inicio$/);
    });
  }
}

test('el nombre real de GitHub Pages sirve recursos y navegación en subruta', async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors: string[] = [];
  const resources: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (!response.ok()) errors.push(response.url());
    resources.push(new URL(response.url()).pathname);
  });
  expect((await page.goto(pagesUrl))?.status()).toBe(200);
  for (const image of await page.locator('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
  }
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const favicon = new URL((await page.locator('link[rel="icon"]').getAttribute('href'))!, pagesUrl);
  expect(favicon.pathname).toBe('/TIME-SOLUTIONS/favicon.png');
  expect((await request.get(favicon.href)).ok()).toBe(true);
  const styles = await page.locator('head style').allTextContents();
  expect(styles.join('')).toContain('.hero');
  expect(styles.join('')).toMatch(/url\(["']?\/TIME-SOLUTIONS\/_astro\//);
  expect(resources.some((path) => path.endsWith('.woff2'))).toBe(true);
  expect(resources.every((path) => path.startsWith('/TIME-SOLUTIONS/'))).toBe(true);
  await page.locator('summary[aria-controls="mobile-navigation"]').tap();
  await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('link', { name: 'Contacto' }).tap();
  await expect(page).toHaveURL(`${pagesUrl}#contacto`);
  await expect(page.getByRole('button', { name: 'Enviar a WhatsApp' })).toBeEnabled();
  expect(errors).toEqual([]);
});
