import React from 'react';
import { Box, HStack, VStack, Pressable, Text } from '@gluestack-ui/themed';
import { Clock, MessageCircle, Flag, Edit3 } from 'lucide-react-native';
import { useThemeColors } from '../../stores/theme';
import { useUserStore } from '../../stores/user';
import AvatarBubble from '../../components/AvatarBubble';

const timeAgo = (ts) => {
    const now = Date.now();
    const diffMin = Math.floor((now - new Date(ts).getTime()) / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin} min${diffMin > 1 ? 's' : ''} ago`;
    const hours = Math.floor(diffMin / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
};

export default function PostCard({ post, onOpenComments, onReport }) {
    const theme = useThemeColors();
    const myAvatarKey = useUserStore(s => s.avatarKey);
    const avatarKey = post.isMyPost ? myAvatarKey : null; // others: fallback bubble shows generic

    return (
        <Box p="$4" rounded="$2xl" mb="$4" style={{ backgroundColor: theme.background, borderWidth: 1, borderColor: theme.borderColor }}>
            <VStack gap="$3">
                <HStack alignItems="center" justifyContent="space-between">
                    <HStack alignItems="center" gap="$3" flex={1}>
                        <AvatarBubble avatarKey={avatarKey} size={28} />
                        <VStack>
                            <Text size="sm" bold style={{ color: theme.text }}>{post.author}</Text>
                            <HStack alignItems="center" gap="$1">
                                <Clock size={12} color={theme.textLight} />
                                <Text size="xs" style={{ color: theme.textLight }}>{timeAgo(post.timestamp)}</Text>
                            </HStack>
                        </VStack>
                    </HStack>
                    {/* {post.isMyPost && (
                        <Box p="$1" rounded="$full" style={{ backgroundColor: theme.primary, opacity: 0.1 }}>
                            <Edit3 size={12} color={theme.primary} />
                        </Box>
                    )} */}
                </HStack>

                <VStack gap="$2">
                    <Text size="lg" bold style={{ color: theme.text }}>{post.title}</Text>
                    <Text size="sm" style={{ color: theme.textLight }} numberOfLines={3}>{post.content}</Text>
                </VStack>

                <HStack alignItems="center" gap="$2">
                    <Pressable
                        onPress={onOpenComments}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 8, backgroundColor: theme.backgroundMuted }}
                    >
                        <MessageCircle size={16} color={theme.textLight} />
                        <Text size="sm" style={{ color: theme.textLight }}>
                            comments
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={onReport}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 8, backgroundColor: theme.backgroundMuted }}
                    >
                        <Flag size={16} color={theme.textLight} />
                        <Text size="sm" style={{ color: theme.textLight }}>Report</Text>
                    </Pressable>
                </HStack>
            </VStack>
        </Box>
    );
}
