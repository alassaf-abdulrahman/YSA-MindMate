import React from 'react';
import { Box, Text, VStack, HStack, Pressable } from '@gluestack-ui/themed';
import { ChevronRight } from 'lucide-react-native';
import { useThemeColors } from '../stores/theme';
import { getWeekSubjects } from '../utils/calendarAdapter';
import { useTranslation } from 'react-i18next';

export default function WeekGrid({ weekNumbers, weeksMap, getWeekColor, onSelectWeek }) {
    const theme = useThemeColors();
    const { t } = useTranslation();

    return (
        <VStack gap="$3">
            {weekNumbers.map((wk) => {
                const subjects = getWeekSubjects(weeksMap, wk);

                const taskCount = subjects.reduce((acc, s) => acc + (s.tasks?.length || 0), 0);

                const hasTasks = taskCount > 0;
                const color = getWeekColor(taskCount);

                return (
                    <Pressable key={wk} onPress={() => onSelectWeek(wk)}>
                        <Box
                            p="$4"
                            rounded="$xl"
                            style={{
                                backgroundColor: hasTasks ? color : theme.background,
                                borderWidth: 2,
                                borderColor: hasTasks ? color : theme.borderColor,
                            }}
                        >
                            <HStack alignItems="center" justifyContent="space-between">
                                <HStack alignItems="center" gap="$3">
                                    <Box p="$2" rounded="$full" style={{ backgroundColor: hasTasks ? '#ffffff' : theme.primary }}>
                                        <Text size="sm" bold style={{ color: hasTasks ? color : '#ffffff' }}>{wk}</Text>
                                    </Box>
                                    <VStack>
                                        <Text size="md" bold style={{ color: hasTasks ? '#ffffff' : theme.text }}>
                                            {t('week')} {wk}
                                        </Text>
                                        <Text size="sm" style={{ color: hasTasks ? '#ffffff' : theme.textLight }}>
                                            {t('tasks_n', { count: taskCount })}
                                        </Text>
                                    </VStack>
                                </HStack>
                                <ChevronRight size={20} color={hasTasks ? '#ffffff' : theme.textLight} />
                            </HStack>
                        </Box>
                    </Pressable>
                );
            })}
        </VStack>
    );
}
