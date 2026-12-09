export type Locale = (typeof locales)[number];

export const locales = ['en', 'vi'] as const;
export const defaultLocale: Locale = 'vi';

export type TranslationTree = {
  [key: string]: string | TranslationTree;
};

// Add a utility function to check if a translation key exists
export function checkTranslationKey(key: string, translations: TranslationTree): boolean {
  const parts = key.split('.');
  let current: string | TranslationTree = translations;

  for (const part of parts) {
    if (typeof current !== 'object' || current === null || current[part] === undefined) {
      return false;
    }
    current = current[part];
  }

  return true;
}
