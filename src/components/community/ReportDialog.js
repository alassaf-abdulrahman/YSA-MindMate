import React from 'react';
import {
    Modal, ModalBackdrop, ModalContent, ModalHeader, ModalBody, ModalFooter,
    HStack, Text, Pressable, Box, Select, SelectTrigger, SelectInput, SelectPortal,
    SelectBackdrop, SelectContent, SelectDragIndicator, SelectDragIndicatorWrapper, SelectItem, Button
} from '@gluestack-ui/themed';
import { X } from 'lucide-react-native';
import { useThemeColors } from '../../stores/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ReportDialog({ isOpen, onClose, onSubmit, value, onChange, labels }) {
    const theme = useThemeColors();
    const insets = useSafeAreaInsets();

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <ModalBackdrop />
            <ModalContent style={{ backgroundColor: theme.background, borderWidth: 1, borderColor: theme.borderColor, borderRadius: 16 }}>
                <ModalHeader style={{ borderBottomWidth: 1, borderBottomColor: theme.borderColor, paddingBottom: 16 }}>
                    <HStack alignItems="center" justifyContent="space-between" flex={1}>
                        <Text size="lg" bold style={{ color: theme.text }}>{labels.title}</Text>
                        <Pressable onPress={onClose} style={{ padding: 8, borderRadius: 8, backgroundColor: theme.backgroundMuted }}>
                            <X size={18} color={theme.textLight} />
                        </Pressable>
                    </HStack>
                </ModalHeader>

                <ModalBody style={{ paddingVertical: 16 }}>
                    <Text size="md" style={{ color: theme.text }}>{labels.message}</Text>

                    <Box mt="$4">
                        <Text size="sm" bold style={{ color: theme.text }}>{labels.reason}</Text>
                        <Select selectedValue={value} onValueChange={onChange}>
                            <SelectTrigger style={{ borderColor: theme.borderColor, borderRadius: 12 }}>
                                <SelectInput placeholder={labels.placeholder} style={{ color: theme.text }} />
                            </SelectTrigger>

                            <SelectPortal>
                                <SelectBackdrop />
                                <SelectContent
                                    style={{
                                        backgroundColor: theme.background,
                                        borderColor: theme.borderColor,
                                        paddingBottom: insets.bottom + 16,  // keep clear of footer
                                    }}
                                >
                                    <SelectDragIndicatorWrapper>
                                        <SelectDragIndicator />
                                    </SelectDragIndicatorWrapper>

                                    <SelectItem label={labels.inappropriate} value="inappropriate" />
                                    <SelectItem label={labels.spam} value="spam" />
                                    <SelectItem label={labels.harassment} value="harassment" />
                                    <SelectItem label={labels.falseInfo} value="false_info" />
                                    <SelectItem label={labels.other} value="other" />
                                </SelectContent>
                            </SelectPortal>
                        </Select>
                    </Box>
                </ModalBody>

                <ModalFooter style={{ borderTopWidth: 1, borderTopColor: theme.borderColor, paddingTop: 16 }}>
                    <HStack gap="$3" flex={1}>
                        <Button
                            variant="outline"
                            onPress={onClose}
                            style={{ flex: 1, borderRadius: 12, borderColor: theme.borderColor }}
                        >
                            <Text style={{ color: theme.text }}>{labels.cancel}</Text>
                        </Button>
                        <Button
                            onPress={onSubmit}
                            disabled={!value?.trim()}
                            style={{ flex: 1, borderRadius: 12, backgroundColor: theme.primary, opacity: !value?.trim() ? 0.5 : 1 }}
                        >
                            <Text style={{ color: '#fff' }} bold numberOfLines={1}>{labels.submit}</Text>
                        </Button>
                    </HStack>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}
