import { create } from 'zustand';

export const useUIStore = create((set) => ({
    showExitModal: false,
    openExitModal: () => set({ showExitModal: true }),
    closeExitModal: () => set({ showExitModal: false }),
}));
