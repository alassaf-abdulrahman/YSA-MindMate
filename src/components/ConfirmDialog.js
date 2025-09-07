import React from 'react';
import { Box, Text, HStack, Button, Modal, ModalBackdrop, ModalContent, ModalHeader, ModalBody, ModalFooter, Pressable } from '@gluestack-ui/themed';
import { useThemeColors } from '../stores/theme';
import { X } from 'lucide-react-native';

export default function ConfirmDialog({
    isOpen,
    title,
    message,
    confirmLabel,
    onConfirm,
    onCancel,
}) {
    const theme = useThemeColors();
    return (
        <Modal isOpen={isOpen} onClose={onCancel}>
            <ModalBackdrop />
            <ModalContent style={{ backgroundColor: theme.background, borderWidth: 1, borderColor: theme.borderColor, borderRadius: 16 }}>
                <ModalHeader style={{ borderBottomWidth: 1, borderBottomColor: theme.borderColor, paddingBottom: 12 }}>
                    <HStack alignItems="center" justifyContent="space-between" flex={1}>
                        <Text size="lg" bold style={{ color: theme.text }}>{title}</Text>
                        <Pressable onPress={onCancel} style={{ padding: 8, borderRadius: 8, backgroundColor: theme.backgroundMuted }}>
                            <X size={18} color={theme.textLight} />
                        </Pressable>
                    </HStack>
                </ModalHeader>
                <ModalBody style={{ paddingVertical: 16 }}>
                    <Text size="md" style={{ color: theme.text }}>{message}</Text>
                </ModalBody>
                <ModalFooter style={{ borderTopWidth: 1, borderTopColor: theme.borderColor, paddingTop: 12 }}>
                    <HStack gap="$3" flex={1}>
                        <Button variant="outline" onPress={onCancel} style={{ flex: 1, borderRadius: 12, borderColor: theme.borderColor }}>
                            <Text style={{ color: theme.text }}>{/* i18n outside: pass 'cancel' if needed */}Cancel</Text>
                        </Button>
                        <Button onPress={onConfirm} style={{ flex: 1, backgroundColor: '#ef4444', borderRadius: 12 }}>
                            <Text style={{ color: '#ffffff' }} bold>{confirmLabel}</Text>
                        </Button>
                    </HStack>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}
