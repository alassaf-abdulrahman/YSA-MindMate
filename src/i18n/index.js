// src/i18n/index.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import en from './locales/en.json';
import ms from './locales/ms.json';
import zh from './locales/zh.json';

import { storage } from '../lib/storage';

const PERSIST_KEY = 'i18n.language';

const detectDeviceLang = () => {
    const code = Localization.getLocales()?.[0]?.languageCode || 'en';
    if (code?.startsWith?.('ms')) return 'ms';
    if (code?.startsWith?.('zh')) return 'zh';
    return 'en';
};

// Initialize immediately with device language
const initialLng = detectDeviceLang();

i18n
    .use(initReactI18next)
    .init({
        lng: initialLng,
        fallbackLng: 'en',
        compatibilityJSON: 'v3',
        resources: {
            en: { translation: en },
            ms: { translation: ms },
            zh: { translation: zh },
        },
        interpolation: { escapeValue: false },
        react: { useSuspense: false },
    });

// After init, try to load persisted language asynchronously
(async () => {
    try {
        const saved = await storage.getItem?.(PERSIST_KEY);
        if (saved && saved !== i18n.language) {
            await i18n.changeLanguage(saved);
        }
    } catch {
        // ignore
    }
})();

export async function setLanguage(lng) {
    await i18n.changeLanguage(lng);
    try {
        await storage.setItem?.(PERSIST_KEY, lng);
    } catch {
        // ignore
    }
}

export default i18n;
