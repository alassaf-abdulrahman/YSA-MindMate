// Add/remove items to match what actually exists in /assets/avatars
// File names as you described: avatar_level_1.png, avatar_level_2.png, ...
export const AVATARS = [
    { key: 'avatar_level_1', requiredLevel: 1, src: require('../assets/avatars/avatar_level_1.png') },
    { key: 'avatar_level_2', requiredLevel: 2, src: require('../assets/avatars/avatar_level_2.png') },
    { key: 'avatar_level_3', requiredLevel: 4, src: require('../assets/avatars/avatar_level_3.png') },
    // …add more as needed, each with its own requiredLevel
];

// Helper: find a safe avatar given the user's level
export const firstUnlockedForLevel = (level) => {
    const sorted = [...AVATARS].sort((a, b) => a.requiredLevel - b.requiredLevel);
    for (const a of sorted) if (a.requiredLevel <= level) return a.key;
    return sorted[0]?.key; // fallback
};
