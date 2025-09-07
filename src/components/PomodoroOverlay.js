// src/components/PomodoroOverlay.js
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Text, Button, HStack, VStack } from '@gluestack-ui/themed';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import LottieView from 'lottie-react-native';
import { Audio } from 'expo-audio';
import { useThemeColors } from '../stores/theme';
import { useTimerStore } from '../stores/timer';
import ConfirmDialog from './ConfirmDialog'; // your existing themed dialog
import { useTranslation } from 'react-i18next';

function pad(n) { return n.toString().padStart(2, '0'); }
function fmt(sec) { const m = Math.floor(sec / 60), s = sec % 60; return `${pad(m)}:${pad(s)}`; }

export default function PomodoroOverlay() {
    const theme = useThemeColors();
    const { t } = useTranslation();

    const visible = useTimerStore(s => s.visible);
    const running = useTimerStore(s => s.running);
    const phase = useTimerStore(s => s.phase);        // 'idle' | 'focus' | 'break'
    const remaining = useTimerStore(s => s.remainingSec);
    const focusSec = useTimerStore(s => s.focusSec);
    const breakSec = useTimerStore(s => s.breakSec);
    const tick = useTimerStore(s => s.tick);
    const cancel = useTimerStore(s => s.cancel);

    // ------------- preload sound once -------------
    const achievementModule = require('../assets/sounds/achievement.mp3');
    const soundRef = useRef(null);

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
                const { sound } = await Audio.Sound.createAsync(achievementModule, { shouldPlay: false });
                if (mounted) soundRef.current = sound;
            } catch (e) {
                // ignore
            }
        })();
        return () => { mounted = false; if (soundRef.current) soundRef.current.unloadAsync(); };
    }, []);

    // ------------- timer interval -------------
    useEffect(() => {
        if (!running) return;
        const id = setInterval(() => tick(), 1000);
        return () => clearInterval(id);
    }, [running, tick]);

    // ------------- phase transition sound -------------
    const prevPhase = useRef(phase);
    useEffect(() => {
        const from = prevPhase.current;
        const to = phase;
        prevPhase.current = to;

        const finishedFocus = from === 'focus' && to === 'break';
        const finishedBreak = from === 'break' && to === 'idle';

        // Play only when a phase completes; NOT when user cancels (focus -> idle)
        if ((finishedFocus || finishedBreak) && soundRef.current) {
            soundRef.current.replayAsync(); // preloaded, so no dynamic require now
        }
    }, [phase]);

    // ------------- growing mind scale -------------
    const total = phase === 'focus' ? (focusSec || 1) : (breakSec || 1);
    const progress = useMemo(() => {
        if (!running) return 0;
        return Math.min(1, Math.max(0, (total - remaining) / total));
    }, [running, total, remaining]);

    const scale = useSharedValue(1);
    useEffect(() => {
        scale.value = withTiming(1 + 0.6 * progress, { duration: 250 }); // 1 -> 1.6
    }, [progress]);
    const scaleStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    // cancel confirmation
    const [confirmOpen, setConfirmOpen] = useState(false);

    if (!visible) return null;

    return (
        <Box position="absolute" left={0} top={0} right={0} bottom={0}
            style={{ backgroundColor: theme.background }} zIndex={9999}>
            <VStack flex={1} alignItems="center" justifyContent="center" gap="$6" p="$6">
                <Text size="lg" bold style={{ color: theme.text }}>
                    {phase === 'focus' ? t('focus') : t('break')}
                </Text>

                <Animated.View style={[{ width: 260, height: 260 }, scaleStyle]}>
                    <LottieView
                        source={require('../assets/lottie/brain.json')}
                        autoPlay loop
                        style={{ width: '100%', height: '100%' }}
                    />
                </Animated.View>

                <Text size="4xl" bold style={{ color: theme.text }}>{fmt(remaining)}</Text>
                <Text size="sm" style={{ color: theme.textLight }}>{t('time_remaining')}</Text>

                <HStack gap="$3" mt="$4">
                    <Button
                        variant="outline"
                        style={{ borderColor: theme.borderColor, borderRadius: 12 }}
                        onPress={() => setConfirmOpen(true)}
                    >
                        {/* Use Stop instead of Cancel */}
                        <Text style={{ color: theme.text }}>{t('stop')}</Text>
                    </Button>
                </HStack>
            </VStack>

            <ConfirmDialog
                isOpen={confirmOpen}
                title={t('stop_timer_title')}
                message={t('stop_timer_message')}
                cancelLabel={t('keep_going')}
                confirmLabel={t('stop_timer')}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={() => { setConfirmOpen(false); cancel(); }}
            />
        </Box>
    );
}
