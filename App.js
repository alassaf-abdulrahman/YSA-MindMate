import 'react-native-gesture-handler';
import './src/i18n';

import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, Platform } from 'react-native';
import { GluestackUIProvider } from '@gluestack-ui/themed';
import { makeThemeConfig } from './src/theme/config';

import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './src/lib/queryClient';
import { useEffect, useState } from 'react';
import { useThemeStore } from './src/stores/theme';
import { useNavStore } from './src/stores/nav';
import { useTranslation } from 'react-i18next';
import { BackHandler } from 'react-native';
import { useUIStore } from './src/stores/ui';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { useFocusStore } from './src/stores/focus';

import HomeScreen from './src/screens/HomeScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import CommunityScreen from './src/screens/CommunityScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import TasksScreen from './src/screens/TasksScreen';
import FooterNav from './src/components/FooterNav';
import PostDetailsScreen from './src/screens/PostDetailsScreen';
import ExitAppModal from './src/components/ExitAppModal';
import NewPostScreen from './src/screens/NewPostScreen'

import mockData from './src/mock/subjects.sample.json';

function AppContent() {
  const { current, source, params, go, backTo, smartBack } = useNavStore();
  const { t } = useTranslation();
  const { mode } = useThemeStore();
  const schemes = require('./src/stores/schemes').schemes;
  const currentScheme = schemes[mode] || schemes.light;

  const isFocusActive = useFocusStore(s => s.isActive);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const onBackPress = () => {
      const { current } = useNavStore.getState();
      const MAIN = ['home', 'tasks', 'calendar', 'community'];

      if (MAIN.includes(current)) {
        if (current !== 'home') {
          go('home');
          return true;
        }
        // Already on Home -> open themed modal
        useUIStore.getState().openExitModal();
        return true;
      }

      // Secondary screens -> central policy
      return useNavStore.getState().smartBack();
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [t, go, smartBack]);

  const renderScreen = () => {
    switch (current) {
      case 'home':
        return (
          <HomeScreen
            onSettingsPress={() => go('settings')}
            onProfilePress={() => go('profile')}
            onCalendarPress={() => go('calendar', null, 'home')}
            onCommunityPress={() => go('community')}
            onTasksPress={() => go('tasks', null, 'home')}
          />
        );
      case 'tasks':
        return (
          <TasksScreen
            navigationSource={source}
            onHomePress={() => go('home')}
            onCalendarPress={() => go('calendar', null, 'tasks')}
            onCommunityPress={() => go('community')}
          />
        );
      case 'calendar':
        return (
          <CalendarScreen
            navigationSource={source}
            onHomePress={() => go('home')}
            onTasksPress={() => go('tasks', null, 'calendar')}
            onCommunityPress={() => go('community')}
            onAddSubject={() => setShowUploadModal(true)}
            subjects={mockData.subjects}
          />
        );
      case 'community':
        return (
          <CommunityScreen
            onHomePress={() => go('home')}
            onCalendarPress={() => go('calendar', null, 'community')}
            onTasksPress={() => go('tasks', null, 'community')}
          />
        );
      case 'newPost':
        return <NewPostScreen />;
      case 'postDetails':
        return (
          <PostDetailsScreen
            post={params?.post}
            initialComments={params?.comments || []}
            onBackPress={() => backTo('community')}
          />
        );
      case 'settings':
        return <SettingsScreen onBackPress={() => go('home')} />;
      case 'profile':
        return <ProfileScreen onBackPress={() => go('home')} />;
      default:
        return (
          <HomeScreen
            onSettingsPress={() => go('settings')}
            onProfilePress={() => go('profile')}
            onCalendarPress={() => go('calendar', null, 'home')}
            onCommunityPress={() => go('community')}
            onTasksPress={() => go('tasks', null, 'home')}
          />
        );
    }
  };

  const HIDE_FOOTER_ON = new Set(['settings', 'profile', 'newPost', 'postDetails']);

  return (
    <View style={[styles.container, { backgroundColor: currentScheme.colors.background0 }]}>
      <StatusBar hidden />
      <View style={{ flex: 1 }}>
        {renderScreen()}
        {!HIDE_FOOTER_ON.has(current) && !isFocusActive && (
          <FooterNav
            activeTab={current === 'tasks' ? 'tasks' : current}
            onHome={() => go('home')}
            onTasks={() => go('tasks', null, current)}
            onCalendar={() => go('calendar', null, current)}
            onCommunity={() => go('community')}
          />
        )}
      </View>
      {/* Global themed exit dialog */}
      <ExitAppModal />
    </View>
  );
}


function Providers({ children }) {
  const { mode, hydrate } = useThemeStore();
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const config = makeThemeConfig(mode);

  return (
    <GluestackUIProvider key={mode} config={config}>
      {children}
    </GluestackUIProvider>
  );
}

export default function App() {
  const { mode } = useThemeStore();
  const schemes = require('./src/stores/schemes').schemes;
  const currentScheme = schemes[mode] || schemes.light;

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <View style={[styles.container, { backgroundColor: currentScheme.colors.background0 }]}>
          <Providers>
            <AppContent />
          </Providers>
        </View>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 10 : 0,
  },
});
