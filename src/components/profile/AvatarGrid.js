import React from 'react';
import { Box, HStack, VStack, Pressable, Text, Image } from '@gluestack-ui/themed';
import { Lock, CheckCircle2 } from 'lucide-react-native';
import { useThemeColors } from '../../stores/theme';

export default function AvatarGrid({ items, selectedKey, onSelect }) {
    const theme = useThemeColors();

    return (
        <VStack gap="$3">
            <HStack flexWrap="wrap" gap="$3">
                {items.map((a) => {
                    const isSelected = a.key === selectedKey;
                    const locked = a.locked;

                    return (
                        <Pressable
                            key={a.key}
                            disabled={locked}
                            onPress={() => onSelect(a.key)}
                            style={{
                                width: '30.5%',     // 3 across with gaps
                                aspectRatio: 1,
                                borderRadius: 16,
                                overflow: 'hidden',
                                borderWidth: 2,
                                borderColor: isSelected ? theme.primary : theme.borderColor,
                                opacity: locked ? 0.6 : 1,
                                backgroundColor: theme.background,
                            }}
                        >
                            <Image
                                source={a.src}
                                alt={a.key}
                                style={{ width: '100%', height: '100%' }}
                                resizeMode="cover"
                            />

                            {/* Selection badge */}
                            {isSelected && (
                                <Box position="absolute" top={6} right={6} rounded="$full" p="$1" style={{ backgroundColor: theme.primary }}>
                                    <CheckCircle2 size={16} color="#fff" />
                                </Box>
                            )}

                            {/* Lock overlay */}
                            {locked && (
                                <VStack
                                    position="absolute"
                                    left={0}
                                    top={0}
                                    right={0}
                                    bottom={0}
                                    alignItems="center"
                                    justifyContent="center"
                                    style={{ backgroundColor: 'rgba(0,0,0,0.35)' }}
                                >
                                    <Lock size={18} color="#fff" />
                                    <Text size="xs" style={{ color: '#fff', marginTop: 4 }}>
                                        Lvl {a.requiredLevel}
                                    </Text>
                                </VStack>
                            )}
                        </Pressable>
                    );
                })}
            </HStack>
        </VStack>
    );
}
