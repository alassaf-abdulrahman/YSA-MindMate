import React from 'react';
import {
    Modal, ModalBackdrop, ModalContent, ModalHeader, ModalBody, ModalFooter,
    Box, HStack, VStack, Text, Button, Pressable
} from '@gluestack-ui/themed';
import { useThemeColors } from '../stores/theme';
import { useTimerStore } from '../stores/timer';
import { useTranslation } from 'react-i18next';

export default function PomodoroPickerDialog({ open, onClose }) {
    const theme = useThemeColors();
    const { t } = useTranslation();
    const start = useTimerStore(s => s.start);

    const choose = (focusMin, breakMin) => {
        start({ focusSec: focusMin * 60, breakSec: breakMin * 60 });
        onClose?.();
    };

    return (
        <Modal isOpen={open} onClose={onClose}>
            <ModalBackdrop />
            <ModalContent
                style={{
                    backgroundColor: theme.background,
                    borderWidth: 1,
                    borderColor: theme.borderColor,
                    borderRadius: 16,
                }}
            >
                <ModalHeader style={{ borderBottomWidth: 1, borderBottomColor: theme.borderColor, paddingBottom: 12 }}>
                    <Text size="lg" bold style={{ color: theme.text }}>
                        {t('pomodoro.title')}
                    </Text>
                </ModalHeader>

                <ModalBody>
                    <VStack gap="$4">
                        <Text size="sm" style={{ color: theme.text }}>{t('pomodoro.choose')}</Text>

                        <Pressable onPress={() => choose(25, 5)}>
                            <Box
                                p="$4"
                                rounded="$xl"
                                style={{
                                    backgroundColor: theme.backgroundMuted,
                                    borderWidth: 1,
                                    borderColor: theme.borderColor,
                                }}
                            >
                                <Text size="md" bold style={{ color: theme.text }}>
                                    {t('pomodoro.option25')}
                                </Text>
                                <Text size="xs" style={{ color: theme.textLight }}>
                                    {t('pomodoro.option25_desc')}
                                </Text>
                            </Box>
                        </Pressable>

                        <Pressable onPress={() => choose(50, 10)}>
                            <Box
                                p="$4"
                                rounded="$xl"
                                style={{
                                    backgroundColor: theme.backgroundMuted,
                                    borderWidth: 1,
                                    borderColor: theme.borderColor,
                                }}
                            >
                                <Text size="md" bold style={{ color: theme.text }}>
                                    {t('pomodoro.option50')}
                                </Text>
                                <Text size="xs" style={{ color: theme.textLight }}>
                                    {t('pomodoro.option50_desc')}
                                </Text>
                            </Box>
                        </Pressable>
                    </VStack>
                </ModalBody>

                <ModalFooter style={{ borderTopWidth: 1, borderTopColor: theme.borderColor, paddingTop: 12 }}>
                    <HStack gap="$3">
                        <Button variant="outline" style={{ borderColor: theme.borderColor, borderRadius: 12 }} onPress={onClose}>
                            <Text style={{ color: theme.text }}>{t('cancel')}</Text>
                        </Button>
                    </HStack>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}
