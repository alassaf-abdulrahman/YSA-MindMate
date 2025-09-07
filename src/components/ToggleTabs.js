import React from 'react';
import { HStack, Box, Pressable, Text } from '@gluestack-ui/themed';
import { useThemeColors } from '../stores/theme';

// Utility to compute corner radii
function pillRadii(side, isActive) {
    const radius = 12;
    if (side === 'left') {
        return {
            borderTopLeftRadius: radius,
            borderBottomLeftRadius: radius,
            borderTopRightRadius: isActive ? 0 : radius,
            borderBottomRightRadius: isActive ? 0 : radius,
        };
    }
    if (side === 'right') {
        return {
            borderTopRightRadius: radius,
            borderBottomRightRadius: radius,
            borderTopLeftRadius: isActive ? 0 : radius,
            borderBottomLeftRadius: isActive ? 0 : radius,
        };
    }
    return {};
}

export default function ToggleTabs({
    leftLabel,
    rightLabel,
    active = 'left', // 'left' | 'right'
    onLeft,
    onRight,
}) {
    const theme = useThemeColors();
    const isLeft = active === 'left';
    const isRight = active === 'right';

    return (
        <HStack
            p="$1"
            rounded="$xl"
            style={{
                backgroundColor: theme.backgroundMuted,
                borderWidth: 1,
                borderColor: theme.borderColor,
                overflow: 'hidden',
            }}
        >
            {/* LEFT tab */}
            <Pressable
                flex={1}
                onPress={onLeft}
                style={{ overflow: 'hidden', ...pillRadii('left', isLeft) }}
                android_ripple={{ color: 'transparent' }}
            >
                <Box
                    p="$3"
                    alignItems="center"
                    style={{
                        backgroundColor: isLeft ? theme.primary : 'transparent',
                        ...pillRadii('left', isLeft),
                    }}
                >
                    <Text size="sm" bold style={{ color: isLeft ? '#ffffff' : theme.text }}>
                        {leftLabel}
                    </Text>
                </Box>
            </Pressable>

            {/* RIGHT tab */}
            <Pressable
                flex={1}
                onPress={onRight}
                style={{ overflow: 'hidden', ...pillRadii('right', isRight) }}
                android_ripple={{ color: 'transparent' }}
            >
                <Box
                    p="$3"
                    alignItems="center"
                    style={{
                        backgroundColor: isRight ? theme.primary : 'transparent',
                        ...pillRadii('right', isRight),
                    }}
                >
                    <Text size="sm" bold style={{ color: isRight ? '#ffffff' : theme.text }}>
                        {rightLabel}
                    </Text>
                </Box>
            </Pressable>
        </HStack>
    );
}
