# YSA MindMate (Mobile)

A React Native (Expo) student planner for subjects, weekly schedules, and assessments — themeable and multilingual.

## Tech Stack
- React Native (Expo)
- Gluestack UI
- Zustand (persist)
- React Query
- i18next (EN / MS / ZH)
- Reanimated
- @react-native-community/datetimepicker
- expo-document-picker
- lucide-react-native

## Quick Start
```bash
npm install
npm run start

# press i (iOS) / a (Android) or scan QR with Expo Go

```
# Project Structure (brief)
``` 
src/
  assets/            # lottie, sounds, avatars
  components/        # dialogs, nav, week views, overlays
  screens/           # Home, Tasks, Calendar, Community, Settings, etc.
  stores/            # theme, nav, user, semester, timer, ui, focus
  i18n/              # init + locales (en/ms/zh)
  theme/             # Gluestack provider config
  utils/             # weeks + calendar + timeago adapters
App.js               # providers, routing, footer nav

