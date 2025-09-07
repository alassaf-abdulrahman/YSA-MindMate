import { create } from 'zustand';

const BACK_BEHAVIOR = {
    // secondary screens -> where “top-left back” should go
    newPost: (nav) => nav.backTo('community') || nav.go('community'),
    postDetails: (nav) => nav.backTo('community') || nav.go('community'),
    settings: (nav) => nav.backTo('home') || nav.go('home'),
    profile: (nav) => nav.backTo('home') || nav.go('home'),
    // add more secondary screens here later if needed
};

export const useNavStore = create((set, get) => ({
    // stack keeps route history (simple)
    stack: [{ route: 'home', params: null, source: 'home' }],
    current: 'home',
    params: null,
    source: 'home',

    go: (route, params = null, source = null) => set((state) => {
        const src = source ?? state.current;
        return {
            stack: [...state.stack, { route, params, source: src }],
            current: route,
            params,
            source: src,
        };
    }),

    back: () => {
        const { stack } = get();
        if (stack.length <= 1) return false;
        const next = stack.slice(0, -1);
        const top = next[next.length - 1];
        set({ stack: next, current: top.route, params: top.params, source: top.source ?? 'home' });
        return true;
    },

    backTo: (route) => {
        const { stack } = get();
        const idx = [...stack].map(s => s.route).lastIndexOf(route);
        if (idx < 0) return false;
        const next = stack.slice(0, idx + 1);
        const top = next[next.length - 1];
        set({ stack: next, current: top.route, params: top.params, source: top.source ?? 'home' });
        return true;
    },

    // one place to define “what back means” for each screen
    smartBack: () => {
        const nav = get();
        const policy = BACK_BEHAVIOR[nav.current];
        if (policy) {
            policy(get());           // run mapped behavior
            return true;
        }
        // otherwise just pop the stack; if at root, return false to let OS handle exit
        return nav.back();
    },
}));
