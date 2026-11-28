import { prisma } from './prisma.js';

// Site settings are a single row with a fixed id, created with the schema's
// defaults the first time anything reads it.
export const SETTINGS_ID = 'settings';

export function getOrCreateSettings() {
  return prisma.siteSettings.upsert({
    where: { id: SETTINGS_ID },
    update: {},
    create: { id: SETTINGS_ID },
  });
}
