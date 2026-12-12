import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir } from 'node:fs/promises';
import { projectUrl } from './targets';
import { responsiveWidths } from './targets';
const captures: Readonly<Record<number, number>> = { 360: 800, 390: 844, 768: 1024, 1440: 900 };

test('inicio, navegación, recursos y estado sin WhatsApp', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', (response) => { if (!response.ok()) errors.push(`${response.status()} ${response.url()}`); });
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/TIME SOLUTIONS/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-CO');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('navigation', { name: 'Navegación principal', exact: true })
    .getByRole('link', { name: 'Servicios', exact: true }).click();
  await expect(page).toHaveURL(/#servicios$/);
  await expect(page.locator('.service-card')).toHaveCount(6);
  await page.getByRole('link', { name: 'Consultar servicio de Reparación de televisores' }).click();
  await expect(page).toHaveURL(/#contacto$/);
  await expect(page.getByText('El canal de WhatsApp aún está pendiente de habilitación.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Enviar a WhatsApp' })).toBeDisabled();
  await expect(page.locator('a[href^="https://wa.me/"]')).toHaveCount(0);
  await expect(page.locator('#trabajos')).toHaveCount(0);

  for (const image of await page.locator('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('teclado, menú móvil y preguntas frecuentes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Saltar al contenido principal' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();

  const toggle = page.locator('.mobile-menu summary');
  const nav = page.getByRole('navigation', { name: 'Navegación móvil' });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(nav).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(nav).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.click();
  await toggle.click();
  await expect(nav).toBeHidden();
  await toggle.click();
  await nav.getByRole('link', { name: 'Servicios', exact: true }).click();
  await expect(nav).toBeHidden();
  await expect(page).toHaveURL(/#servicios$/);
  await expect(page.locator('#servicios')).toBeFocused();

  const first = page.getByText('¿Qué equipos electrónicos reparan?', { exact: true });
  const answer = page.getByText(/Revisamos televisores Smart TV/);
  await expect(answer).toBeHidden();
  await first.focus();
  await page.keyboard.press('Space');
  await expect(answer).toBeVisible();
  await page.getByText('¿Realizan instalaciones de cámaras de seguridad?', { exact: true }).click();
  await expect(answer).toBeHidden();
});

test('subruta, SEO y cotización con WhatsApp válido', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => { if (!response.ok()) errors.push(`${response.status()} ${response.url()}`); });
  expect((await page.goto(projectUrl))?.status()).toBe(200);
  await expect(page.locator('.top-bar a[href^="https://wa.me/"]')).toHaveCount(0);
  await expect(page.locator('.contact-whatsapp')).toHaveText('+12025550142');
  await expect(page.locator('.contact-whatsapp img')).toHaveAttribute('src', '/time-solutions-web/images/whatsapp.svg');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://example.invalid/time-solutions-web/');
  const robots = await request.get(`${projectUrl}robots.txt`);
  expect(await robots.text()).toContain('Sitemap: https://example.invalid/time-solutions-web/sitemap-index.xml');
  const sitemap = await request.get(`${projectUrl}sitemap-0.xml`);
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain('<loc>https://example.invalid/time-solutions-web/</loc>');
  for (const image of await page.locator('img').all()) {
    await expect(image).toHaveAttribute('src', /^\/time-solutions-web\/images\//);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth > 0)).toBe(true);
  }
  const service = page.getByRole('link', { name: 'Consultar servicio de Reparación electrónica' });
  const serviceUrl = new URL((await service.getAttribute('href'))!);
  expect(serviceUrl.host).toBe('wa.me');
  expect(serviceUrl.searchParams.get('text')).toContain('Reparación electrónica');
  const floating = page.locator('.whatsapp-float');
  // The shortcut is available in clear space and yields to controls near its hit area.
  await page.getByText('Compromiso con la calidad').evaluate((benefit) => {
    window.scrollBy({ top: benefit.getBoundingClientRect().bottom + 40 - innerHeight, behavior: 'instant' });
  });
  await expect(floating).toBeHidden();
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(floating).toBeVisible();
  const size = await floating.boundingBox();
  expect(size?.width).toBeGreaterThanOrEqual(44);
  expect(size?.height).toBeGreaterThanOrEqual(44);

  // Intercepta el número reservado para pruebas antes de cualquier petición saliente.
  await page.route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp simulado' }));
  const send = page.getByRole('button', { name: 'Enviar a WhatsApp' });
  await expect(send).toBeEnabled();
  await send.click();
  await expect(page.getByLabel('Nombre')).toBeFocused();
  await expect(page).toHaveURL(projectUrl);
  await page.getByLabel('Nombre').fill('  ');
  await page.getByLabel('Servicio requerido').selectOption('Sistemas CCTV');
  await page.getByLabel('Descripción del problema').fill('  Cámara sin señal & revisión. ¿Funciona?  ');
  await send.click();
  await expect(page.getByLabel('Nombre')).toBeFocused();
  await page.getByLabel('Nombre').fill('  María Pérez  ');
  const navigation = page.waitForURL('https://wa.me/**');
  await send.click();
  await navigation;
  const url = new URL(page.url());
  expect(url.pathname).toBe('/12025550142');
  expect(url.searchParams.get('text')).toBe('Hola, TIME SOLUTIONS. Quisiera solicitar una cotización.\n\nNombre: María Pérez\nServicio: Sistemas CCTV\nDescripción: Cámara sin señal & revisión. ¿Funciona?');
  expect(errors).toEqual([]);
});

for (const width of responsiveWidths) {
  test(`responsive ${width} px`, async ({ page }, testInfo) => {
    const height = captures[width] ?? 800;
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const h1 = await page.locator('h1').boundingBox();
    expect(h1).not.toBeNull();
    expect(h1!.x + h1!.width).toBeLessThanOrEqual(width);
    const columns = await page.locator('.service-grid').first().evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(columns).toBe(width >= 1024 ? 3 : width >= 528 ? 2 : 1);
    const buttons = await page.locator('.hero-actions a').all();
    for (const button of buttons) {
      const size = await button.boundingBox();
      expect(size?.height).toBeGreaterThanOrEqual(44);
      expect(size?.width).toBeGreaterThanOrEqual(44);
    }
    if (captures[width] && testInfo.project.name === 'chromium' && process.env.CAPTURE_RESPONSIVE === '1') {
      await mkdir('docs/screenshots', { recursive: true });
      for (const image of await page.locator('img').all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth > 0)).toBe(true);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `docs/screenshots/${width}x${height}.png`, fullPage: true });
    }
  });
}

test('el flotante espera al final del desplazamiento para volver a mostrarse', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(projectUrl);
  const floating = page.locator('.whatsapp-float');
  await expect(floating).toBeVisible();

  const result = await floating.evaluate(async (shortcut) => {
    const obstacle = document.querySelector('.hero-actions .button-gold') as HTMLElement;
    const bounds = shortcut.getBoundingClientRect();
    const originalStyle = obstacle.style.cssText;
    const afterScrollFrame = async (y: number) => {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      return shortcut.hasAttribute('data-clear');
    };
    try {
      Object.assign(obstacle.style, {
        position: 'fixed',
        top: `${bounds.top}px`,
        left: `${bounds.left}px`,
      });
      const duringCollision = await afterScrollFrame(1);
      obstacle.style.cssText = originalStyle;
      const duringClearGap = await afterScrollFrame(2);
      return { duringCollision, duringClearGap };
    } finally {
      obstacle.style.cssText = originalStyle;
    }
  });

  expect(result).toEqual({ duringCollision: false, duringClearGap: false });
  await expect(floating).toBeVisible();
});

test('orientación horizontal y espacio táctil para WhatsApp', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(projectUrl);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(844);
  await page.locator('.mobile-menu summary').click();
  await expect(page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('link', { name: 'Contacto' })).toBeVisible();
  await expect(page.locator('.whatsapp-float')).toBeHidden();
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 320, height: 640 });
  await page.getByRole('button', { name: 'Enviar a WhatsApp' }).scrollIntoViewIfNeeded();
  const sending = await page.getByRole('button', { name: 'Enviar a WhatsApp' }).boundingBox();
  const float = await page.locator('.whatsapp-float').boundingBox();
  expect(sending).not.toBeNull();
  expect(float).not.toBeNull();
  expect(sending!.y + sending!.height).toBeLessThanOrEqual(float!.y);
});

test('auditoría automatizada WCAG 2.2 AA', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-menu summary').click();
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(result.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target) }))).toEqual([]);
});
