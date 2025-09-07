// src/screens/SettingsScreen.js
import React, { useState } from 'react';
import { Box, Text, Button, VStack, HStack, Pressable, ScrollView } from '@gluestack-ui/themed';
import { useThemeColors } from '../stores/theme';
import { useThemeStore } from '../stores/theme';
import { useTranslation } from 'react-i18next';
import { setLanguage } from '../i18n';
import { ArrowLeft, Palette, Globe, Check, AppWindow, CalendarHeart, HatGlasses } from 'lucide-react-native';
import { MaterialCommunityIcons as MCIcon } from '@expo/vector-icons';
import { useNavStore } from '../stores/nav';

export default function SettingsScreen({ onBackPress }) {
    const themeColors = useThemeColors();
    const { mode, setMode } = useThemeStore();
    const { t, i18n } = useTranslation();
    const { smartBack } = useNavStore();

    const [selectedTheme, setSelectedTheme] = useState(mode);
    const [selectedLanguage, setSelectedLanguage] = useState(i18n.language);

    // NEW: demo-only app icon choice (no persistence yet)
    const [selectedIconStyle, setSelectedIconStyle] = useState('original'); // 'original' | 'masked'

    const [isAnimating, setIsAnimating] = useState(false);

    const handleSaveChanges = async () => {
        setIsAnimating(true);

        if (selectedTheme !== mode) setMode(selectedTheme);
        if (selectedLanguage !== i18n.language) await setLanguage(selectedLanguage);

        // NOTE: selectedIconStyle is intentionally not persisted yet (demo only)
        // TODO (later): persist selectedIconStyle and trigger actual icon mask change.

        setTimeout(() => {
            setIsAnimating(false);
            onBackPress ? onBackPress() : smartBack();
        }, 300);
    };

    const themes = [
        { key: 'light', label: t('light'), icon: '☀️', description: t('light_description') },
        { key: 'dark', label: t('dark'), icon: '🌙', description: t('dark_description') },
        { key: 'cb', label: t('colorful'), icon: '🎨', description: t('colorful_description') },
    ];

    const languages = [
        { code: 'en', label: t('language.english'), flag: '🇺🇸', native: 'English' },
        { code: 'ms', label: t('language.malay'), flag: '🇲🇾', native: 'Bahasa Melayu' },
        { code: 'zh', label: t('language.chinese'), flag: '🇨🇳', native: '中文' },
    ];

    // NEW: app icon options (demo)
    const appIconOptions = [
        { key: 'original', label: t('app_icon.original'), description: t('app_icon.original_description') },
        { key: 'masked', label: t('app_icon.masked'), description: t('app_icon.masked_description') },
    ];

    const IconPreview = ({ variant }) => {
        // variant: 'original' | 'masked'
        const radius = variant === 'masked' ? 999 : 14;
        return (
            <Box
                alignItems="center"
                justifyContent="center"
                style={{
                    width: 48,
                    height: 48,
                    borderRadius: radius,
                    backgroundColor: themeColors.primary,
                }}
            >
                {variant === 'original' ? (
                    <CalendarHeart size={22} color="#ffffff" />
                ) : (
                    <HatGlasses size={22} color="#ffffff" />
                )}
            </Box>
        );
    };

    return (
        <Box flex={1} style={{ backgroundColor: themeColors.background }}>
            {/* Header */}
            <Box
                p="$4"
                pt="$6"
                style={{
                    backgroundColor: themeColors.background,
                    borderBottomWidth: 1,
                    borderBottomColor: themeColors.borderColor,
                }}
            >
                <HStack alignItems="center" gap="$3">
                    <Pressable
                        onPress={smartBack}
                        style={{
                            padding: 8,
                            borderRadius: 8,
                            backgroundColor: themeColors.backgroundMuted,
                        }}
                    >
                        <ArrowLeft size={20} color={themeColors.primary} />
                    </Pressable>
                    <Text size="xl" bold style={{ color: themeColors.text }}>
                        {t('settings')}
                    </Text>
                </HStack>
            </Box>

            {/* Scrollable Main Content */}
            <ScrollView flex={1} showsVerticalScrollIndicator={false}>
                <Box p="$4" gap="$6">
                    {/* App Theme */}
                    <Box
                        p="$5"
                        rounded="$3xl"
                        style={{
                            backgroundColor: themeColors.backgroundMuted,
                        }}
                    >
                        <HStack alignItems="center" mb="$5" gap="$3">
                            <Box p="$2" rounded="$full" style={{ backgroundColor: themeColors.primary }}>
                                <Palette size={20} color="#ffffff" />
                            </Box>
                            <Text size="lg" bold style={{ color: themeColors.text }}>
                                {t('app_theme')}
                            </Text>
                        </HStack>

                        <VStack gap="$4">
                            {themes.map((theme) => {
                                const active = selectedTheme === theme.key;
                                return (
                                    <Pressable key={theme.key} onPress={() => setSelectedTheme(theme.key)}>
                                        <Box
                                            p="$4"
                                            rounded="$2xl"
                                            style={{
                                                backgroundColor: active ? themeColors.primary : themeColors.background,
                                                borderWidth: 2,
                                                borderColor: active ? themeColors.primary : themeColors.borderColor,
                                                transform: [{ scale: active ? 1.02 : 1 }],
                                            }}
                                        >
                                            <HStack alignItems="center" justifyContent="space-between">
                                                <HStack alignItems="center" gap="$3" flex={1}>
                                                    <Text size="2xl">{theme.icon}</Text>
                                                    <VStack flex={1}>
                                                        <Text
                                                            size="md"
                                                            bold
                                                            style={{ color: active ? '#ffffff' : themeColors.text }}
                                                        >
                                                            {theme.label}
                                                        </Text>
                                                        <Text
                                                            size="sm"
                                                            style={{ color: active ? '#ffffff' : themeColors.textLight }}
                                                        >
                                                            {theme.description}
                                                        </Text>
                                                    </VStack>
                                                </HStack>

                                                {active && (
                                                    <Box p="$1" rounded="$full" style={{ backgroundColor: '#ffffff' }}>
                                                        <Check size={16} color={themeColors.primary} />
                                                    </Box>
                                                )}
                                            </HStack>
                                        </Box>
                                    </Pressable>
                                );
                            })}
                        </VStack>
                    </Box>

                    {/* App Language */}
                    <Box
                        p="$5"
                        rounded="$3xl"
                        style={{
                            backgroundColor: themeColors.backgroundMuted,
                        }}
                    >
                        <HStack alignItems="center" mb="$5" gap="$3">
                            <Box p="$2" rounded="$full" style={{ backgroundColor: themeColors.primary }}>
                                <Globe size={20} color="#ffffff" />
                            </Box>
                            <Text size="lg" bold style={{ color: themeColors.text }}>
                                {t('app_language')}
                            </Text>
                        </HStack>

                        <VStack gap="$4">
                            {languages.map((lang) => {
                                const active = selectedLanguage === lang.code;
                                return (
                                    <Pressable key={lang.code} onPress={() => setSelectedLanguage(lang.code)}>
                                        <Box
                                            p="$4"
                                            rounded="$2xl"
                                            style={{
                                                backgroundColor: active ? themeColors.primary : themeColors.background,
                                                borderWidth: 2,
                                                borderColor: active ? themeColors.primary : themeColors.borderColor,
                                                transform: [{ scale: active ? 1.02 : 1 }],
                                            }}
                                        >
                                            <HStack alignItems="center" justifyContent="space-between">
                                                <HStack alignItems="center" gap="$3" flex={1}>
                                                    <Text size="2xl">{lang.flag}</Text>
                                                    <VStack flex={1}>
                                                        <Text
                                                            size="md"
                                                            bold
                                                            style={{ color: active ? '#ffffff' : themeColors.text }}
                                                        >
                                                            {lang.label}
                                                        </Text>
                                                        <Text size="sm" style={{ color: active ? '#ffffff' : themeColors.textLight }}>
                                                            {lang.native}
                                                        </Text>
                                                    </VStack>
                                                </HStack>

                                                {active && (
                                                    <Box p="$1" rounded="$full" style={{ backgroundColor: '#ffffff' }}>
                                                        <Check size={16} color={themeColors.primary} />
                                                    </Box>
                                                )}
                                            </HStack>
                                        </Box>
                                    </Pressable>
                                );
                            })}
                        </VStack>
                    </Box>

                    {/* NEW: App Icon (demo-only) */}
                    <Box
                        p="$5"
                        rounded="$3xl"
                        style={{
                            backgroundColor: themeColors.backgroundMuted,
                        }}
                    >
                        <HStack alignItems="center" mb="$5" gap="$3">
                            <Box p="$2" rounded="$full" style={{ backgroundColor: themeColors.primary }}>
                                <AppWindow size={20} color="#ffffff" />
                            </Box>
                            <Text size="lg" bold style={{ color: themeColors.text }}>
                                {t('app_icon.title')}
                            </Text>
                        </HStack>

                        <VStack gap="$4">
                            {appIconOptions.map((opt) => {
                                const active = selectedIconStyle === opt.key;
                                return (
                                    <Pressable key={opt.key} onPress={() => setSelectedIconStyle(opt.key)}>
                                        <Box
                                            p="$4"
                                            rounded="$2xl"
                                            style={{
                                                backgroundColor: active ? themeColors.primary : themeColors.background,
                                                borderWidth: 2,
                                                borderColor: active ? themeColors.primary : themeColors.borderColor,
                                                transform: [{ scale: active ? 1.02 : 1 }],
                                            }}
                                        >
                                            <HStack alignItems="center" justifyContent="space-between">
                                                <HStack alignItems="center" gap="$3" flex={1}>
                                                    <IconPreview variant={opt.key} />
                                                    <VStack flex={1}>
                                                        <Text
                                                            size="md"
                                                            bold
                                                            style={{ color: active ? '#ffffff' : themeColors.text }}
                                                        >
                                                            {opt.label}
                                                        </Text>
                                                        <Text
                                                            size="sm"
                                                            style={{ color: active ? '#ffffff' : themeColors.textLight }}
                                                        >
                                                            {opt.description}
                                                        </Text>
                                                    </VStack>
                                                </HStack>

                                                {active && (
                                                    <Box p="$1" rounded="$full" style={{ backgroundColor: '#ffffff' }}>
                                                        <Check size={16} color={themeColors.primary} />
                                                    </Box>
                                                )}
                                            </HStack>
                                        </Box>
                                    </Pressable>
                                );
                            })}
                        </VStack>
                    </Box>

                    {/* Save Changes */}
                    <Box p="$4" style={{ backgroundColor: themeColors.background }}>
                        <Button
                            size="lg"
                            style={{
                                backgroundColor: themeColors.primary,
                                borderRadius: 12,
                                transform: [{ scale: isAnimating ? 0.95 : 1 }],
                            }}
                            onPress={handleSaveChanges}
                            disabled={isAnimating}
                        >
                            <HStack alignItems="center" gap="$2">
                                {isAnimating ? (
                                    <Box
                                        style={{
                                            width: 20,
                                            height: 20,
                                            borderRadius: 10,
                                            borderWidth: 2,
                                            borderColor: '#ffffff',
                                            borderTopColor: 'transparent',
                                        }}
                                    />
                                ) : (
                                    <Check size={20} color="#ffffff" />
                                )}
                                <Text style={{ color: '#ffffff' }} bold size="lg">
                                    {isAnimating ? t('applying') : t('save_changes')}
                                </Text>
                            </HStack>
                        </Button>
                    </Box>
                </Box>
            </ScrollView>
        </Box>
    );
}
