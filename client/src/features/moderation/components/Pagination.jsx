export default function Pagination({ page, pages, onChange }) {
    if (pages <= 1) return null;
    return (
        <div className="cp-pagination">
            <button type="button" className="cp-btn" disabled={page <= 1} onClick={() => onChange(page - 1)}>← Prev</button>
            <span>Page {page} of {pages}</span>
            <button type="button" className="cp-btn" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next →</button>
        </div>
    );
}