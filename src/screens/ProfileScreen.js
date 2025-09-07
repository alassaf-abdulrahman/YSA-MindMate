import React, { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { Box, Text, Button, VStack, HStack, Pressable, Image } from '@gluestack-ui/themed';
import { useThemeColors } from '../stores/theme';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, User, GraduationCap, LogOut } from 'lucide-react-native';
import { useNavStore } from '../stores/nav';

import { useUserStore, useUnlockedAvatars, avatarSourceByKey } from '../stores/user';
import AvatarGrid from '../components/profile/AvatarGrid';

export default function ProfileScreen() {
    const theme = useThemeColors();
    const { t } = useTranslation();
    const { smartBack } = useNavStore();

    const username = useUserStore(s => s.username);
    const university = useUserStore(s => s.university);
    const level = useUserStore(s => s.level);
    const savedAvatarKey = useUserStore(s => s.avatarKey);
    const setAvatar = useUserStore(s => s.setAvatar);

    const avatars = useUnlockedAvatars();

    // local “pending change” until user taps Save
    const [pendingAvatar, setPendingAvatar] = useState(savedAvatarKey);
    const dirty = pendingAvatar !== savedAvatarKey;

    const currentSrc = useMemo(() => avatarSourceByKey(pendingAvatar), [pendingAvatar]);

    const containerStyle = {
        maxWidth: 480,          // was 560
        width: '100%',
        alignSelf: 'center',
        paddingHorizontal: 12,  // insets inside the container
    };

    const onSave = () => {
        const picked = avatars.find(a => a.key === pendingAvatar);
        if (!picked || picked.locked) return;
        setAvatar(pendingAvatar);
    };

    const onLogout = () => {
        // TODO: call your auth sign-out; for now just demo
        // navigation to login / clear stores, etc.
        console.log('logout…');
    };

    return (
        <Box flex={1} style={{ backgroundColor: theme.background }}>
            {/* Header */}
            <Box
                p="$4"
                pt="$6"
                style={{ backgroundColor: theme.background, borderBottomWidth: 1, borderBottomColor: theme.borderColor }}
            >
                <HStack alignItems="center" gap="$3">
                    <Pressable onPress={smartBack} style={{ padding: 8, borderRadius: 8, backgroundColor: theme.backgroundMuted }}>
                        <ArrowLeft size={20} color={theme.primary} />
                    </Pressable>
                    <Text size="xl" bold style={{ color: theme.text }}>{t('profile')}</Text>
                </HStack>
            </Box>

            <ScrollView flex={1} p="$4" showsVerticalScrollIndicator={false}>
                <VStack gap="$6" style={containerStyle}>
                    {/* Current avatar + level */}
                    <VStack alignItems="center" gap="$3">
                        <Box w="$32" h="$32" rounded="$full" overflow="hidden" style={{ borderWidth: 3, borderColor: theme.primary }}>
                            <Image source={currentSrc} alt="Current avatar" style={{ width: '100%', height: '100%' }} />
                        </Box>

                        <HStack alignItems="center" gap="$2">
                            <GraduationCap size={18} color={theme.primary} />
                            <Text size="sm" bold style={{ color: theme.text }}>
                                {t('your_level')}: {level}
                            </Text>
                        </HStack>
                    </VStack>

                    {/* Avatar catalogue (constrained width) */}
                    <VStack gap="$3">
                        <Text size="md" bold style={{ color: theme.text }}>{t('select_avatar')}</Text>
                        <AvatarGrid
                            items={avatars}
                            selectedKey={pendingAvatar}
                            onSelect={(key) => setPendingAvatar(key)}
                        />

                        <HStack gap="$3" justifyContent="flex-end">
                            <Button
                                variant="outline"
                                style={{ borderColor: theme.borderColor, borderRadius: 12 }}
                                onPress={() => setPendingAvatar(savedAvatarKey)}
                                disabled={!dirty}
                            >
                                <Text style={{ color: theme.text }}>{t('cancel')}</Text>
                            </Button>
                            <Button
                                onPress={onSave}
                                disabled={!dirty}
                                style={{ backgroundColor: theme.primary, borderRadius: 12, opacity: dirty ? 1 : 0.6 }}
                            >
                                <Text style={{ color: '#fff' }} bold>{t('save')}</Text>
                            </Button>
                        </HStack>
                    </VStack>

                    {/* Profile info (not full width) */}
                    <VStack gap="$4">
                        <VStack gap="$2">
                            <HStack alignItems="center" gap="$2">
                                <User size={20} color={theme.textLight} />
                                <Text size="sm" bold style={{ color: theme.text }}>{t('username')}</Text>
                            </HStack>
                            <Box p="$3" rounded="$lg" style={{ backgroundColor: theme.backgroundMuted, borderWidth: 1, borderColor: theme.borderColor }}>
                                <Text size="md" style={{ color: theme.text }}>{username}</Text>
                            </Box>
                        </VStack>

                        <VStack gap="$2">
                            <HStack alignItems="center" gap="$2">
                                <GraduationCap size={20} color={theme.textLight} />
                                <Text size="sm" bold style={{ color: theme.text }}>{t('university')}</Text>
                            </HStack>
                            <Box p="$3" rounded="$lg" style={{ backgroundColor: theme.backgroundMuted, borderWidth: 1, borderColor: theme.borderColor }}>
                                <Text size="md" style={{ color: theme.text }}>{university}</Text>
                            </Box>
                        </VStack>
                    </VStack>

                    {/* Logout */}
                    <VStack gap="$3" mt="$2">
                        <Button
                            onPress={onLogout}
                            style={{ backgroundColor: theme.error || '#ef4444', borderRadius: 12 }}
                        >
                            <HStack alignItems="center" gap="$2">
                                <LogOut size={16} color="#fff" />
                                <Text style={{ color: '#fff' }} bold>{t('logout')}</Text>
                            </HStack>
                        </Button>
                    </VStack>
                </VStack>
            </ScrollView>
        </Box>
    );
}
