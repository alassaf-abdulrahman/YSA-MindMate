import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { addDays, formatISODate, startOfWeek, getWeekIndexFromDate } from '../utils/weeks';

export const useSemesterStore = create(
    persist(
        (set, get) => ({
            // ISO date string for the start (Monday) of Week 1 of this semester
            firstWeekStartDate: null, // e.g., "2025-09-01"

            setFirstWeekStartISO: (iso) => set({ firstWeekStartDate: iso }),

            setFirstWeekByTodayIsWeek1: () => {
                const s = startOfWeek(new Date());
                set({ firstWeekStartDate: formatISODate(s) });
            },

            setFirstWeekByCurrentWeekNumber: (currentWeekNumber) => {
                const todayStart = startOfWeek(new Date());
                const shift = -7 * (Number(currentWeekNumber) - 1);
                const s = addDays(todayStart, shift);
                set({ firstWeekStartDate: formatISODate(s) });
            },

            // Helper: compute 1-based week index for a given date
            weekOf: (dateLike) => {
                const { firstWeekStartDate } = get();
                return getWeekIndexFromDate(dateLike, firstWeekStartDate);
            },
        }),
        {
            name: 'semester-store-v1',
            partialize: (s) => ({ firstWeekStartDate: s.firstWeekStartDate }),
        }
    )
);
