// Minimal, dependency-free week math. Monday is considered the start of week.
// Change WEEK_START (1=Monday, 0=Sunday) if your campus uses Sunday week-start. 

const WEEK_START = 1; // 1 = Monday

export function toDate(d) {
    return d instanceof Date ? d : new Date(d);
}

export function startOfWeek(dateLike) {
    const d = toDate(dateLike);
    const day = d.getDay(); // 0..6 (Sun..Sat)
    // Compute difference to Monday (or the chosen WEEK_START)
    const diff = (day - WEEK_START + 7) % 7;
    const s = new Date(d);
    s.setHours(0, 0, 0, 0);
    s.setDate(s.getDate() - diff);
    return s;
}

export function addDays(dateLike, days) {
    const d = toDate(dateLike);
    const r = new Date(d);
    r.setDate(r.getDate() + Number(days || 0));
    return r;
}

export function formatISODate(dateLike) {
    const d = toDate(dateLike);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

/**
 * Returns 1-based week index for a given date given the first week start date.
 * If newDate < firstWeekStart: returns 0 or negative values (earlier than week 1).
 */
export function getWeekIndexFromDate(dateLike, firstWeekStartDateLike) {
    if (!firstWeekStartDateLike) return null;
    const dayMs = 24 * 60 * 60 * 1000;
    const start = startOfWeek(firstWeekStartDateLike).getTime();
    const d0 = startOfWeek(dateLike).getTime();
    const diffDays = Math.floor((d0 - start) / dayMs);
    return Math.floor(diffDays / 7) + 1; // 1-based
}

/** Get start date for a given 1-based week number. */
export function getStartDateOfWeek(weekNumber, firstWeekStartDateLike) {
    if (!firstWeekStartDateLike || !weekNumber) return null;
    const base = startOfWeek(firstWeekStartDateLike);
    return addDays(base, (Number(weekNumber) - 1) * 7);
}

/** For convenience: range text "YYYY-MM-DD to YYYY-MM-DD" of a week containing dateLike */
export function weekRangeText(dateLike) {
    const start = startOfWeek(dateLike);
    const end = addDays(start, 6);
    return `${formatISODate(start)} → ${formatISODate(end)}`;
}