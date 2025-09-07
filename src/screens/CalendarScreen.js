// src/screens/CalendarScreen.js
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, Box, HStack, Text, Button } from '@gluestack-ui/themed';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring } from 'react-native-reanimated';
import { Plus } from 'lucide-react-native';
import { BackHandler } from 'react-native';

import { useThemeColors } from '../stores/theme';
import { useTranslation } from 'react-i18next';
import { useSemesterStore } from '../stores/semester';
import { getWeekIndexFromDate } from '../utils/weeks';

import ToggleTabs from '../components/ToggleTabs';
import WeekGrid from '../components/WeekGrid';
import WeekDetails from '../components/WeekDetails';
import CurrentWeekList from '../components/CurrentWeekList';

import { normalizeCalendar, suggestWeek } from '../utils/calendarAdapter';
import AddSubjectDialog from '../components/AddSubjectDialog';
import EditDueDateDialog from '../components/EditDueDateDialog';

export default function CalendarScreen({
    navigationSource = 'home',
    onHomePress,
    onTasksPress,
    onCommunityPress,
    weeks,      // [{week, subjects:[{id,name,tasks:[{id,name,date,time}]}]}]
    subjects,   // [{id,name,tasks:[{id,name,date,time,week}]}]
}) {
    const theme = useThemeColors();
    const { t } = useTranslation();

    // ---------- Local state ----------
    const [localSubjects, setLocalSubjects] = useState(subjects || []);
    useEffect(() => { setLocalSubjects(subjects || []); }, [subjects]);

    const { weeksMap, weekNumbers } = useMemo(
        () => normalizeCalendar({ weeks, subjects: localSubjects }),
        [weeks, localSubjects]
    );
    const defaultWeek = useMemo(() => suggestWeek(weeksMap), [weeksMap]);

    const [activeTab, setActiveTab] = useState('currentWeek'); // 'currentWeek' | 'semester'
    const [selectedWeek, setSelectedWeek] = useState(null);    // number | null
    const [showAdd, setShowAdd] = useState(false);
    const [editCtx, setEditCtx] = useState(null);              // { subjectId, taskId, currentDate }

    // ---------- Semester anchor & stamping ----------
    const { firstWeekStartDate } = useSemesterStore();

    // When anchor appears, stamp week on all tasks that have dates
    useEffect(() => {
        if (!firstWeekStartDate) return;
        setLocalSubjects(prev => prev.map(sub => ({
            ...sub,
            tasks: (sub.tasks || []).map(t => {
                if (t?.date) {
                    const week = getWeekIndexFromDate(t.date, firstWeekStartDate);
                    return { ...t, week };
                }
                return t;
            })
        })));
    }, [firstWeekStartDate]);

    // ---------- Android back button ----------
    useEffect(() => {
        const sub = BackHandler.addEventListener('hardwareBackPress', () => {
            if (selectedWeek != null) {
                setSelectedWeek(null);
                setActiveTab('semester');
                return true;
            }
            return false;
        });
        return () => sub.remove();
    }, [selectedWeek]);

    // ---------- Animations ----------
    const dir = navigationSource === 'community' ? -1 : 1;
    const screenOpacity = useSharedValue(0);
    const screenTx = useSharedValue(24 * dir);
    const headerOpacity = useSharedValue(0);
    const contentOpacity = useSharedValue(0);

    useEffect(() => {
        screenOpacity.value = withTiming(1, { duration: 280 });
        screenTx.value = withSpring(0, { damping: 20, stiffness: 120 });
        headerOpacity.value = withTiming(1, { duration: 320, delay: 80 });
        contentOpacity.value = withTiming(1, { duration: 320, delay: 160 });
    }, [navigationSource]);

    const screenStyle = useAnimatedStyle(() => ({ opacity: screenOpacity.value, transform: [{ translateX: screenTx.value }] }));
    const headerStyle = useAnimatedStyle(() => ({ opacity: headerOpacity.value }));
    const contentStyle = useAnimatedStyle(() => ({ opacity: contentOpacity.value }));

    // ---------- Helpers ----------
    const getWeekColor = useCallback((count) => {
        if (count === 0) return theme.background;
        if (count <= 2) return '#10b981';
        if (count <= 4) return '#f59e0b';
        return '#ef4444';
    }, [theme.background]);

    // Tab switches
    const toCurrentWeek = useCallback(() => {
        setSelectedWeek(null);
        setActiveTab('currentWeek');
    }, []);
    const toSemester = useCallback(() => {
        setSelectedWeek(null);
        setActiveTab('semester');
    }, []);

    // Select week in grid
    const handleSelectWeek = useCallback((wk) => {
        setSelectedWeek(wk);
        setActiveTab('semester');
    }, []);

    // Open "Add Subject" dialog
    const openAddSubject = useCallback(() => setShowAdd(true), []);
    const closeAddSubject = useCallback(() => setShowAdd(false), []);

    // When a subject is created from the dialog
    // NOTE: existing dialog prop is `onSubmit` in your file; keep it.
    const handleSubjectSubmit = useCallback((newSubject) => {
        // Stamp weeks immediately if semester anchor exists
        const stamped = {
            ...newSubject,
            tasks: (newSubject.tasks || []).map((t) => {
                if (t?.date && firstWeekStartDate) {
                    return { ...t, week: getWeekIndexFromDate(t.date, firstWeekStartDate) };
                }
                return t;
            }),
        };
        setLocalSubjects((prev) => [...prev, stamped]);
        setShowAdd(false);
    }, [firstWeekStartDate]);

    // Edit due date: open dialog
    const handleOpenEditDueDate = useCallback(({ subjectId, task }) => {
        setEditCtx({ subjectId, taskId: task.id, currentDate: task.date });
    }, []);

    // Edit due date: save
    const handleSaveEditDueDate = useCallback((newDate) => {
        setLocalSubjects(prev => prev.map(sub => {
            if (sub.id !== editCtx.subjectId) return sub;
            return {
                ...sub,
                tasks: (sub.tasks || []).map(t => {
                    if (t.id !== editCtx.taskId) return t;
                    const updated = { ...t, date: newDate };
                    if (firstWeekStartDate) {
                        updated.week = getWeekIndexFromDate(newDate, firstWeekStartDate);
                    }
                    return updated;
                })
            };
        }));
        setEditCtx(null);
    }, [editCtx, firstWeekStartDate]);

    // WeekDetails back
    const handleBackFromDetails = useCallback(() => {
        setSelectedWeek(null);
        setActiveTab('semester');
    }, []);

    return (
        <Animated.View style={[{ flex: 1, backgroundColor: theme.background }, screenStyle]}>
            {/* Header */}
            <Animated.View style={headerStyle}>
                <Box
                    p="$4"
                    pt="$6"
                    style={{ backgroundColor: theme.background, borderBottomWidth: 1, borderBottomColor: theme.borderColor }}
                >
                    <HStack alignItems="center" justifyContent="space-between" mb="$4">
                        <Text size="xl" bold style={{ color: theme.text }}>{t('calendar')}</Text>
                        <Button onPress={openAddSubject} style={{ backgroundColor: theme.primary, borderRadius: 12 }}>
                            <HStack alignItems="center" gap="$2">
                                <Plus size={16} color="#fff" />
                                <Text style={{ color: '#fff' }} bold>{t('add_subject')}</Text>
                            </HStack>
                        </Button>
                    </HStack>

                    <ToggleTabs
                        leftLabel={t('current_week')}
                        rightLabel={t('semester')}
                        active={activeTab === 'currentWeek' ? 'left' : 'right'}
                        onLeft={toCurrentWeek}
                        onRight={toSemester}
                    />
                </Box>
            </Animated.View>

            {/* Body */}
            <Animated.View style={[{ flex: 1 }, contentStyle]}>
                <ScrollView flex={1} p="$4" showsVerticalScrollIndicator={false}>
                    {selectedWeek != null ? (
                        <WeekDetails
                            weekNumber={selectedWeek}
                            weeksMap={weeksMap}
                            onBack={handleBackFromDetails}
                            onEditDueDate={handleOpenEditDueDate}
                        />
                    ) : activeTab === 'currentWeek' ? (
                        <CurrentWeekList
                            weekNumber={defaultWeek}
                            weeksMap={weeksMap}
                            t={t}
                            onEditDueDate={handleOpenEditDueDate}
                        />
                    ) : (
                        <WeekGrid
                            weekNumbers={weekNumbers}
                            weeksMap={weeksMap}
                            getWeekColor={getWeekColor}
                            t={t}
                            onSelectWeek={handleSelectWeek}
                        />
                    )}
                </ScrollView>
            </Animated.View>

            {/* Add Subject Dialog */}
            <AddSubjectDialog
                isOpen={showAdd}
                onClose={closeAddSubject}
                onSubmit={handleSubjectSubmit}
            />

            {/* Edit Assessment Dialog */}
            <EditDueDateDialog
                isOpen={!!editCtx}
                initialDate={editCtx?.currentDate}
                onClose={() => setEditCtx(null)}
                onSave={handleSaveEditDueDate}
            />
        </Animated.View>
    );
}
