import React, { useState, useEffect } from 'react';
import { Platform, Pressable as RNPressable } from 'react-native';
import {
    Box, Text, Button, VStack, HStack, Pressable,
    Modal, ModalBackdrop, ModalContent, ModalHeader, ModalBody, ModalFooter,
    Input, InputField, Textarea, TextareaInput
} from '@gluestack-ui/themed';
import DateTimePicker from '@react-native-community/datetimepicker';
import { X, Check, Calendar as CalendarIcon } from 'lucide-react-native';
import { z } from 'zod';
import { useThemeColors } from '../stores/theme';
import { useTranslation } from 'react-i18next';

export default function AddTaskDialog({ isOpen, onClose, onSubmit, mode = 'add', initialValues = null }) {
    const { t } = useTranslation();
    const theme = useThemeColors();

    const [title, setTitle] = useState(initialValues?.title || '');
    const [desc, setDesc] = useState(initialValues?.desc || '');
    const [priority, setPriority] = useState(initialValues?.priority || 'low');
    const [dueDate, setDueDate] = useState(initialValues?.due ? new Date(initialValues.due) : null);
    const [showPicker, setShowPicker] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    const yyyyMmDd = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
    const dueStr = yyyyMmDd(dueDate);

    // reset form when dialog opens with new initialValues
    useEffect(() => {
        if (isOpen) {
            setTitle(initialValues?.title || '');
            setDesc(initialValues?.desc || '');
            setPriority(initialValues?.priority || 'low');
            setDueDate(initialValues?.due ? new Date(initialValues.due) : null);
            setErrors({});
        }
    }, [isOpen, initialValues]);

    const buildSchema = () =>
        z.object({
            title: z
                .string()
                .trim()
                .min(2, t('validation.title_min'))
                .max(15, t('validation.title_max')),
            desc: z.string().trim().min(2, t('validation.description_min')),
            priority: z.enum(['low', 'medium', 'high'], {
                errorMap: () => ({ message: t('validation.priority') }),
            }),
            due: z
                .string()
                .optional()
                .refine(v => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), {
                    message: t('validation.due_format'),
                })
                .refine(v => {
                    if (!v) return true; // optional
                    const [y, m, d] = v.split('-').map(Number);
                    const picked = new Date(y, m - 1, d);
                    picked.setHours(0, 0, 0, 0);
                    return picked.getTime() >= startOfTomorrow().getTime(); // strictly future
                }, {
                    message: t('validation.future_date'),
                }),
        });

    const handleSubmit = async () => {
        setSubmitting(true);
        setErrors({});
        const parsed = buildSchema().safeParse({
            title, desc, priority, due: dueStr || undefined,
        });

        if (!parsed.success) {
            const fieldErrors = {};
            parsed.error.issues.forEach((iss) => { fieldErrors[iss.path[0]] = iss.message; });
            setErrors(fieldErrors);
            setSubmitting(false);
            return;
        }

        const task = {
            id: initialValues?.id || `task_${Date.now()}`,
            title: title.trim(),
            desc: desc.trim(),
            due: dueStr || undefined,
            priority,
            status: 'todo', // default column
        };

        try {
            onSubmit && onSubmit(task);
            // reset
            setTitle(''); setDesc(''); setPriority('low'); setDueDate(null);
            onClose && onClose();
        } finally {
            setSubmitting(false);
        }
    };

    const Chip = ({ value, label }) => {
        const active = priority === value;
        const fg = active ? '#ffffff'
            : value === 'low' ? '#10b981' : value === 'medium' ? '#f59e0b' : '#ef4444';
        return (
            <Pressable onPress={() => setPriority(value)}>
                <Box
                    px="$3"
                    py="$2"
                    rounded="$full"
                    style={{
                        backgroundColor: active ? theme.primary : theme.backgroundMuted,
                        borderWidth: 1,
                        borderColor: active ? theme.primary : theme.borderColor,
                    }}
                >
                    <Text size="sm" bold style={{ color: fg }}>{label}</Text>
                </Box>
            </Pressable>
        );
    };

    // local midnight helpers (avoid timezone surprises)
    const startOfToday = () => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    };
    const startOfTomorrow = () => {
        const d = startOfToday();
        d.setDate(d.getDate() + 1); // strictly future (> today)
        return d;
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <ModalBackdrop />
            <ModalContent
                style={{
                    backgroundColor: theme.background,
                    borderWidth: 1,
                    borderColor: theme.borderColor,
                    borderRadius: 16,
                    // no shadows
                }}
            >
                <ModalHeader
                    style={{
                        borderBottomWidth: 1,
                        borderBottomColor: theme.borderColor,
                        paddingBottom: 16,
                    }}
                >
                    <HStack alignItems="center" justifyContent="space-between" flex={1}>
                        <Text size="lg" bold style={{ color: theme.text }}>
                            {mode === 'edit' ? t('edit_task') : t('add_new_task')}
                        </Text>
                        <Pressable
                            onPress={onClose}
                            style={{ padding: 8, borderRadius: 8, backgroundColor: theme.backgroundMuted }}
                        >
                            <X size={18} color={theme.textLight} />
                        </Pressable>
                    </HStack>
                </ModalHeader>

                <ModalBody style={{ paddingVertical: 16 }}>
                    <VStack gap="$4">
                        {/* Title */}
                        <VStack gap="$2">
                            <Text size="sm" bold style={{ color: theme.text }}>{t('task_title')}</Text>
                            <Input style={{ borderColor: theme.borderColor, borderRadius: 12 }}>
                                <InputField
                                    value={title}
                                    onChangeText={setTitle}
                                    placeholder={t('task_title_ph')}
                                    maxLength={15}
                                    style={{ color: theme.text }}
                                />
                            </Input>
                            {!!errors.title && <Text size="xs" style={{ color: '#ef4444' }}>{errors.title}</Text>}
                        </VStack>

                        {/* Description */}
                        <VStack gap="$2">
                            <Text size="sm" bold style={{ color: theme.text }}>{t('task_description')}</Text>
                            <Textarea style={{ borderColor: theme.borderColor, borderRadius: 12 }}>
                                <TextareaInput
                                    value={desc}
                                    onChangeText={setDesc}
                                    placeholder={t('task_description_ph')}
                                    style={{ color: theme.text, minHeight: 90 }}
                                    multiline
                                />
                            </Textarea>
                            {!!errors.desc && <Text size="xs" style={{ color: '#ef4444' }}>{errors.desc}</Text>}
                        </VStack>

                        {/* Priority */}
                        <VStack gap="$2">
                            <Text size="sm" bold style={{ color: theme.text }}>{t('priority')}</Text>
                            <HStack gap="$3">
                                <Chip value="low" label={t('low')} />
                                <Chip value="medium" label={t('medium')} />
                                <Chip value="high" label={t('high')} />
                            </HStack>
                            {!!errors.priority && <Text size="xs" style={{ color: '#ef4444' }}>{errors.priority}</Text>}
                        </VStack>

                        {/* Due Date (Date Picker) */}
                        <VStack gap="$2">
                            <Text size="sm" bold style={{ color: theme.text }}>
                                {t('due_date_optional')}
                            </Text>

                            {/* Make the input read-only; tap to open native picker */}
                            <RNPressable onPress={() => setShowPicker(true)}>
                                <Input pointerEvents="none" style={{ borderColor: theme.borderColor, borderRadius: 12 }}>
                                    <InputField
                                        value={dueStr}
                                        editable={false}
                                        placeholder="YYYY-MM-DD"
                                        style={{ color: theme.text }}
                                    />
                                    <Box pr="$3" justifyContent="center" alignItems="center">
                                        <CalendarIcon size={16} color={theme.textLight} />
                                    </Box>
                                </Input>
                            </RNPressable>

                            {!!errors.due && <Text size="xs" style={{ color: '#ef4444' }}>{errors.due}</Text>}

                            {showPicker && (
                                <DateTimePicker
                                    value={dueDate || new Date()}
                                    mode="date"
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    minimumDate={startOfTomorrow()}
                                    onChange={(event, date) => {
                                        // Android closes itself; iOS keeps showing until we hide
                                        if (Platform.OS !== 'ios') setShowPicker(false);
                                        if (event.type === 'dismissed') return;
                                        setDueDate(date || null);
                                    }}
                                // No shadows to control here; native view
                                />
                            )}

                            {Platform.OS === 'ios' && showPicker && (
                                <HStack justifyContent="flex-end" gap="$3" mt="$2">
                                    <Button
                                        variant="outline"
                                        onPress={() => { setShowPicker(false); }}
                                        style={{ borderColor: theme.borderColor, borderRadius: 12 }}
                                    >
                                        <Text style={{ color: theme.text }}>{t('cancel')}</Text>
                                    </Button>
                                    <Button
                                        onPress={() => setShowPicker(false)}
                                        style={{ backgroundColor: theme.primary, borderRadius: 12 }}
                                    >
                                        <Text style={{ color: '#ffffff' }} bold>{t('save')}</Text>
                                    </Button>
                                </HStack>
                            )}
                        </VStack>
                    </VStack>
                </ModalBody>

                <ModalFooter
                    style={{
                        borderTopWidth: 1,
                        borderTopColor: theme.borderColor,
                        paddingTop: 12,
                    }}
                >
                    <Button
                        onPress={handleSubmit}
                        disabled={submitting}
                        style={{
                            backgroundColor: theme.primary,
                            borderRadius: 12,
                            opacity: submitting ? 0.7 : 1,
                        }}
                    >
                        <HStack alignItems="center" gap="$2">
                            <Check size={16} color="#ffffff" />
                            <Text style={{ color: '#ffffff' }} bold>
                                {mode === 'edit' ? t('update_task') : t('add_task')}
                            </Text>
                        </HStack>
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}
