import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useFollowLists } from '../hooks/useFollowList';
import { getImageUrl } from '../../../utils/image';
import '../styles/followList.css';
import '../styles/followModal.css';
import SafeImage from '../../../components/ui/SafeImage';

export default function FollowListModal({ username, initialTab = 'followers', onClose }) {
    const [activeTab, setActiveTab] = useState(initialTab);
    const { data, loading, error } = useFollowLists(username);

    // close with Escape
    useEffect(() => {
        const handleKey = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [onClose]);

    const list = data[activeTab];
    const hidden = activeTab === 'followers' ? data.followers_hidden : data.following_hidden;

    const renderBody = () => {
        if (loading) return <p className="follow-list__empty">Cargando...</p>;
        if (error) return <p className="follow-list__empty">Ocurrió un error al cargar la lista.</p>;
        if (hidden) return <p className="follow-list__empty">This user keeps this list private</p>;
        if (list.length === 0) {
            return (
                <p className="follow-list__empty">
                    {activeTab === 'followers' ? 'Aún no tiene seguidores' : 'Aún no sigue a nadie'}
                </p>
            );
        }

        return (
            <ul className="follow-list__items">
                {list.map((u) => (
                    <li key={u.id}>
                        <Link to={`/profile/${u.username}`} className="follow-list__item" onClick={onClose}>
                            <SafeImage src={getImageUrl(u.avatar)} alt={u.username} className="follow-list__avatar" />
                            <div>
                                <p className="follow-list__name">{u.first_name || u.username}</p>
                                <p className="follow-list__username">@{u.username}</p>
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>
        );
    };

    const tabClass = (tab) => `follow-modal__tab ${activeTab === tab ? 'follow-modal__tab--active' : ''}`;

    return createPortal(
        <div className="follow-modal__overlay" onClick={onClose}>
            <div
                className="follow-modal"
                role="dialog"
                aria-modal="true"
                aria-label={`Seguidores de @${username}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="follow-modal__header">
                    <span>@{username}</span>
                    <button type="button" className="follow-modal__close" onClick={onClose} aria-label="Cerrar">
                        ✕
                    </button>
                </div>

                <div className="follow-modal__tabs">
                    <button type="button" className={tabClass('followers')} onClick={() => setActiveTab('followers')}>
                        {data.followers_hidden ? '🔒' : data.followers.length} Seguidores
                    </button>
                    <button type="button" className={tabClass('following')} onClick={() => setActiveTab('following')}>
                        {data.following_hidden ? '🔒' : data.following.length} Siguiendo
                    </button>
                </div>

                <div className="follow-modal__body">{renderBody()}</div>
            </div>
        </div>,
        document.body
    );
}