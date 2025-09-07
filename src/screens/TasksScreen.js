// src/screens/TasksScreen.js
import React, { useEffect, useState, useMemo } from 'react';
import { View } from 'react-native';
import { Box, Text, Button, HStack } from '@gluestack-ui/themed';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react-native';
import { useThemeColors } from '../stores/theme';

import KanbanBoard from '../components/tasks/KanbanBoard';
import AddTaskDialog from '../components/AddTaskDialog';         // enhanced to support "edit"
import ConfirmDialog from '../components/ConfirmDialog';

import mockTasks from "../mock/mockTasks.json"

export default function TasksScreen({ navigationSource = 'home' }) {
    const theme = useThemeColors();
    const { t } = useTranslation();

    // ---- entrance animation (same rule as Calendar)
    const dir = navigationSource === 'home' ? 1 : -1;
    const screenOpacity = useSharedValue(0);
    const screenTx = useSharedValue(24 * dir);
    const headerOpacity = useSharedValue(0);
    const contentOpacity = useSharedValue(0);

    useEffect(() => {
        screenOpacity.value = withTiming(1, { duration: 280 });
        screenTx.value = withSpring(0, { damping: 20, stiffness: 120 });
        headerOpacity.value = withTiming(1, { duration: 320, delay: 80 });
        contentOpacity.value = withTiming(1, { duration: 320, delay: 160 });
    }, [navigationSource]);

    const screenStyle = useAnimatedStyle(() => ({
        opacity: screenOpacity.value,
        transform: [{ translateX: screenTx.value }],
    }));
    const headerStyle = useAnimatedStyle(() => ({ opacity: headerOpacity.value }));
    const contentStyle = useAnimatedStyle(() => ({ opacity: contentOpacity.value }));

    // ---- board state
    const [cols, setCols] = useState(() => mockTasks); // {todo:[], inProgress:[], done:[]}

    const order = useMemo(() => ['todo', 'inProgress', 'done'], []);
    const nextKey = (key) => order[order.indexOf(key) + 1] ?? null;
    const prevKey = (key) => order[order.indexOf(key) - 1] ?? null;

    const moveTask = (taskId, fromKey, dir) => {
        const target = dir > 0 ? nextKey(fromKey) : prevKey(fromKey);
        if (!target) return;
        setCols((prev) => {
            const moving = prev[fromKey].find((t) => t.id === taskId);
            if (!moving) return prev;
            return {
                ...prev,
                [fromKey]: prev[fromKey].filter((t) => t.id !== taskId),
                [target]: [moving, ...prev[target]],
            };
        });
    };

    const deleteTask = (taskId, fromKey) => {
        setCols((prev) => ({
            ...prev,
            [fromKey]: prev[fromKey].filter((t) => t.id !== taskId),
        }));
    };

    const updateTask = (updated, fromKey) => {
        // if priority/title/desc/due changed but status stays the same
        setCols((prev) => ({
            ...prev,
            [fromKey]: prev[fromKey].map((t) => (t.id === updated.id ? { ...t, ...updated } : t)),
        }));
    };

    // ---- dialogs
    const [showAdd, setShowAdd] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [editPayload, setEditPayload] = useState(null); // {task, fromKey}
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmPayload, setConfirmPayload] = useState(null); // {taskId, fromKey}

    return (
        <Animated.View style={[{ flex: 1, backgroundColor: theme.background }, screenStyle]}>
            {/* Header */}
            <Animated.View style={headerStyle}>
                <Box
                    p="$4"
                    pt="$6"
                    style={{
                        backgroundColor: theme.background,
                        borderBottomWidth: 1,
                        borderBottomColor: theme.borderColor,
                    }}
                >
                    <HStack alignItems="center" justifyContent="space-between">
                        <Text size="xl" bold style={{ color: theme.text }}>
                            {t('tasks')}
                        </Text>
                        <Button style={{ backgroundColor: theme.primary, borderRadius: 12 }} onPress={() => setShowAdd(true)}>
                            <HStack alignItems="center" gap="$2">
                                <Plus size={16} color="#ffffff" />
                                <Text style={{ color: '#ffffff' }} bold>{t('add')}</Text>
                            </HStack>
                        </Button>
                    </HStack>
                </Box>
            </Animated.View>

            {/* Body */}
            <Animated.View style={[{ flex: 1 }, contentStyle]}>
                <View style={{ flex: 1 }}>
                    <KanbanBoard
                        columns={[
                            {
                                key: 'todo',
                                title: t('to_do'),
                                tasks: cols.todo,
                                canMoveBack: false,
                                canMoveNext: true,
                                onMoveForward: (id) => moveTask(id, 'todo', +1),
                                onMoveBack: undefined,
                                onEdit: (task) => { setEditPayload({ task, fromKey: 'todo' }); setEditOpen(true); },
                                onDelete: (task) => { setConfirmPayload({ taskId: task.id, fromKey: 'todo' }); setConfirmOpen(true); },
                            },
                            {
                                key: 'inProgress',
                                title: t('in_progress'),
                                tasks: cols.inProgress,
                                canMoveBack: true,
                                canMoveNext: true,
                                onMoveForward: (id) => moveTask(id, 'inProgress', +1),
                                onMoveBack: (id) => moveTask(id, 'inProgress', -1),
                                onEdit: (task) => { setEditPayload({ task, fromKey: 'inProgress' }); setEditOpen(true); },
                                onDelete: (task) => { setConfirmPayload({ taskId: task.id, fromKey: 'inProgress' }); setConfirmOpen(true); },
                            },
                            {
                                key: 'done',
                                title: t('done'),
                                tasks: cols.done,
                                canMoveBack: true,
                                canMoveNext: false,
                                onMoveForward: undefined,
                                onMoveBack: (id) => moveTask(id, 'done', -1),
                                onEdit: (task) => { setEditPayload({ task, fromKey: 'done' }); setEditOpen(true); },
                                onDelete: (task) => { setConfirmPayload({ taskId: task.id, fromKey: 'done' }); setConfirmOpen(true); },
                            },
                        ]}
                    />
                </View>
            </Animated.View>

            {/* Add */}
            <AddTaskDialog
                isOpen={showAdd}
                onClose={() => setShowAdd(false)}
                onSubmit={(task) => {
                    // new tasks default to todo
                    setCols((prev) => ({ ...prev, todo: [task, ...prev.todo] }));
                }}
            />

            {/* Edit (reuses the same dialog) */}
            <AddTaskDialog
                isOpen={editOpen}
                mode="edit"
                initialValues={editPayload?.task || null}
                onClose={() => setEditOpen(false)}
                onSubmit={(updated) => {
                    // keep same column
                    if (editPayload?.fromKey) updateTask(updated, editPayload.fromKey);
                }}
            />

            {/* Delete confirm */}
            <ConfirmDialog
                isOpen={confirmOpen}
                title={t('confirm_delete_title')}
                message={t('confirm_delete_message')}
                confirmLabel={t('delete')}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={() => {
                    if (confirmPayload) deleteTask(confirmPayload.taskId, confirmPayload.fromKey);
                    setConfirmOpen(false);
                }}
            />
        </Animated.View>
    );
}
