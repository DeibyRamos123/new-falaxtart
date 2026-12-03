import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCrown } from '@fortawesome/free-solid-svg-icons';
import { useModerationList } from '../hooks/useModerationList';
import { getModerationUsers } from '../services/moderation.api';
import UserModerationModal from './UserModerationModal';
import StatusChips from './StatusChips';
import Pagination from './Pagination';
import SafeImage from '../../../components/ui/SafeImage';
import Toast from '../../../components/ui/Toast';
import useToast from '../../../hooks/useToast';
import { getImageUrl } from '../../../utils/image';
import ReportsModal from './ReportsModal';

export default function UsersTable({ q, me }) {
    const [page, setPage] = useState(1);
    const [reportsFor, setReportsFor] = useState(null);
    useEffect(() => setPage(1), [q]);

    const { results, pages, count, loading, error, updateItem } = useModerationList(getModerationUsers, q, page);
    const [selected, setSelected] = useState(null);
    const { toast, showToast } = useToast();

    if (error) return <p className="cp-empty">Could not load the users.</p>;

    return (
        <>
            <Toast toast={toast} />
            <p className="cp-count">{loading ? 'Loading...' : `${count} users`}</p>

            <div className="cp-table-wrap">
                <table className="cp-table">
                    <thead>
                        <tr><th>User</th><th>Email</th><th>Role</th><th>Status</th><th /></tr>
                    </thead>
                    <tbody>
                        {results.map((u) => (
                            <tr key={u.id}>
                                <td>
                                    <div className="cp-user">
                                        <SafeImage src={getImageUrl(u.avatar)} alt="" className="cp-user__avatar" />
                                        <div>
                                            <strong>{u.first_name || u.username}</strong>
                                            <small>@{u.username}</small>
                                        </div>
                                    </div>
                                </td>
                                <td>{u.email}</td>
                                <td>
                                    <span className={`cp-role cp-role--${u.role}`}>{u.role}</span>
                                    {u.premium && <FontAwesomeIcon icon={faCrown} color="#5D3FD3" title="Premium" />}
                                </td>
                                <td><StatusChips ban={u.ban} /></td>
                                <td>
                                    <button type="button" className="cp-btn" onClick={() => setSelected(u)}>Manage</button>
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        className={`cp-btn ${u.reports_pending > 0 ? 'cp-btn--danger' : ''}`}
                                        onClick={() => setReportsFor(u)}
                                    >
                                        {u.reports_pending} pending
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!loading && results.length === 0 && <p className="cp-empty">No users found.</p>}
            </div>

            <Pagination page={page} pages={pages} onChange={setPage} />

            {selected && (
                <UserModerationModal
                    target={selected}
                    me={me}
                    showToast={showToast}
                    onClose={() => setSelected(null)}
                    onUpdated={(updated) => { updateItem(updated); setSelected(updated); }}
                />
            )}
            {reportsFor && (
                <ReportsModal
                    target={reportsFor}
                    showToast={showToast}
                    onClose={() => setReportsFor(null)}
                    onReviewed={(id) => updateItem({ ...results.find((u) => u.id === id), reports_pending: 0 })}
                />
            )}
        </>
    );
}