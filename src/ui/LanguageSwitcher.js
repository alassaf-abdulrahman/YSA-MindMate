import { HStack, Button, Text } from '@gluestack-ui/themed';
import { useTranslation } from 'react-i18next';
import { setLanguage } from '../i18n';
import { useThemeColors } from '../stores/theme';

export default function LanguageSwitcher() {
    const { i18n, t } = useTranslation();
    const current = i18n.language;
    const themeColors = useThemeColors();

    const langs = [
        { code: 'en', label: t('language.english') || 'English' },
        { code: 'ms', label: t('language.malay') || 'Bahasa Melayu' },
        { code: 'zh', label: t('language.chinese') || '中文' }
    ];

    return (
        <HStack gap="$2" mt="$4" justifyContent="center">
            {langs.map(l => (
                <Button
                    key={l.code}
                    variant={current === l.code ? 'solid' : 'outline'}
                    onPress={() => setLanguage(l.code)}
                    style={{
                        backgroundColor: current === l.code ? themeColors.primary : 'transparent',
                        borderColor: themeColors.primary,
                        borderWidth: current === l.code ? 0 : 1,
                        borderRadius: 12,
                    }}
                >
                    <Text style={{
                        color: current === l.code ? '#ffffff' : themeColors.primary
                    }}>
                        {l.label}
                    </Text>
                </Button>
            ))}
        </HStack>
    );
}
