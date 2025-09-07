import { create } from 'zustand';

export const useFocusStore = create((set) => ({
    isActive: false,      // true while a pomodoro (work or break) is running
    mode: null,           // '25/5' | '50/10' | custom
    workSec: 0,
    breakSec: 0,

    setActive: (flag) => set({ isActive: !!flag }),

    startSession: ({ mode, workSec, breakSec }) =>
        set({ isActive: true, mode, workSec, breakSec }),

    endSession: () =>
        set({ isActive: false, mode: null, workSec: 0, breakSec: 0 }),
}));
