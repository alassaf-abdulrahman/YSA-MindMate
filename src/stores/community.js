import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export const useCommunityStore = create(
    immer((set, get) => ({
        // --- state ---
        activeTab: 'others',          // 'myPosts' | 'others'
        posts: [],                    // array of posts
        commentsByPost: {},           // { [postId]: Comment[] }
        reports: [],                  // optional: collected reports

        // ✅ categories
        categories: ['general', 'question', 'mental-health', 'study-group', 'announcement'],
        categoryFilter: 'all',        // 'all' or one of categories

        // --- setters / hydration ---
        setActiveTab: (tab) => set({ activeTab: tab }),
        setCategoryFilter: (cat) => set({ categoryFilter: cat }),

        setPosts: (posts) =>
            set((s) => {
                s.posts = posts || [];
                // auto-collect any unseen categories from payload
                s.posts.forEach((p) => {
                    const c = p?.category;
                    if (c && !s.categories.includes(c)) s.categories.push(c);
                });
            }),

        setCommentsMap: (map) => set((s) => { s.commentsByPost = map || {}; }),

        hydrate: (payload) =>
            set((s) => {
                if (payload?.posts) s.posts = payload.posts;
                if (payload?.commentsByPost) s.commentsByPost = payload.commentsByPost;
            }),

        // --- derived helpers ---
        filteredPosts: (tab) => {
            const t = tab ?? get().activeTab;
            const list = get().posts || [];
            return t === 'myPosts'
                ? list.filter((p) => p.isMyPost)
                : list.filter((p) => !p.isMyPost);
        },

        // --- posts CRUD ---
        addPost: (post) =>
            set((s) => {
                const c = post?.category || 'general';
                // grow category list if new
                if (c && !s.categories.includes(c)) s.categories.push(c);
                s.posts.unshift({ ...post, category: c, comments: post?.comments ?? 0 });
            }),

        updatePost: (id, patch) =>
            set((s) => {
                const i = s.posts.findIndex((p) => p.id === id);
                if (i !== -1) s.posts[i] = { ...s.posts[i], ...patch };
                const c = patch?.category;
                if (c && !s.categories.includes(c)) s.categories.push(c);
            }),

        deletePost: (id) =>
            set((s) => {
                s.posts = s.posts.filter((p) => p.id !== id);
                delete s.commentsByPost[id];
            }),

        // --- comments ---
        getComments: (postId) => get().commentsByPost[postId] || [],
        addComment: (postId, comment) =>
            set((s) => {
                const arr = s.commentsByPost[postId] || (s.commentsByPost[postId] = []);
                arr.push(comment);
                const post = s.posts.find((p) => p.id === postId);
                if (post) post.comments = (post.comments || 0) + 1;
            }),
        commentsFor: (id) => get().getComments(id),

        // --- report ---
        reportPost: (postId, reason) =>
            set((s) => {
                s.reports.push({ id: `r_${Date.now()}`, postId, reason, ts: Date.now() });
            }),
    }))
);
