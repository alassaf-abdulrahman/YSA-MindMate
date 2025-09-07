import { create } from 'zustand';
import { storage } from '../lib/storage';
import { schemes } from './schemes';

const KEY = 'ui.theme.mode'; // 'light' | 'dark' | 'cb'

export const useThemeStore = create((set, get) => ({
    mode: 'light',
    setMode: (mode) => {
        set({ mode });
        // persist (works with AsyncStorage or MMKV via our wrapper)
        storage.setItem?.(KEY, mode);
    },
    hydrate: async () => {
        try {
            const saved = await storage.getItem?.(KEY);
            if (saved) set({ mode: saved });
        } catch { }
    },
    getCurrentColors: () => {
        const { mode } = get();
        return schemes[mode] || schemes.light;
    },
}));

// Custom hook for theme-aware colors
export const useThemeColors = () => {
    const { mode, getCurrentColors } = useThemeStore();
    const colors = getCurrentColors();

    return {
        mode,
        colors,
        // Direct color access
        background: colors.colors.background0,
        backgroundMuted: colors.colors.background50,
        text: colors.colors.text900,
        textLight: colors.colors.text600,
        borderColor: colors.colors.text600,
        primary: colors.colors.indigo600,
        success: colors.colors.teal600,
        warning: colors.colors.amber600,
        error: colors.colors.rose600,
        info: colors.colors.blue600,
    };
};
