export function timeAgo(dateString) {
    const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
    const seconds = Math.round((new Date(dateString) - new Date()) / 1000);
    const units = [
        ['day', 86400], ['hour', 3600], ['minute', 60],
    ];
    for (const [unit, secs] of units) {
        if (Math.abs(seconds) >= secs) return rtf.format(Math.round(seconds / secs), unit);
    }
    return 'ahora mismo';
}