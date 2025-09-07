import React from 'react';
import { Box, Image } from '@gluestack-ui/themed';
import { User } from 'lucide-react-native';
import { useThemeColors } from '../stores/theme';
import { avatarSourceByKey } from '../stores/user';

export default function AvatarBubble({ avatarKey, size = 28 }) {
    const theme = useThemeColors();
    const src = avatarKey ? avatarSourceByKey(avatarKey) : null;

    if (src) {
        return (
            <Box
                w={size}
                h={size}
                rounded="$full"
                overflow="hidden"
                style={{ borderWidth: 1, borderColor: theme.borderColor, backgroundColor: theme.backgroundMuted }}
            >
                <Image source={src} alt="avatar" style={{ width: '100%', height: '100%' }} />
            </Box>
        );
    }
    return (
        <Box
            w={size}
            h={size}
            rounded="$full"
            alignItems="center"
            justifyContent="center"
            style={{ backgroundColor: theme.backgroundMuted, borderWidth: 1, borderColor: theme.borderColor }}
        >
            <User size={Math.max(14, size * 0.6)} color={theme.textLight} />
        </Box>
    );
}
