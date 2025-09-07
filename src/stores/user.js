import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AVATARS, firstUnlockedForLevel } from '../constants/avatars';

export const useUserStore = create(
    persist(
        (set, get) => ({
            // Example defaults – change to whatever your auth/back-end provides
            username: 'JohnDoe123',
            university: 'University of Technology',
            level: 3, // <-- controls what is unlocked
            avatarKey: firstUnlockedForLevel(3),

            setUsername: (username) => set({ username }),
            setUniversity: (university) => set({ university }),
            setLevel: (level) => {
                const safe = firstUnlockedForLevel(level);
                const curr = get().avatarKey;
                // If current avatar is now invalid, downgrade to a valid one
                set({ level, avatarKey: AVATARS.find(a => a.key === curr && a.requiredLevel <= level) ? curr : safe });
            },
            setAvatar: (key) => set({ avatarKey: key }),
        }),
        {
            name: 'user-profile',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);

// Selectors
export const useUnlockedAvatars = () => {
    const level = useUserStore(s => s.level);
    return AVATARS.map(a => ({ ...a, locked: a.requiredLevel > level }));
};
export const avatarSourceByKey = (key) => AVATARS.find(a => a.key === key)?.src;
