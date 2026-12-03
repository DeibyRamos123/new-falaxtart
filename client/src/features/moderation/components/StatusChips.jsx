const fmt = (iso) => new Date(iso).toLocaleString();

export default function StatusChips({ ban }) {
    const chips = [];
    if (ban.permanent) chips.push(['bad', 'Banned · permanent']);
    else if (ban.until) chips.push(['bad', `Banned · ${ban.label}`, `Until ${fmt(ban.until)}`]);
    if (!ban.permanent && ban.comment_until) {
        chips.push(['warn', `No comments · ${ban.comment_label}`, `Until ${fmt(ban.comment_until)}`]);
    }
    if (chips.length === 0) return <span className="cp-chip cp-chip--ok">Active</span>;

    return chips.map(([type, text, title]) => (
        <span key={text} className={`cp-chip cp-chip--${type}`} title={title}>{text}</span>
    ));
}