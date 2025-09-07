// src/utils/calendarAdapter.js
// Accepts { weeks?: [{week, subjects:[{id,name,tasks:[]}] }], subjects?: [{id,name,tasks:[{week,...}]}] }
// Returns { weeksMap: Map<weekNumber, [{id,name,tasks[]}...]>, weekNumbers: number[] }
export function normalizeCalendar({ weeks, subjects }) {
    if (Array.isArray(weeks)) {
        const weeksMap = new Map();
        weeks.forEach((w) => {
            const wk = Number(w.week);
            const subs = (w.subjects || []).map((s) => ({
                id: s.id ?? String(Math.random()),
                name: s.name ?? '',
                tasks: (s.tasks || []).map((t) => ({
                    id: t.id ?? String(Math.random()),
                    name: t.name ?? '',
                    date: t.date ?? '',
                    time: t.time ?? '',
                    week: wk,
                })),
            }));
            weeksMap.set(wk, subs);
        });
        const weekNumbers = Array.from(weeksMap.keys()).sort((a, b) => a - b);
        return { weeksMap, weekNumbers };
    }

    // subjects[] shape (your current mock)
    const weeksMap = new Map();
    (subjects || []).forEach((sub) => {
        (sub.tasks || []).forEach((t) => {
            const wk = Number(t.week);
            if (!weeksMap.has(wk)) weeksMap.set(wk, []);
            // group tasks under subject
            const list = weeksMap.get(wk);
            let entry = list.find((s) => s.id === sub.id);
            if (!entry) {
                entry = { id: sub.id, name: sub.name, tasks: [] };
                list.push(entry);
            }
            entry.tasks.push({ ...t });
        });
    });
    const weekNumbers = Array.from(weeksMap.keys()).sort((a, b) => a - b);
    return { weeksMap, weekNumbers };
}

export function getWeekSubjects(weeksMap, weekNumber) {
    return weeksMap.get(Number(weekNumber)) || [];
}

// Very safe default: pick the smallest week number
export function suggestWeek(weeksMap) {
    const nums = Array.from(weeksMap.keys()).sort((a, b) => a - b);
    return nums.length ? nums[0] : null;
}
