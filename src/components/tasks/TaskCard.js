// src/components/tasks/TaskCard.js
import React, { useState } from 'react';
import { Box, Text, VStack, HStack, Pressable, Button, Modal, ModalBackdrop, ModalContent } from '@gluestack-ui/themed';
import { BookOpen, Clock, MoreVertical, Edit3, Trash2, ChevronRight, ChevronLeft } from 'lucide-react-native';
import { useThemeColors } from '../../stores/theme';
import { useTranslation } from 'react-i18next';

const colorFor = (p) => (p === 'high' ? '#ef4444' : p === 'medium' ? '#f59e0b' : '#10b981');

export default function TaskCard({
    task,
    canMoveNext,
    canMoveBack,
    onMoveForward,
    onMoveBack,
    onEdit,
    onDelete,
}) {
    const theme = useThemeColors();
    const { t } = useTranslation();
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <Box
            p="$4"
            rounded="$xl"
            style={{
                backgroundColor: theme.backgroundMuted,
                borderWidth: 1,
                borderColor: theme.borderColor,
            }}
        >
            <VStack gap="$2">
                {/* Header */}
                <HStack alignItems="center" justifyContent="space-between">
                    <Text size="md" bold style={{ color: theme.text }}>
                        {task.title}
                    </Text>

                    <HStack alignItems="center" gap="$2">
                        <Box px="$2" py="$1" rounded="$full" >
                            <Text size="xs" bold style={{ color: colorFor(task.priority) }}>
                                {task.priority}
                            </Text>
                        </Box>

                        <Pressable onPress={() => setMenuOpen(true)} style={{ padding: 6, borderRadius: 8 }}>
                            <MoreVertical size={18} color={theme.textLight} />
                        </Pressable>
                    </HStack>
                </HStack>

                {/* Body */}
                {!!task.desc && (
                    <Text size="sm" style={{ color: theme.textLight }}>
                        {task.desc}
                    </Text>
                )}

                <HStack alignItems="center" gap="$3">
                    {!!task.due && (
                        <HStack alignItems="center" gap="$1">
                            <Clock size={14} color={theme.textLight} />
                            <Text size="xs" style={{ color: theme.textLight }}>{t('due')}: {task.due}</Text>
                        </HStack>
                    )}
                </HStack>

                {/* Actions */}
                <HStack justifyContent="flex-end" gap="$2" mt="$2">
                    {canMoveBack && (
                        <Button
                            size="sm"
                            onPress={onMoveBack}
                            style={{ backgroundColor: theme.background, borderWidth: 1, borderColor: theme.borderColor, borderRadius: 12, paddingVertical: 6, paddingHorizontal: 12 }}
                        >
                            <HStack alignItems="center" gap="$1">
                                <ChevronLeft size={14} color={theme.text} />
                                <Text size="xs" bold style={{ color: theme.text }}>{t('move_back')}</Text>
                            </HStack>
                        </Button>
                    )}

                    {canMoveNext && (
                        <Button
                            size="sm"
                            onPress={onMoveForward}
                            style={{ backgroundColor: colorFor(task.priority), borderRadius: 12, paddingVertical: 6, paddingHorizontal: 12 }}
                        >
                            <HStack alignItems="center" gap="$1">
                                <Text size="xs" bold style={{ color: '#ffffff' }}>{t('move')}</Text>
                                <ChevronRight size={14} color="#ffffff" />
                            </HStack>
                        </Button>
                    )}
                </HStack>
            </VStack>

            {/* Tiny modal menu for Edit/Delete */}
            <Modal isOpen={menuOpen} onClose={() => setMenuOpen(false)}>
                <ModalBackdrop />
                <ModalContent
                    style={{
                        backgroundColor: theme.background,
                        borderWidth: 1,
                        borderColor: theme.borderColor,
                        borderRadius: 16,
                        padding: 8,
                        width: '70%',
                    }}
                >
                    <Pressable
                        onPress={() => { setMenuOpen(false); onEdit?.(); }}
                        style={{ paddingVertical: 12, paddingHorizontal: 8, borderRadius: 10 }}
                    >
                        <HStack alignItems="center" gap="$3">
                            <Edit3 size={18} color={theme.text} />
                            <Text style={{ color: theme.text }}>{t('edit')}</Text>
                        </HStack>
                    </Pressable>

                    <Pressable
                        onPress={() => { setMenuOpen(false); onDelete?.(); }}
                        style={{ paddingVertical: 12, paddingHorizontal: 8, borderRadius: 10 }}
                    >
                        <HStack alignItems="center" gap="$3">
                            <Trash2 size={18} color="#ef4444" />
                            <Text style={{ color: '#ef4444' }}>{t('delete')}</Text>
                        </HStack>
                    </Pressable>
                </ModalContent>
            </Modal>
        </Box>
    );
}
