import React, { useEffect } from 'react';
import { Box, Text, Button, VStack, HStack, ScrollView } from '@gluestack-ui/themed';
import { useThemeColors } from '../stores/theme';
import { useTranslation } from 'react-i18next';
import { Settings, Rocket, Zap } from 'lucide-react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';

import PomodoroPickerDialog from '../components/PomodoroPickerDialog';
import PomodoroOverlay from '../components/PomodoroOverlay';

import { useTimerStore } from '../stores/timer';
import { useFocusStore } from '../stores/focus';
import { useUserStore } from '../stores/user';

import AvatarBubble from '../components/AvatarBubble';
import WeeklyHoursChart from '../components/home/WeeklyHoursChart';
import weeklyStudyMock from '../mock/weeklyStudy.sample.json';

export default function HomeScreen({ onSettingsPress, onProfilePress }) {
    const theme = useThemeColors();
    const { t } = useTranslation();

    // --- entrance anims
    const op = useSharedValue(0);
    const tx = useSharedValue(-24);
    const opH = useSharedValue(0);
    const opC = useSharedValue(0);
    useEffect(() => {
        op.value = withTiming(1, { duration: 280 });
        tx.value = withSpring(0, { damping: 20, stiffness: 120 });
        opH.value = withTiming(1, { duration: 320, delay: 80 });
        opC.value = withTiming(1, { duration: 320, delay: 160 });
    }, []);
    const screenStyle = useAnimatedStyle(() => ({ opacity: op.value, transform: [{ translateX: tx.value }] }));
    const headerStyle = useAnimatedStyle(() => ({ opacity: opH.value }));
    const contentStyle = useAnimatedStyle(() => ({ opacity: opC.value }));

    // picker state
    const [pickerOpen, setPickerOpen] = React.useState(false);

    // sync timer overlay visibility -> focus store (so App hides footer)
    const overlayVisible = useTimerStore(s => s.visible);
    const setFocusActive = useFocusStore(s => s.setActive);
    useEffect(() => {
        setFocusActive(!!overlayVisible);
        return () => setFocusActive(false); // safety on unmount
    }, [overlayVisible, setFocusActive]);

    // avatar
    const avatarKey = useUserStore(s => s.avatarKey);

    return (
        <Animated.View style={[{ flex: 1, backgroundColor: theme.background }, screenStyle]}>
            {/* Header */}
            <Animated.View style={headerStyle}>
                <Box
                    p="$4"
                    pt="$6"
                    flexDirection="row"
                    justifyContent="space-between"
                    alignItems="center"
                    style={{ backgroundColor: theme.background, borderBottomWidth: 1, borderBottomColor: theme.borderColor }}
                >
                    <Button variant="ghost" onPress={onSettingsPress} style={{ padding: 8, backgroundColor: theme.backgroundMuted, borderRadius: 12 }}>
                        <Settings size={24} color={theme.primary} />
                    </Button>

                    <Box alignItems="center">
                        <Text size="lg" bold style={{ color: theme.primary }}>{t('app_name')}</Text>
                        <Text size="xs" style={{ color: theme.textLight }}>{t('student_portal')}</Text>
                    </Box>

                    <Button
                        variant="ghost"
                        onPress={onProfilePress}
                        style={{ padding: 6, backgroundColor: theme.backgroundMuted, borderRadius: 9999 }}
                    >
                        <AvatarBubble avatarKey={avatarKey} size={28} />
                    </Button>
                </Box>
            </Animated.View>

            {/* Content */}
            <Animated.View style={[{ flex: 1 }, contentStyle]}>
                <ScrollView flex={1} p="$4" showsVerticalScrollIndicator={false}>
                    <VStack gap="$6">
                        {/* Level-up / Pomodoro card */}
                        <Box p="$6" rounded="$3xl" style={{ backgroundColor: theme.backgroundMuted }} alignItems="center">
                            <VStack gap="$4" alignItems="center">
                                <Box p="$4" rounded="$full" style={{ backgroundColor: theme.primary }}>
                                    <Rocket size={32} color="#fff" />
                                </Box>

                                <Text size="2xl" bold textAlign="center" style={{ color: theme.text }}>
                                    {t('ready_to_level_up')}
                                </Text>
                                <Text size="md" textAlign="center" style={{ color: theme.textLight }}>
                                    {t('level_up_description')}
                                </Text>

                                <Button
                                    size="lg"
                                    style={{ backgroundColor: theme.primary, borderRadius: 12 }}
                                    onPress={() => setPickerOpen(true)}
                                >
                                    <HStack alignItems="center" gap="$2">
                                        <Zap size={20} color="#fff" />
                                        <Text style={{ color: '#fff' }} bold size="lg">
                                            {t('start_now')}
                                        </Text>
                                    </HStack>
                                </Button>
                            </VStack>
                        </Box>

                        {/* Weekly study hours chart */}
                        <WeeklyHoursChart data={weeklyStudyMock.daily} />
                    </VStack>
                </ScrollView>
            </Animated.View>

            {/* Pomodoro plan chooser */}
            <PomodoroPickerDialog open={pickerOpen} onClose={() => setPickerOpen(false)} />

            {/* Full-screen overlay (sets useTimerStore.visible internally) */}
            <PomodoroOverlay />
        </Animated.View>
    );
}
