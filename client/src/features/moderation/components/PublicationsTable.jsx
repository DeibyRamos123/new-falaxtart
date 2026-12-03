import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useModerationList } from '../hooks/useModerationList';
import { getModerationPublications, deleteModerationPublication } from '../services/moderation.api';
import Pagination from './Pagination';
import SafeImage from '../../../components/ui/SafeImage';
import Toast from '../../../components/ui/Toast';
import useToast from '../../../hooks/useToast';
import { getImageUrl } from '../../../utils/image';
import ConfirmModal from '../../../components/ui/confirmModal';

export default function PublicationsTable({ q }) {
    const [page, setPage] = useState(1);
    useEffect(() => setPage(1), [q]);

    const { results, pages, count, loading, error, removeItem } = useModerationList(getModerationPublications, q, page);
    const [pending, setPending] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const { toast, showToast } = useToast();

    const confirmDelete = async () => {
        try {
            setDeleting(true);
            await deleteModerationPublication(pending.id);
            removeItem(pending.id);
            showToast('Publication deleted');
            setPending(null);
        } catch (err) {
            setPending(null);
            showToast(err.response?.data?.message || 'Could not delete the publication', 'error');
        } finally {
            setDeleting(false);
        }
    };

    if (error) return <p className="cp-empty">Could not load the publications.</p>;

    return (
        <>
            <Toast toast={toast} />
            <p className="cp-count">{loading ? 'Loading...' : `${count} publications`}</p>

            <div className="cp-table-wrap">
                <table className="cp-table">
                    <thead>
                        <tr><th>Publication</th><th>Author</th><th>Date</th><th /></tr>
                    </thead>
                    <tbody>
                        {results.map((p) => (
                            <tr key={p.id}>
                                <td>
                                    <Link to={`/update-publication/${p.id}`} target="_blank" className="cp-user">
                                        <SafeImage src={getImageUrl(p.content)} fallback="" alt="" className="cp-thumb" />
                                        <strong>{p.title}</strong>
                                    </Link>
                                </td>
                                <td>@{p.usuario.username}</td>
                                <td>{new Date(p.created_at).toLocaleDateString()}</td>
                                <td>
                                    <button type="button" className="cp-btn cp-btn--danger" onClick={() => setPending(p)}>
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!loading && results.length === 0 && <p className="cp-empty">No publications found.</p>}
            </div>

            <Pagination page={page} pages={pages} onChange={setPage} />

            <ConfirmModal
                open={!!pending}
                message={`Delete "${pending?.title}"? It will disappear for everyone.`}
                confirmText="Delete"
                cancelText="Cancel"
                loading={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setPending(null)}
            />
        </>
    );
}