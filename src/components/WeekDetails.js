// src/components/WeekDetails.js
import React, { useEffect } from 'react';
import { Box, Text, VStack, HStack, Pressable } from '@gluestack-ui/themed';
import { ArrowLeft, Calendar, Clock, BookOpen, Pencil } from 'lucide-react-native';
import { BackHandler } from 'react-native';
import { useThemeColors } from '../stores/theme';
import { useTranslation } from 'react-i18next';
import { getWeekSubjects } from '../utils/calendarAdapter';

export default function WeekDetails({ weekNumber, weeksMap, onBack, onEditDueDate }) {
    const theme = useThemeColors();
    const { t } = useTranslation();

    useEffect(() => {
        const sub = BackHandler.addEventListener('hardwareBackPress', () => {
            onBack?.();
            return true;
        });
        return () => sub.remove();
    }, [onBack]);

    const subjects = getWeekSubjects(weeksMap, weekNumber);

    return (
        <VStack gap="$4">
            <HStack alignItems="center" gap="$3" mb="$2">
                <Pressable onPress={onBack} style={{ padding: 8, borderRadius: 8, backgroundColor: theme.backgroundMuted }}>
                    <ArrowLeft size={20} color={theme.primary} />
                </Pressable>
                <Text size="lg" bold style={{ color: theme.text }}>
                    {t('semester')} · {t('current_week')} {weekNumber}
                </Text>
            </HStack>

            {!subjects.length ? (
                <Box p="$8" alignItems="center" style={{ backgroundColor: theme.backgroundMuted, borderRadius: 16 }}>
                    <Calendar size={48} color={theme.textLight} />
                    <Text size="lg" bold textAlign="center" style={{ color: theme.textLight }} mt="$3">
                        {t('no_tasks_for_week') || 'No tasks for this week'}
                    </Text>
                </Box>
            ) : (
                subjects.map((subject) => (
                    <Box
                        key={subject.id}
                        p="$4"
                        rounded="$2xl"
                        style={{ backgroundColor: theme.background, borderWidth: 2, borderColor: theme.borderColor }}
                    >
                        <HStack alignItems="center" gap="$3" mb="$3">
                            <Box p="$2" rounded="$full" style={{ backgroundColor: theme.primary }}>
                                <BookOpen size={16} color="#fff" />
                            </Box>
                            <Text size="lg" bold style={{ color: theme.text }}>
                                {subject.name}
                            </Text>
                        </HStack>

                        <VStack gap="$3">
                            {(subject.tasks || []).filter(t => Number(t.week) === Number(weekNumber)).map((task) => (
                                <Box
                                    key={task.id}
                                    p="$3"
                                    rounded="$xl"
                                    style={{ backgroundColor: theme.backgroundMuted, borderLeftWidth: 4, borderLeftColor: theme.primary }}
                                >
                                    <VStack gap="$2">
                                        <HStack alignItems="center" justifyContent="space-between">
                                            <Text size="md" bold style={{ color: theme.text }}>{task.name}</Text>
                                            <Pressable onPress={() => onEditDueDate && onEditDueDate({ subjectId: subject.id, task })}>
                                                <HStack alignItems="center" gap="$1">
                                                    <Pencil size={14} color={theme.primary} />
                                                    <Text size="xs" bold style={{ color: theme.primary }}>{t('edit') || 'Edit'}</Text>
                                                </HStack>
                                            </Pressable>
                                        </HStack>

                                        <HStack alignItems="center" gap="$3">
                                            <HStack alignItems="center" gap="$1">
                                                <Calendar size={14} color={theme.textLight} />
                                                <Text size="sm" style={{ color: theme.textLight }}>{task.date}</Text>
                                            </HStack>
                                            <HStack alignItems="center" gap="$1">
                                                <Clock size={14} color={theme.textLight} />
                                                <Text size="sm" style={{ color: theme.textLight }}>{task.time}</Text>
                                            </HStack>
                                        </HStack>
                                    </VStack>
                                </Box>
                            ))}
                        </VStack>
                    </Box>
                ))
            )}
        </VStack>
    );
}
