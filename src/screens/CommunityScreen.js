import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView as RNScrollView } from 'react-native';
import { Box, Text, HStack, Button, Pressable } from '@gluestack-ui/themed';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { Plus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../stores/theme';
import { useNavStore } from '../stores/nav';
import { useCommunityStore } from '../stores/community';

import ToggleTabs from '../components/ToggleTabs';
import PostList from '../components/community/PostList';
import ReportDialog from '../components/community/ReportDialog';

import communityMock from '../mock/mockCommunity.json';

export default function CommunityScreen() {
    const theme = useThemeColors();
    const { go } = useNavStore();
    const { t } = useTranslation();

    // stable slices
    const activeTab = useCommunityStore(s => s.activeTab);
    const setActiveTab = useCommunityStore(s => s.setActiveTab);
    const posts = useCommunityStore(s => s.posts);
    const postsLen = useCommunityStore(s => s.posts.length);
    const setPosts = useCommunityStore(s => s.setPosts);
    const setCommentsMap = useCommunityStore(s => s.setCommentsMap);
    const getComments = useCommunityStore(s => s.getComments);
    const reportPost = useCommunityStore(s => s.reportPost);

    // ✅ categories
    const categories = useCommunityStore(s => s.categories);
    const categoryFilter = useCommunityStore(s => s.categoryFilter);
    const setCategoryFilter = useCommunityStore(s => s.setCategoryFilter);

    // visible list (tab + category)
    const visiblePosts = useMemo(() => {
        const onlyMine = activeTab === 'myPosts';
        return posts
            .filter(p => (onlyMine ? p.isMyPost : !p.isMyPost))
            .filter(p => (categoryFilter === 'all' ? true : p.category === categoryFilter));
    }, [posts, activeTab, categoryFilter]);

    // entrance anim
    const op = useSharedValue(0);
    const tx = useSharedValue(24);
    useEffect(() => {
        op.value = withTiming(1, { duration: 300 });
        tx.value = withSpring(0, { damping: 20, stiffness: 120 });
    }, []);
    const screenStyle = useAnimatedStyle(() => ({ opacity: op.value, transform: [{ translateX: tx.value }] }));

    // hydrate from mock once
    useEffect(() => {
        if (!postsLen && communityMock?.posts?.length) {
            setPosts(communityMock.posts);
            const map = communityMock.commentsByPost ?? communityMock.commentsByPostId;
            if (map && typeof setCommentsMap === 'function') setCommentsMap(map);
        }
    }, [postsLen, setPosts, setCommentsMap]);

    // report dialog
    const [reportOpen, setReportOpen] = useState(false);
    const [reportFor, setReportFor] = useState(null);
    const [reason, setReason] = useState('');

    const openComments = (post) => {
        const comments = getComments ? getComments(post.id) : [];
        go('postDetails', { post, comments }, 'community');
    };

    // tiny chip
    const Chip = ({ selected, label, onPress }) => (
        <Pressable onPress={onPress}>
            <Box
                px="$3" py="$2" mr="$2" mb="$2" rounded="$full"
                style={{
                    backgroundColor: selected ? theme.primary : theme.backgroundMuted,
                    borderWidth: 1,
                    borderColor: selected ? theme.primary : theme.borderColor,
                }}
            >
                <Text size="xs" bold style={{ color: selected ? '#fff' : theme.text }}>{label}</Text>
            </Box>
        </Pressable>
    );

    const labelFor = (key) => {
        const k = `categories.${key}`;
        const tr = t(k);
        return tr === k ? key.replace(/-/g, ' ').replace(/\b\w/g, m => m.toUpperCase()) : tr;
    };

    return (
        <Animated.View style={[{ flex: 1, backgroundColor: theme.background }, screenStyle]}>
            {/* Header */}
            <Box
                p="$4"
                pt="$6"
                style={{ backgroundColor: theme.background, borderBottomWidth: 1, borderBottomColor: theme.borderColor }}
            >
                <HStack alignItems="center" justifyContent="space-between" mb="$4">
                    <Text size="xl" bold style={{ color: theme.text }}>{t('community')}</Text>
                    <Button style={{ backgroundColor: theme.primary, borderRadius: 12 }} onPress={() => go('newPost')}>
                        <HStack alignItems="center" gap="$2">
                            <Plus size={16} color="#fff" />
                            <Text style={{ color: '#fff' }} bold>{t('new_post')}</Text>
                        </HStack>
                    </Button>
                </HStack>

                <ToggleTabs
                    leftLabel={t('my_posts')}
                    rightLabel={t('others')}
                    active={activeTab === 'myPosts' ? 'left' : 'right'}
                    onLeft={() => setActiveTab('myPosts')}
                    onRight={() => setActiveTab('others')}
                />

                {/* Category filter */}
                <RNScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ marginTop: 12 }}
                    contentContainerStyle={{ paddingRight: 4 }}
                >
                    <Chip
                        selected={categoryFilter === 'all'}
                        label={t('all')}
                        onPress={() => setCategoryFilter('all')}
                    />
                    {categories.map((c) => (
                        <Chip
                            key={c}
                            selected={categoryFilter === c}
                            label={labelFor(c)}
                            onPress={() => setCategoryFilter(c)}
                        />
                    ))}
                </RNScrollView>
            </Box>

            {/* Body */}
            <PostList
                posts={visiblePosts}
                emptyTitle={activeTab === 'myPosts' ? t('no_my_posts') : t('no_community_posts')}
                emptyText={activeTab === 'myPosts' ? t('no_my_posts_message') : t('no_community_posts_message')}
                onOpenComments={openComments}
                onReport={(post) => { setReportFor(post); setReportOpen(true); }}
            />

            {/* Report */}
            <ReportDialog
                isOpen={reportOpen}
                onClose={() => { setReportOpen(false); setReason(''); setReportFor(null); }}
                onSubmit={() => {
                    if (reportFor && reason.trim()) reportPost(reportFor.id, reason.trim());
                    setReportOpen(false); setReason(''); setReportFor(null);
                }}
                value={reason}
                onChange={setReason}
                labels={{
                    title: t('report_post'),
                    message: t('report_reason_message'),
                    reason: t('report_reason'),
                    placeholder: t('select_report_reason'),
                    inappropriate: t('inappropriate_content'),
                    spam: t('spam'),
                    harassment: t('harassment'),
                    falseInfo: t('false_information'),
                    other: t('other'),
                    cancel: t('cancel'),
                    submit: t('submit') || t('submit_report'),
                }}
            />
        </Animated.View>
    );
}
