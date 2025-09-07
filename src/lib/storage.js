// src/lib/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

let storageImpl = {
    // AsyncStorage-based implementation (works in Expo Go & Web)
    setString: async (key, value) => { await AsyncStorage.setItem(key, value); },
    getString: (key) => {
        // AsyncStorage is async; we expose a sync-like helper via Promise shim in callers if needed.
        // For our use case (i18n), we’ll read once at init using getItemSync below.
        return null;
    },
    setJSON: async (key, value) =>
        AsyncStorage.setItem(key, JSON.stringify(value)),
    getJSON: async (key, fallback = null) => {
        try {
            const s = await AsyncStorage.getItem(key);
            return s ? JSON.parse(s) : fallback;
        } catch {
            return fallback;
        }
    },
    setItem: (key, value) => AsyncStorage.setItem(key, value),
    getItem: (key) => AsyncStorage.getItem(key),
    removeItem: (key) => AsyncStorage.removeItem(key),
};

// Try MMKV if available (dev build / new architecture). If it throws, keep AsyncStorage.
try {
    // eslint-disable-next-line global-require
    const { MMKV } = require('react-native-mmkv');
    const mmkv = new MMKV();

    storageImpl = {
        setString: (key, value) => mmkv.set(key, value),
        getString: (key) => mmkv.getString(key) ?? null,
        setJSON: (key, value) => mmkv.set(key, JSON.stringify(value)),
        getJSON: async (key, fallback = null) => {
            try {
                const s = mmkv.getString(key);
                return s ? JSON.parse(s) : fallback;
            } catch {
                return fallback;
            }
        },
        setItem: (key, value) => mmkv.set(key, value),
        getItem: async (key) => mmkv.getString(key) ?? null,
        removeItem: (key) => mmkv.delete(key),
    };
} catch (_) {
    // Using AsyncStorage fallback in Expo Go
}

export const storage = storageImpl;

// Small helpers used in our code:
export const setJSON = (k, v) => storage.setJSON(k, v);
export const getJSON = (k, fallback = null) => storage.getJSON(k, fallback);
