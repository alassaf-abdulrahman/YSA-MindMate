// src/screens/PostDetailsScreen.js
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Box, Text, HStack, VStack, Pressable, Input, InputField, Button } from '@gluestack-ui/themed';
import { ChevronRight, Clock, User, Send } from 'lucide-react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemeColors } from '../stores/theme';
import { useNavStore } from '../stores/nav';
import { useCommunityStore } from '../stores/community';
import { formatTimeAgo } from '../utils/timeago';

import AvatarBubble from '../components/AvatarBubble';
import { useUserStore } from '../stores/user';

export default function PostDetailsScreen({ post: passedPost, initialComments }) {
    const theme = useThemeColors();
    const insets = useSafeAreaInsets();
    const { t } = useTranslation();
    const { smartBack, params } = useNavStore();

    // Figure out which post we’re showing
    const navPostId = params?.postId;
    const propPostId = passedPost?.id;
    const postId = navPostId ?? propPostId;

    // Select from store to avoid function-identity issues
    const postFromStore = useCommunityStore(s => (postId ? s.posts.find(p => p.id === postId) : null));
    const commentsFromStore = useCommunityStore(s => (postId ? (s.commentsByPost[postId] || []) : []));
    const addComment = useCommunityStore(s => s.addComment);

    // Final post object
    const post = useMemo(() => postFromStore || passedPost, [postFromStore, passedPost]);

    // Prefer store comments; fallback to supplied initial data
    const comments = commentsFromStore.length ? commentsFromStore : (initialComments || params?.comments || []);

    const myAvatarKey = useUserStore(s => s.avatarKey);

    // UI state
    const [newComment, setNewComment] = useState('');
    const scrollRef = useRef(null);

    // Entrance animation
    const op = useSharedValue(0);
    const tx = useSharedValue(24);
    useEffect(() => {
        op.value = withTiming(1, { duration: 280 });
        tx.value = withSpring(0, { damping: 20, stiffness: 120 });
    }, []);
    const screenStyle = useAnimatedStyle(() => ({ opacity: op.value, transform: [{ translateX: tx.value }] }));

    const submit = () => {
        const text = newComment.trim();
        if (!text || !post?.id) return;
        addComment(post.id, { id: Date.now(), author: 'You', content: text, timestamp: new Date() });
        setNewComment('');
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
        >
            <Animated.View style={[{ flex: 1, backgroundColor: theme.background }, screenStyle]}>
                {/* Header */}
                <Box
                    p="$4"
                    pt="$6"
                    style={{ backgroundColor: theme.background, borderBottomWidth: 1, borderBottomColor: theme.borderColor }}
                >
                    <HStack alignItems="center" justifyContent="space-between">
                        <Pressable
                            onPress={smartBack}
                            hitSlop={10}
                            style={{ padding: 8, borderRadius: 10, backgroundColor: theme.backgroundMuted }}
                        >
                            <ChevronRight size={20} color={theme.primary} style={{ transform: [{ rotate: '180deg' }] }} />
                        </Pressable>
                        <Text
                            numberOfLines={1}
                            size="xl"
                            bold
                            style={{ color: theme.text, flex: 1, textAlign: 'center', marginHorizontal: 12 }}
                        >
                            {post?.title || t('comments')}
                        </Text>
                        <Box width={36} />
                    </HStack>
                </Box>

                {/* Body */}
                <ScrollView
                    ref={scrollRef}
                    style={{ flex: 1 }}
                    contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16, paddingBottom: 140 }}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
                >
                    {/* Post card */}
                    <Box
                        p="$4"
                        rounded="$2xl"
                        style={{ backgroundColor: theme.background, borderWidth: 1, borderColor: theme.borderColor }}
                        mb="$4"
                    >
                        <VStack gap="$3">
                            <HStack alignItems="center" gap="$3">
                                <Box
                                    p="$2"
                                    rounded="$full"
                                    style={{ backgroundColor: post?.isMyPost ? theme.primary : theme.backgroundMuted }}
                                >
                                    <AvatarBubble avatarKey={post?.isMyPost ? myAvatarKey : null} size={28} />
                                </Box>
                                <VStack>
                                    <Text size="sm" bold style={{ color: theme.text }}>{post?.author}</Text>
                                    <HStack alignItems="center" gap="$1">
                                        <Clock size={12} color={theme.textLight} />
                                        <Text size="xs" style={{ color: theme.textLight }}>
                                            {post?.timestamp ? formatTimeAgo(post.timestamp, t) : ''}
                                        </Text>
                                    </HStack>
                                </VStack>
                            </HStack>

                            <Text size="lg" bold style={{ color: theme.text }}>{post?.title}</Text>
                            <Text size="sm" style={{ color: theme.text }}>{post?.content}</Text>
                        </VStack>
                    </Box>

                    {/* Comments */}
                    <VStack gap="$3">
                        <Text size="md" bold style={{ color: theme.text }}>{t('comments')}</Text>

                        {(!comments || comments.length === 0) ? (
                            <Box
                                alignItems="center"
                                p="$4"
                                rounded="$xl"
                                style={{ backgroundColor: theme.backgroundMuted, borderWidth: 1, borderColor: theme.borderColor }}
                            >
                                <Text size="sm" style={{ color: theme.textLight }}>{t('no_comments_yet')}</Text>
                            </Box>
                        ) : (
                            comments.map((c) => (
                                <Box
                                    key={c.id}
                                    p="$3"
                                    rounded="$xl"
                                    style={{ backgroundColor: theme.backgroundMuted, borderWidth: 1, borderColor: theme.borderColor }}
                                >
                                    <VStack gap="$2">
                                        {/* Top row: avatar + author on left, time on right */}
                                        <HStack alignItems="center" justifyContent="space-between">
                                            <HStack alignItems="center" gap="$2">
                                                <AvatarBubble avatarKey={c.author === 'You' ? myAvatarKey : null} size={22} />
                                                <Text size="sm" bold style={{ color: theme.text }}>{c.author}</Text>
                                            </HStack>

                                            <Text size="xs" style={{ color: theme.textLight }}>
                                                {formatTimeAgo(c.timestamp, t)}
                                            </Text>
                                        </HStack>

                                        <Text size="sm" style={{ color: theme.text }}>{c.content}</Text>
                                    </VStack>
                                </Box>
                            ))
                        )}
                    </VStack>
                </ScrollView>

                {/* Composer */}
                <Box
                    style={{
                        borderTopWidth: 1,
                        borderTopColor: theme.borderColor,
                        paddingTop: 12,
                        paddingHorizontal: 16,
                        paddingBottom: 16 + insets.bottom,
                        backgroundColor: theme.background,
                    }}
                >
                    <HStack gap="$3" alignItems="flex-end">
                        <Input flex={1} style={{ borderColor: theme.borderColor, borderRadius: 12 }}>
                            <InputField
                                placeholder={t('add_comment_placeholder')}
                                value={newComment}
                                onChangeText={setNewComment}
                                style={{ color: theme.text }}
                                onFocus={() => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50)}
                            />
                        </Input>
                        <Button
                            onPress={submit}
                            disabled={!newComment.trim()}
                            style={{ backgroundColor: theme.primary, borderRadius: 12, paddingHorizontal: 16, opacity: !newComment.trim() ? 0.5 : 1 }}
                        >
                            <Send size={16} color="#fff" />
                        </Button>
                    </HStack>
                </Box>
            </Animated.View>
        </KeyboardAvoidingView>
    );
}
