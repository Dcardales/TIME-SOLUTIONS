export const rootUrl = `http://127.0.0.1:${process.env.E2E_ROOT_PORT ?? '4321'}/`;
export const projectUrl = `http://127.0.0.1:${process.env.E2E_PROJECT_PORT ?? '4322'}/time-solutions-web/`;
export const pagesUrl = `http://127.0.0.1:${process.env.E2E_PAGES_PORT ?? '4323'}/TIME-SOLUTIONS/`;
export const repairsFixtureUrl = `http://127.0.0.1:${process.env.E2E_REPAIRS_PORT ?? '4324'}/TIME-SOLUTIONS/`;

export const fixtureOrigin = 'https://example.invalid';
export const fixtureWhatsApp = '+1 (202) 555-0142';
export const fixtureWhatsAppPath = '/12025550142';

export const responsiveWidths = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920] as const;
