// src/components/AddSubjectDialog.js
import React, { useState, useMemo } from 'react';
import {
    Modal, ModalBackdrop, ModalContent, ModalHeader, ModalBody, ModalFooter,
    Box, Text, HStack, VStack, Button, Pressable, Input, InputField
} from '@gluestack-ui/themed';
import { useThemeColors } from '../stores/theme';
import { useTranslation } from 'react-i18next';
import { Upload, X } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import { z } from 'zod';

// semester anchor helpers
import { useSemesterStore } from '../stores/semester';
import { weekRangeText } from '../utils/weeks';

const schema = z.object({
    name: z
        .string()
        .trim()
        .min(1, { message: 'subject_required' })
        .max(50, { message: 'subject_too_long' }),
    file: z
        .object({
            name: z.string(),
            mimeType: z.string().optional(),
            size: z.number().optional(),
            uri: z.string().optional(),
        })
        .nullish(),
});

// ---- First-week wizard (one-time) ----
function FirstWeekWizard() {
    const theme = useThemeColors();
    const { t } = useTranslation();
    const {
        firstWeekStartDate,
        setFirstWeekByTodayIsWeek1,
        setFirstWeekByCurrentWeekNumber,
    } = useSemesterStore();

    const [mode, setMode] = useState('ask'); // 'ask' | 'pick'
    const [wk, setWk] = useState('');        // allow empty; no auto "1"

    // derived: is week value valid?
    const isValidWeek = useMemo(() => /^\d+$/.test(wk) && Number(wk) > 0, [wk]);

    if (firstWeekStartDate) return null;

    return (
        <Box
            mt="$3"
            p="$3"
            rounded="$xl"
            style={{
                backgroundColor: theme.backgroundMuted,
                borderWidth: 1,
                borderColor: theme.borderColor,
            }}
        >
            {mode === 'ask' ? (
                <VStack gap="$3">
                    <Text size="sm" bold style={{ color: theme.text }}>
                        {t('is_this_week_week1', { range: weekRangeText(new Date()) })}
                    </Text>

                    {/* Full-width block buttons for clean layout */}
                    <VStack gap="$2" style={{ width: '100%' }}>
                        <Button
                            onPress={setFirstWeekByTodayIsWeek1}
                            style={{ backgroundColor: theme.primary, borderRadius: 12 }}
                        >
                            <Text bold style={{ color: '#fff', textAlign: 'center' }}>
                                {t('yes_this_is_week1')}
                            </Text>
                        </Button>

                        <Button
                            variant="outline"
                            onPress={() => setMode('pick')}
                            style={{ borderColor: theme.borderColor, borderRadius: 12 }}
                        >
                            <Text bold style={{ color: theme.text, textAlign: 'center' }}>
                                {t('no_pick_current_week')}
                            </Text>
                        </Button>
                    </VStack>
                </VStack>
            ) : (
                <VStack gap="$3">
                    <Text size="sm" bold style={{ color: theme.text }}>
                        {t('which_week_number_is_this_week')}
                    </Text>

                    <Input style={{ borderColor: theme.borderColor, borderRadius: 12 }}>
                        <InputField
                            keyboardType="number-pad"
                            value={wk}
                            onChangeText={(txt) => {
                                const clean = (txt || '').replace(/[^0-9]/g, '');
                                setWk(clean); // allow empty; do not coerce to "1"
                            }}
                            placeholder={t('week_number_placeholder')}
                            selectionColor={theme.primary}
                            style={{ color: theme.text }}
                        />
                    </Input>

                    {/* Full-width block buttons; Set disabled until valid */}
                    <VStack gap="$2" style={{ width: '100%' }}>
                        <Button
                            variant="outline"
                            onPress={() => setMode('ask')}
                            style={{ borderColor: theme.borderColor, borderRadius: 12 }}
                        >
                            <Text bold style={{ color: theme.text, textAlign: 'center' }}>
                                {t('back')}
                            </Text>
                        </Button>

                        <Button
                            onPress={() => {
                                if (!isValidWeek) return;
                                setFirstWeekByCurrentWeekNumber(Number(wk)); // does NOT close dialog
                            }}
                            disabled={!isValidWeek}
                            style={{
                                backgroundColor: theme.primary,
                                borderRadius: 12,
                                opacity: isValidWeek ? 1 : 0.6,
                            }}
                        >
                            <Text bold style={{ color: '#fff', textAlign: 'center' }}>
                                {t('set')}
                            </Text>
                        </Button>
                    </VStack>
                </VStack>
            )}
        </Box>
    );
}

export default function AddSubjectDialog({ isOpen, onClose, onSubmit }) {
    const theme = useThemeColors();
    const { t } = useTranslation();

    const [name, setName] = useState('');
    const [file, setFile] = useState(undefined);
    const [errorKey, setErrorKey] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const pickFile = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                multiple: false,
                copyToCacheDirectory: true,
                type: [
                    'application/pdf',
                    'application/msword',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    '*/*',
                ],
            });
            if (result && result.assets && result.assets.length > 0) {
                const f = result.assets[0];
                setFile({ name: f.name, mimeType: f.mimeType, size: f.size, uri: f.uri });
            }
        } catch (e) {
            console.warn('Document picking cancelled/failed', e);
        }
    };

    const clear = () => {
        setName('');
        setFile(undefined);
        setErrorKey(null);
        setSubmitting(false);
    };

    const handleClose = () => {
        clear();
        onClose?.();
    };

    const handleCreate = async () => {
        setSubmitting(true);
        setErrorKey(null);
        const res = schema.safeParse({ name, file });
        if (!res.success) {
            const first = res.error.issues?.[0]?.message || 'subject_required';
            setErrorKey(first);
            setSubmitting(false);
            return;
        }

        const newSubject = {
            id: Date.now(),
            name: name.trim(),
            tasks: [],
            planFile: file ?? null,
        };

        try {
            await onSubmit?.(newSubject);
            handleClose();
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose}>
            <ModalBackdrop />
            <ModalContent
                style={{
                    backgroundColor: theme.background,
                    borderWidth: 1,
                    borderColor: theme.borderColor,
                    borderRadius: 16,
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
                            {t('add_subject_title')}
                        </Text>
                        <Pressable
                            onPress={handleClose}
                            style={{
                                padding: 8,
                                borderRadius: 8,
                                backgroundColor: theme.backgroundMuted,
                            }}
                        >
                            <X size={20} color={theme.textLight} />
                        </Pressable>
                    </HStack>
                </ModalHeader>

                <ModalBody style={{ paddingVertical: 20 }}>
                    <VStack gap="$4">
                        {/* Subject Name */}
                        <VStack gap="$2">
                            <Text size="sm" bold style={{ color: theme.text }}>
                                {t('subject_name')}
                            </Text>
                            <Input style={{ borderColor: theme.borderColor, borderRadius: 12 }}>
                                <InputField
                                    placeholder={t('subject_name_placeholder')}
                                    value={name}
                                    onChangeText={setName}
                                    selectionColor={theme.primary}
                                    style={{ color: theme.text }}
                                    maxLength={50}
                                />
                            </Input>
                            {!!errorKey && (
                                <Text size="xs" style={{ color: '#ef4444' }}>
                                    {t(errorKey)}
                                </Text>
                            )}
                        </VStack>

                        {/* Optional Plan Upload */}
                        <VStack gap="$2">
                            <Text size="sm" bold style={{ color: theme.text }}>
                                {t('attach_plan')} <Text size="xs" style={{ color: theme.textLight }}>({t('optional')})</Text>
                            </Text>

                            {file ? (
                                <HStack
                                    alignItems="center"
                                    justifyContent="space-between"
                                    p="$3"
                                    rounded="$lg"
                                    style={{
                                        backgroundColor: theme.backgroundMuted,
                                        borderWidth: 1,
                                        borderColor: theme.borderColor,
                                    }}
                                >
                                    <HStack alignItems="center" gap="$2">
                                        <Upload size={16} color={theme.primary} />
                                        <Text size="sm" style={{ color: theme.text }}>
                                            {t('file_selected')}: {file.name}
                                        </Text>
                                    </HStack>
                                    <Pressable onPress={() => setFile(undefined)}>
                                        <Text size="sm" bold style={{ color: theme.primary }}>
                                            {t('remove_file')}
                                        </Text>
                                    </Pressable>
                                </HStack>
                            ) : (
                                <Pressable
                                    onPress={pickFile}
                                    style={{
                                        padding: 12,
                                        borderWidth: 1,
                                        borderColor: theme.borderColor,
                                        borderRadius: 12,
                                        backgroundColor: theme.backgroundMuted,
                                        alignItems: 'center',
                                    }}
                                >
                                    <HStack alignItems="center" gap="$2">
                                        <Upload size={18} color={theme.textLight} />
                                        <Text size="sm" style={{ color: theme.textLight }}>
                                            {t('tap_to_attach')}
                                        </Text>
                                    </HStack>
                                </Pressable>
                            )}
                        </VStack>

                        {/* One-time semester anchor wizard */}
                        <FirstWeekWizard />
                    </VStack>
                </ModalBody>

                <ModalFooter
                    style={{
                        borderTopWidth: 1,
                        borderTopColor: theme.borderColor,
                        paddingTop: 16,
                    }}
                >
                    {/* Make footer buttons responsive & clean */}
                    <HStack gap="$3" flex={1} style={{ flexWrap: 'wrap' }}>
                        <Button
                            variant="outline"
                            flex={1}
                            onPress={handleClose}
                            style={{ borderColor: theme.borderColor, borderRadius: 12, minWidth: 0 }}
                        >
                            <Text style={{ color: theme.text, textAlign: 'center' }}>{t('cancel')}</Text>
                        </Button>
                        <Button
                            flex={1}
                            onPress={handleCreate}
                            disabled={submitting}
                            style={{
                                backgroundColor: theme.primary,
                                borderRadius: 12,
                                opacity: submitting ? 0.6 : 1,
                                minWidth: 0
                            }}
                        >
                            <Text style={{ color: '#ffffff' }} bold>
                                {t('Add')}
                            </Text>
                        </Button>
                    </HStack>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}
