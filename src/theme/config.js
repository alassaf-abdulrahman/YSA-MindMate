import { config as base } from '@gluestack-ui/config';
import { schemes } from '../stores/schemes';

// quick & safe merge
const deepMerge = (a, b) => {
    const out = { ...a };
    for (const k in b) {
        if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) {
            out[k] = deepMerge(a[k] || {}, b[k]);
        } else out[k] = b[k];
    }
    return out;
};

export const makeThemeConfig = (mode) => {
    const s = schemes[mode] || schemes.light;

    // console.log(`🎨 Creating theme for mode: ${mode}`, s.colors);

    // map our simple colors onto gluestack tokens that components use
    const overrides = {
        tokens: {
            colors: {
                // surfaces / text
                backgroundLight: s.colors.background0,
                background: s.colors.background0,
                backgroundMuted: s.colors.background50,
                text: s.colors.text900,
                textLight: s.colors.text600,

                // Additional tokens that might be needed
                white: '#ffffff',
                borderColor: s.colors.text600,

                // intents / accent (used by Button/Badge/Alert variants)
                primary700: s.colors.indigo600,
                info700: s.colors.blue600,
                success700: s.colors.teal600,
                warning700: s.colors.amber600,
                error700: s.colors.rose600,
            },
        },
        // optional: set some default variants to use these tokens
        components: {
            Button: {
                variants: {
                    solid: {
                        bg: '$primary700',
                        _text: { color: '$white' },
                    },
                    success: {
                        bg: '$success700',
                        _text: { color: '$white' },
                    },
                    warning: {
                        bg: '$warning700',
                        _text: { color: '$text' },
                    },
                    danger: {
                        bg: '$error700',
                        _text: { color: '$white' },
                    },
                },
            },
        },
    };

    const finalConfig = deepMerge(base, overrides);
    // console.log(`✨ Final theme config colors:`, finalConfig.tokens.colors);

    return finalConfig;
};
