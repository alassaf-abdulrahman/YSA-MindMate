import React, { useState, useEffect } from 'react';
import { Image } from 'react-native';
import {
    Box, Text, Button, VStack, HStack, Pressable, ScrollView,
    Input, InputField, Textarea, TextareaInput,
    Select, SelectTrigger, SelectInput, SelectPortal, SelectBackdrop,
    SelectContent, SelectDragIndicator, SelectDragIndicatorWrapper, SelectItem,
} from '@gluestack-ui/themed';
import { useThemeColors } from '../stores/theme';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Image as ImageIcon, User, Clock, X } from 'lucide-react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, interpolate } from 'react-native-reanimated';
import { BackHandler } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavStore } from '../stores/nav';
import { useCommunityStore } from '../stores/community';

export default function NewPostScreen({ onBackPress, onSubmitPost }) {
    const theme = useThemeColors();
    const { t } = useTranslation();
    const { smartBack } = useNavStore();
    const addPost = useCommunityStore(s => s.addPost);

    const categories = useCommunityStore(s => s.categories);

    const back = onBackPress ?? smartBack;

    const [postTitle, setPostTitle] = useState('');
    const [postContent, setPostContent] = useState('');
    const [image, setImage] = useState(null); // { uri, width, height } | null
    const [category, setCategory] = useState(categories?.[0] || 'general');

    const MAX_TITLE_LENGTH = 50;
    const MAX_CONTENT_LENGTH = 1000; // bigger
    const isFormValid = postTitle.trim().length > 0 && postContent.trim().length > 0;

    // Animations
    const screenOpacity = useSharedValue(0);
    const screenTranslateY = useSharedValue(50);
    const headerOpacity = useSharedValue(0);
    const formOpacity = useSharedValue(0);
    const buttonScale = useSharedValue(0.8);

    useEffect(() => {
        const backAction = () => { back(); return true; };
        const sub = BackHandler.addEventListener('hardwareBackPress', backAction);
        return () => sub.remove();
    }, [back]);

    useEffect(() => {
        screenOpacity.value = withTiming(1, { duration: 300 });
        screenTranslateY.value = withSpring(0, { damping: 15, stiffness: 100 });
        headerOpacity.value = withTiming(1, { duration: 400, delay: 100 });
        formOpacity.value = withTiming(1, { duration: 400, delay: 200 });
        buttonScale.value = withSpring(1, { damping: 15, stiffness: 100, delay: 300 });
    }, []);

    const screenAnimatedStyle = useAnimatedStyle(() => ({
        opacity: screenOpacity.value,
        transform: [{ translateY: screenTranslateY.value }],
    }));
    const headerAnimatedStyle = useAnimatedStyle(() => ({
        opacity: headerOpacity.value,
        transform: [{ translateY: interpolate(headerOpacity.value, [0, 1], [20, 0]) }],
    }));
    const formAnimatedStyle = useAnimatedStyle(() => ({
        opacity: formOpacity.value,
        transform: [{ translateY: interpolate(formOpacity.value, [0, 1], [30, 0]) }],
    }));
    const buttonAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: buttonScale.value }] }));

    // image picker (no crop / no edit)
    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            // you already have t('permission_denied')
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: false,             // <-- no crop UI
            quality: 0.9,
            // no aspect -> keeps original aspect ratio
        });
        if (!result.canceled && result.assets?.length) {
            const a = result.assets[0];
            setImage({ uri: a.uri, width: a.width, height: a.height });
        }
    };
    const removeImage = () => setImage(null);

    const submit = () => {
        if (!isFormValid) return;

        const newPost = {
            id: Date.now(),
            title: postTitle.trim(),
            content: postContent.trim(),
            image,                         // { uri, width, height } | null
            author: 'You',
            authorId: 'currentUser',
            timestamp: new Date(),
            isMyPost: true,
            comments: 0,
            category
        };

        if (onSubmitPost) onSubmitPost(newPost);
        else addPost(newPost);

        back();
    };

    // Helper to render an image with full aspect ratio (no crop)
    const FullImage = ({ src }) => {
        if (!src?.width || !src?.height) return null;
        const ratio = src.width / src.height;
        return (
            <Box
                style={{
                    width: '100%',
                    aspectRatio: ratio,
                    borderRadius: 12,
                    overflow: 'hidden',
                    backgroundColor: theme.backgroundMuted,
                    borderWidth: 2,
                    borderColor: theme.primary,
                }}
            >
                <Image
                    source={{ uri: src.uri }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="contain" // <-- show full image
                />
            </Box>
        );
    };

    return (
        <Animated.View style={[{ flex: 1, backgroundColor: theme.background }, screenAnimatedStyle]}>
            {/* Header */}
            <Animated.View style={headerAnimatedStyle}>
                <Box p="$4" pt="$6">
                    <HStack alignItems="center" gap="$3">
                        <Pressable
                            onPress={back}
                            style={{ padding: 8, borderRadius: 8, backgroundColor: theme.backgroundMuted }}
                        >
                            <ArrowLeft size={20} color={theme.primary} />
                        </Pressable>
                        <Text size="xl" bold style={{ color: theme.text }}>
                            {t('new_post')}
                        </Text>
                    </HStack>
                </Box>
            </Animated.View>

            {/* Body */}
            <Animated.View style={[{ flex: 1 }, formAnimatedStyle]}>
                <ScrollView flex={1} p="$4" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    <VStack gap="$1">
                        {/* Title */}
                        <VStack gap="$1">
                            <Text size="sm" bold style={{ color: theme.text }}>{t('post_title')}</Text>
                            <Input style={{ borderColor: theme.borderColor, borderRadius: 12 }}>
                                <InputField
                                    placeholder={t('post_title_placeholder')}
                                    value={postTitle}
                                    onChangeText={setPostTitle}
                                    style={{ color: theme.text }}
                                    maxLength={MAX_TITLE_LENGTH}
                                />
                            </Input>
                            <HStack justifyContent="flex-end">
                                <Text size="xs" style={{ color: theme.textLight }}>
                                    {postTitle.length}/{MAX_TITLE_LENGTH}
                                </Text>
                            </HStack>
                        </VStack>

                        {/* Content */}
                        <VStack gap="$">
                            <Text size="sm" bold style={{ color: theme.text }}>{t('post_content')}</Text>
                            <Textarea style={{ borderColor: theme.borderColor, borderRadius: 12 }}>
                                <TextareaInput
                                    placeholder={t('post_content_placeholder')}
                                    value={postContent}
                                    onChangeText={setPostContent}
                                    style={{ color: theme.text, minHeight: 160, textAlignVertical: 'top' }}
                                    multiline
                                    maxLength={MAX_CONTENT_LENGTH}
                                />
                            </Textarea>
                            <HStack justifyContent="flex-end">
                                <Text size="xs" style={{ color: theme.textLight }}>
                                    {postContent.length}/{MAX_CONTENT_LENGTH}
                                </Text>
                            </HStack>
                        </VStack>

                        {/* Category */}
                        <VStack gap="$">
                            <Text size="sm" bold style={{ color: theme.text }}>{t('category')}</Text>
                            <Select selectedValue={category} onValueChange={setCategory}>
                                <SelectTrigger style={{ borderColor: theme.borderColor, borderRadius: 12 }}>
                                    <SelectInput placeholder={t('select_category')} style={{ color: theme.text }} />
                                </SelectTrigger>
                                <SelectPortal>
                                    <SelectBackdrop />
                                    <SelectContent style={{ backgroundColor: theme.background, borderColor: theme.borderColor }}>
                                        <SelectDragIndicatorWrapper><SelectDragIndicator /></SelectDragIndicatorWrapper>
                                        {categories.map((c) => (
                                            <SelectItem key={c} label={t(`categories.${c}`)} value={c} />
                                        ))}
                                    </SelectContent>
                                </SelectPortal>
                            </Select>
                        </VStack>

                        {/* Image */}
                        <VStack gap="$2">
                            <HStack alignItems="center" gap="$2">
                                <Text size="sm" bold style={{ color: theme.text }}>{t('add_image')}</Text>
                                <Text size="xs" style={{ color: theme.textLight }}>({t('optional')})</Text>
                            </HStack>

                            {image ? (
                                <VStack gap="$2">
                                    {/* Full, uncropped image */}
                                    <FullImage src={image} />
                                    <Pressable
                                        onPress={removeImage}
                                        style={{ alignSelf: 'flex-start', padding: 10, borderRadius: 10, backgroundColor: theme.backgroundMuted }}
                                    >
                                        <HStack alignItems="center" gap="$2">
                                            <X size={18} color={theme.primary} />
                                            <Text style={{ color: theme.primary }} bold>{t('remove')}</Text>
                                        </HStack>
                                    </Pressable>
                                </VStack>
                            ) : (
                                <Pressable
                                    onPress={pickImage}
                                    style={{
                                        padding: 16,
                                        borderWidth: 2,
                                        borderColor: theme.borderColor,
                                        borderRadius: 12,
                                        backgroundColor: theme.backgroundMuted,
                                        alignItems: 'center',
                                    }}
                                >
                                    <HStack alignItems="center" gap="$2">
                                        <ImageIcon size={20} color={theme.textLight} />
                                        <Text style={{ color: theme.textLight }}>{t('add_image_tap_to_upload')}</Text>
                                    </HStack>
                                </Pressable>
                            )}
                        </VStack>

                        {/* Preview */}
                        <VStack gap="$3">
                            <Text size="md" bold style={{ color: theme.text }}>{t('preview')}</Text>
                            <Box
                                p="$4"
                                rounded="$2xl"
                                style={{ backgroundColor: theme.background, borderWidth: 1, borderColor: theme.borderColor }}
                            >
                                <VStack gap="$3">
                                    <HStack alignItems="center" gap="$3">
                                        <Box p="$2" rounded="$full" style={{ backgroundColor: theme.primary }}>
                                            <User size={16} color="#ffffff" />
                                        </Box>
                                        <VStack>
                                            <Text size="sm" bold style={{ color: theme.text }}>You</Text>
                                            <HStack alignItems="center" gap="$1">
                                                <Clock size={12} color={theme.textLight} />
                                                <Text size="xs" style={{ color: theme.textLight }}>Just now</Text>
                                            </HStack>
                                        </VStack>
                                    </HStack>

                                    <VStack gap="$2">
                                        <Text size="lg" bold style={{ color: postTitle ? theme.text : theme.textLight }}>
                                            {postTitle || t('post_title_placeholder')}
                                        </Text>
                                        <Text size="sm" style={{ color: postContent ? theme.text : theme.textLight }}>
                                            {postContent || t('post_content_placeholder')}
                                        </Text>

                                        {image && (
                                            <Box style={{ width: '100%', aspectRatio: image.width / image.height, borderRadius: 12, overflow: 'hidden', backgroundColor: theme.backgroundMuted }}>
                                                <Image source={{ uri: image.uri }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                                            </Box>
                                        )}
                                    </VStack>
                                </VStack>
                            </Box>
                        </VStack>
                    </VStack>
                </ScrollView>
            </Animated.View>

            {/* Submit */}
            <Animated.View style={buttonAnimatedStyle}>
                <Box p="$4" style={{ backgroundColor: theme.background, borderTopWidth: 1, borderTopColor: theme.borderColor }}>
                    <Button
                        onPress={submit}
                        disabled={!isFormValid}
                        style={{
                            backgroundColor: isFormValid ? theme.primary : theme.backgroundMuted,
                            borderRadius: 12,
                            opacity: isFormValid ? 1 : 0.5,
                        }}
                    >
                        <Text style={{ color: isFormValid ? '#ffffff' : theme.textLight }} bold>
                            {t('post_to_community')}
                        </Text>
                    </Button>
                </Box>
            </Animated.View>
        </Animated.View>
    );
}
