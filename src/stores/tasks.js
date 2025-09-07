import { create } from 'zustand';

const order = ['todo', 'inProgress', 'done'];

export const useTasksStore = create((set, get) => ({
    cols: { todo: [], inProgress: [], done: [] },

    loadMock: (mock) => {
        // mock is an array of tasks with {id,title,desc,priority,due,status?,subject?}
        const next = { todo: [], inProgress: [], done: [] };
        mock.forEach(t => {
            const k = t.status && order.includes(t.status) ? t.status : 'todo';
            next[k].push(t);
        });
        set({ cols: next });
    },

    addTask: (task) => {
        const t = { ...task, status: 'todo' }; // always default to 'todo'
        set(({ cols }) => ({ cols: { ...cols, todo: [t, ...cols.todo] } }));
    },

    moveTask: (taskId, fromKey) => {
        const idx = order.indexOf(fromKey);
        const toKey = idx >= 0 ? order[idx + 1] : null;
        if (!toKey) return;

        const { cols } = get();
        const moving = cols[fromKey].find(t => t.id === taskId);
        if (!moving) return;

        const updatedFrom = cols[fromKey].filter(t => t.id !== taskId);
        const updatedTo = [{ ...moving, status: toKey }, ...cols[toKey]];
        set({
            cols: {
                ...cols,
                [fromKey]: updatedFrom,
                [toKey]: updatedTo,
            }
        });
    },
}));
