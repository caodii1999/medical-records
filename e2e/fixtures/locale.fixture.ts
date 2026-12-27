// e2e/fixtures/locale.fixture.ts
import { test as base } from '@playwright/test';
import vi from '../locales/vi.json' with { type: 'json' };

const LOCALES = { vi };

/** Chữ hiển thị trên giao diện. */
export type Text = typeof vi;

export const test = base.extend<{ language: keyof typeof LOCALES; text: Text }>({
  language: ['vi', { option: true }],
  text: async ({ language }, use) => use(LOCALES[language]),
});
