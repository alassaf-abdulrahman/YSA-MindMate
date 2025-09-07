// src/components/EditDueDateDialog.js
import React, { useEffect, useState, useMemo } from 'react';
import {
    Modal, ModalBackdrop, ModalContent, ModalHeader, ModalBody, ModalFooter,
    Button, Text, HStack, VStack, Box, Pressable
} from '@gluestack-ui/themed';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';
import { useThemeColors } from '../stores/theme';
import { useTranslation } from 'react-i18next';
import { X, Check, Calendar as CalendarIcon } from 'lucide-react-native';

function toISO(dateLike) {
    if (!dateLike) return '';
    const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

export default function EditDueDateDialog({ isOpen, onClose, initialDate, onSave }) {
    const theme = useThemeColors();
    const { t } = useTranslation();

    // do NOT auto-open picker; start collapsed
    const [showPicker, setShowPicker] = useState(false);

    // user-selected value; allow empty until user picks
    const [value, setValue] = useState(null);

    // the value the picker should show if nothing picked yet
    const pickerValue = useMemo(
        () => (value ? value : initialDate ? new Date(initialDate) : new Date()),
        [value, initialDate]
    );

    // simple error flag if user tries to save without choosing
    const [errorKey, setErrorKey] = useState(null);

    useEffect(() => {
        if (isOpen) {
            setShowPicker(false);
            setValue(null);       // force the user to pick explicitly
            setErrorKey(null);
        }
    }, [isOpen, initialDate]);

    const handleOpenPicker = () => {
        setShowPicker(true);
        setErrorKey(null);
    };

    const handlePickerChange = (event, date) => {
        if (Platform.OS === 'android') {
            // Android shows a native dialog
            if (event?.type === 'dismissed') {
                setShowPicker(false);
                return;
            }
            if (event?.type === 'set') {
                if (date) setValue(date);
                setShowPicker(false);
            }
        } else {
            // iOS inline spinner
            if (date) setValue(date);
        }
    };

    const handleIosDone = () => setShowPicker(false);

    const handleSave = () => {
        if (!value) {
            setErrorKey('date_required');
            return;
        }
        onSave?.(toISO(value));
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <ModalBackdrop />
            <ModalContent
                style={{
                    backgroundColor: theme.background,
                    borderWidth: 1,
                    borderColor: theme.borderColor,
                    borderRadius: 16
                }}
            >
                <ModalHeader
                    style={{
                        borderBottomWidth: 1,
                        borderBottomColor: theme.borderColor,
                        paddingBottom: 16
                    }}
                >
                    <HStack alignItems="center" justifyContent="space-between" flex={1}>
                        <HStack alignItems="center" gap="$2">
                            <CalendarIcon size={18} color={theme.primary} />
                            <Text bold style={{ color: theme.text }}>{t('edit_due_date')}</Text>
                        </HStack>
                        <Pressable
                            onPress={onClose}
                            style={{ padding: 8, borderRadius: 8, backgroundColor: theme.backgroundMuted }}
                        >
                            <X size={20} color={theme.textLight} />
                        </Pressable>
                    </HStack>
                </ModalHeader>

                <ModalBody style={{ paddingVertical: 20 }}>
                    <VStack gap="$3">
                        {/* Prompt */}
                        <Text size="sm" style={{ color: theme.text }}>
                            {t('new_due_date')}
                        </Text>

                        {/* “Input-like” date field */}
                        <Pressable
                            onPress={handleOpenPicker}
                            accessibilityRole="button"
                            style={{
                                padding: 12,
                                borderWidth: 1,
                                borderColor: theme.borderColor,
                                borderRadius: 12,
                                backgroundColor: theme.backgroundMuted
                            }}
                        >
                            <HStack alignItems="center" justifyContent="space-between">
                                <HStack alignItems="center" gap="$2">
                                    <CalendarIcon size={16} color={theme.textLight} />
                                    <Text size="sm" style={{ color: value ? theme.text : theme.textLight }}>
                                        {value ? toISO(value) : (t('date_placeholder'))}
                                    </Text>
                                </HStack>
                                <Text size="sm" style={{ color: theme.primary }}>
                                    {t('select_date')}
                                </Text>
                            </HStack>
                        </Pressable>

                        {/* Validation message */}
                        {!!errorKey && (
                            <Text size="xs" style={{ color: '#ef4444' }}>
                                {t(errorKey)}
                            </Text>
                        )}

                        {/* Date picker (collapsed until user taps field) */}
                        {showPicker && (
                            <>
                                <DateTimePicker
                                    value={pickerValue}
                                    mode="date"
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    onChange={handlePickerChange}
                                />
                                {Platform.OS === 'ios' && (
                                    <HStack justifyContent="flex-end" gap="$3" mt="$2">
                                        <Button variant="outline" onPress={handleIosDone} style={{ borderColor: theme.borderColor }}>
                                            <Text style={{ color: theme.text }}>{t('done')}</Text>
                                        </Button>
                                    </HStack>
                                )}
                            </>
                        )}
                    </VStack>
                </ModalBody>

                <ModalFooter
                    style={{
                        borderTopWidth: 1,
                        borderTopColor: theme.borderColor,
                        paddingTop: 16
                    }}
                >
                    <HStack gap="$3" flex={1}>
                        <Button
                            variant="outline"
                            onPress={onClose}
                            flex={1}
                            style={{ borderColor: theme.borderColor, borderRadius: 12 }}
                        >
                            <Text style={{ color: theme.text }}>{t('cancel')}</Text>
                        </Button>
                        <Button
                            onPress={handleSave}
                            flex={1}
                            style={{ backgroundColor: theme.primary, borderRadius: 12, opacity: value ? 1 : 0.9 }}
                        >
                            <HStack alignItems="center" justifyContent="center" gap="$2">
                                <Check size={16} color="#fff" />
                                <Text bold style={{ color: '#fff' }}>{t('save')}</Text>
                            </HStack>
                        </Button>
                    </HStack>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}
