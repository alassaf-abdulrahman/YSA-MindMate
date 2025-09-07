import React from 'react';
import { ScrollView, View } from 'react-native';
import { Box, Text } from '@gluestack-ui/themed';
import { Users } from 'lucide-react-native';
import { useThemeColors } from '../../stores/theme';
import PostCard from './PostCard';

export default function PostList({ posts, emptyTitle, emptyText, onOpenComments, onReport }) {
    const theme = useThemeColors();

    return (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
            {posts.length ? posts.map((p) => (
                <PostCard
                    key={p.id}
                    post={p}
                    onOpenComments={() => onOpenComments(p)}
                    onReport={() => onReport(p)}
                />
            )) : (
                <Box p="$8" alignItems="center" style={{ backgroundColor: theme.backgroundMuted, borderRadius: 16 }}>
                    <Users size={48} color={theme.textLight} />
                    <Text size="lg" bold style={{ color: theme.text }} mt="$3">{emptyTitle}</Text>
                    <Text size="sm" style={{ color: theme.textLight }} textAlign="center" mt="$2">{emptyText}</Text>
                </Box>
            )}
        </ScrollView>
    );
}
