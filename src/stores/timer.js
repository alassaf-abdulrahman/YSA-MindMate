import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export const useTimerStore = create(immer((set, get) => ({
    // state
    visible: false,            // show the full-screen overlay
    running: false,
    phase: 'idle',             // 'idle' | 'focus' | 'break'
    focusSec: 0,
    breakSec: 0,
    remainingSec: 0,

    // actions
    start: ({ focusSec, breakSec }) => {
        set(s => {
            s.visible = true;
            s.running = true;
            s.phase = 'focus';
            s.focusSec = focusSec;
            s.breakSec = breakSec;
            s.remainingSec = focusSec;
        });
    },

    cancel: () => {
        set(s => {
            s.visible = false;
            s.running = false;
            s.phase = 'idle';
            s.remainingSec = 0;
            s.focusSec = 0;
            s.breakSec = 0;
        });
    },

    // tick one second; swap phases when needed
    tick: () => {
        const { running, phase, remainingSec, breakSec } = get();
        if (!running) return;

        if (remainingSec > 1) {
            set(s => { s.remainingSec -= 1; });
            return;
        }

        // remainingSec reaches 0
        if (phase === 'focus') {
            // move to break
            set(s => {
                s.phase = 'break';
                s.remainingSec = breakSec > 0 ? breakSec : 0;
            });
        } else if (phase === 'break') {
            // all done
            set(s => {
                s.visible = false;
                s.running = false;
                s.phase = 'idle';
                s.remainingSec = 0;
            });
        }
    },
})));
