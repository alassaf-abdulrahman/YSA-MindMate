import React from 'react';
import { Box, Text, HStack, VStack, Pressable } from '@gluestack-ui/themed';
import { Home, Calendar, Users, ListChecks } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../stores/theme';

export default function FooterNav({
    activeTab,           // 'home' | 'tasks' | 'calendar' | 'community'
    onHome,
    onTasks,
    onCalendar,
    onCommunity,
}) {
    const { t } = useTranslation();
    const themeColors = useThemeColors();

    const Item = ({ tab, label, Icon, onPress }) => {
        const isActive = activeTab === tab;
        return (
            <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
                <VStack alignItems="center" gap="$1">
                    <Box
                        p="$2"
                        rounded="$full"
                        style={{
                            backgroundColor: isActive ? themeColors.primary : 'transparent',
                        }}
                    >
                        <Icon size={24} color={isActive ? '#ffffff' : themeColors.textLight} />
                    </Box>
                    <Text size="xs" style={{ color: isActive ? themeColors.primary : themeColors.textLight }}>
                        {label}
                    </Text>
                </VStack>
            </Pressable>
        );
    };

    return (
        <Box
            p="$4"
            style={{
                backgroundColor: themeColors.backgroundMuted,
                borderTopWidth: 1,
                borderTopColor: themeColors.borderColor,
                shadowColor: themeColors.text,
                shadowOffset: { width: 0, height: -2 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
                elevation: 4,
            }}
        >
            <HStack justifyContent="space-around" alignItems="center">
                <Item tab="home" label={t('home')} Icon={Home} onPress={onHome} />
                <Item tab="tasks" label={t('tasks') || 'Tasks'} Icon={ListChecks} onPress={onTasks} />
                <Item tab="calendar" label={t('calendar')} Icon={Calendar} onPress={onCalendar} />
                <Item tab="community" label={t('community')} Icon={Users} onPress={onCommunity} />
            </HStack>
        </Box>
    );
}