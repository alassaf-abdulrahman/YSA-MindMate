import { HStack, Button, Text, Box } from '@gluestack-ui/themed';
import { useThemeStore, useThemeColors } from '../stores/theme';

export default function ThemeControls() {
    const { mode, setMode } = useThemeStore();
    const themeColors = useThemeColors();

    const modes = [
        { key: 'light', label: 'Light' },
        { key: 'dark', label: 'Dark' },
        { key: 'cb', label: 'Color-Blind' },
    ];

    return (
        <Box mt="$4" alignItems="center">
            <Text size="sm" style={{ color: themeColors.textLight }} mb="$2">
                Current Theme: {mode.toUpperCase()}
            </Text>
            <HStack gap="$2" justifyContent="center">
                {modes.map(m => (
                    <Button
                        key={m.key}
                        variant={mode === m.key ? 'solid' : 'outline'}
                        onPress={() => setMode(m.key)}
                        style={{
                            backgroundColor: mode === m.key ? themeColors.primary : 'transparent',
                            borderColor: themeColors.primary,
                            borderWidth: mode === m.key ? 0 : 1,
                            borderRadius: 12,
                        }}
                    >
                        <Text style={{
                            color: mode === m.key ? '#ffffff' : themeColors.primary
                        }}>
                            {m.label}
                        </Text>
                    </Button>
                ))}
            </HStack>
        </Box>
    );
}
