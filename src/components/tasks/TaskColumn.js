// src/components/tasks/TaskColumn.js
import React from 'react';
import { Dimensions, FlatList } from 'react-native';
import { Box, Text, HStack } from '@gluestack-ui/themed';
import { useThemeColors } from '../../stores/theme';
import TaskCard from './TaskCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function TaskColumn({
    title,
    tasks,
    canMoveNext,
    canMoveBack,
    onMoveForward,
    onMoveBack,
    onEdit,
    onDelete,
}) {
    const theme = useThemeColors();

    return (
        <Box
            width={SCREEN_WIDTH - 32}
            mr="$3"
            p="$4"
            rounded="$2xl"
            style={{
                backgroundColor: theme.background,
                borderWidth: 2,
                borderColor: theme.borderColor,
                height: '100%',                 // so FlatList has a height to scroll
            }}
        >
            <HStack alignItems="center" justifyContent="center" mb="$3">
                <Text size="lg" bold style={{ color: theme.text }}>
                    {title} ({tasks.length})
                </Text>
            </HStack>

            <FlatList
                data={tasks}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                    <TaskCard
                        task={item}
                        canMoveNext={canMoveNext}
                        canMoveBack={canMoveBack}
                        onMoveForward={() => onMoveForward?.(item.id)}
                        onMoveBack={() => onMoveBack?.(item.id)}
                        onEdit={() => onEdit?.(item)}
                        onDelete={() => onDelete?.(item)}
                    />
                )}
                contentContainerStyle={{ paddingBottom: 24, gap: 12 }}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
                style={{ flex: 1 }}
            />
        </Box>
    );
}
