// Enhanced color schemes for university student app
export const schemes = {
    light: {
        colors: {
            // neutral scale (bg/fg)
            background0: '#ffffff',
            background50: '#f8fafc',
            text900: '#0f172a',
            text600: '#475569',
            // status / accent - more vibrant for student app
            blue600: '#2563eb',
            teal600: '#0d9488',
            amber600: '#d97706',
            rose600: '#e11d48',
            indigo600: '#4f46e5',
        },
    },
    dark: {
        colors: {
            background0: '#0f172a',
            background50: '#1e293b',
            text900: '#f8fafc',
            text600: '#cbd5e1',
            blue600: '#3b82f6',
            teal600: '#14b8a6',
            amber600: '#f59e0b',
            rose600: '#fb7185',
            indigo600: '#6366f1',
        },
    },
    // color-blind friendly: avoid pure red/green; use blue/orange/purple with higher contrast
    cb: {
        colors: {
            background0: '#ffffff',
            background50: '#f1f5f9',
            text900: '#0f172a',
            text600: '#475569',
            blue600: '#1d4ed8',     // general accent / info
            teal600: '#1e3a8a',     // success-ish (deep blue instead of green)
            amber600: '#b45309',    // warning
            rose600: '#7c3aed',     // error-ish (purple instead of red)
            indigo600: '#4338ca',
        },
    },
};
