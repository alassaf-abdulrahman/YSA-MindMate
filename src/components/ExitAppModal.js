import React from 'react';
import {
    Modal, ModalBackdrop, ModalContent, ModalHeader, ModalBody, ModalFooter,
    Box, HStack, Text, Button
} from '@gluestack-ui/themed';
import { BackHandler } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../stores/theme';
import { useUIStore } from '../stores/ui';

export default function ExitAppModal() {
    const themeColors = useThemeColors();
    const { t } = useTranslation();
    const { showExitModal, closeExitModal } = useUIStore();

    const handleExit = () => {
        closeExitModal();
        BackHandler.exitApp();
    };

    return (
        <Modal isOpen={showExitModal} onClose={closeExitModal}>
            <ModalBackdrop />
            <ModalContent
                style={{
                    backgroundColor: themeColors.background,
                    borderWidth: 1,
                    borderColor: themeColors.borderColor,
                    borderRadius: 16,
                }}
            >
                <ModalHeader
                    style={{
                        borderBottomWidth: 1,
                        borderBottomColor: themeColors.borderColor,
                        paddingBottom: 12,
                    }}
                >
                    <Text size="lg" bold style={{ color: themeColors.text }}>
                        {t('exit_app_title')}
                    </Text>
                </ModalHeader>

                <ModalBody style={{ paddingVertical: 16 }}>
                    <Text size="md" style={{ color: themeColors.text }}>
                        {t('exit_app_message')}
                    </Text>
                </ModalBody>

                <ModalFooter
                    style={{
                        borderTopWidth: 1,
                        borderTopColor: themeColors.borderColor,
                        paddingTop: 12,
                    }}
                >
                    <HStack gap="$3" flex={1}>
                        <Button
                            variant="outline"
                            flex={1}
                            onPress={closeExitModal}
                            style={{ borderColor: themeColors.borderColor, borderRadius: 12 }}
                        >
                            <Text style={{ color: themeColors.text }}>
                                {t('exit_no')}
                            </Text>
                        </Button>
                        <Button
                            flex={1}
                            onPress={handleExit}
                            style={{ backgroundColor: themeColors.primary, borderRadius: 12 }}
                        >
                            <Text style={{ color: '#ffffff' }} bold>
                                {t('exit_yes')}
                            </Text>
                        </Button>
                    </HStack>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}
