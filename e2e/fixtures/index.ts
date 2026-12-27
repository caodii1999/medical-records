// e2e/fixtures/index.ts
// File test chỉ import từ đây.
import { mergeTests } from '@playwright/test';
import { test as apiTest } from './api.fixture';
import { test as dataTest } from './data.fixture';
import { test as pagesTest } from './pages.fixture';

// pages.fixture đã gồm locale.fixture
export const test = mergeTests(pagesTest, dataTest, apiTest);
export { expect } from '@playwright/test';
export { storageStateOf } from '../data/accounts';
