export function formatTimeAgo(ts, t) {
    const d = new Date(ts);
    const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);

    if (diffMin < 1) return t('time_ago.just_now');
    if (diffMin < 60) return t('time_ago.minute', { count: diffMin });
    const hrs = Math.floor(diffMin / 60);
    if (hrs < 24) return t('time_ago.hour', { count: hrs });
    const days = Math.floor(hrs / 24);
    return t('time_ago.day', { count: days });
}