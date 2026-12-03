import { Link, useParams } from 'react-router-dom';
import { useFollowLists } from '../features/follows/hooks/useFollowList';
import { getImageUrl } from '../utils/image';
import cargando from '../assets/images/loading.gif';
import '../features/follows/styles/followList.css';
import SafeImage from '../components/ui/SafeImage';

export function FollowList() {
    const { username, tab } = useParams();
    const activeTab = tab === 'following' ? 'following' : 'followers';
    const { data, loading, error } = useFollowLists(username);

    if (loading) {
        return (
            <div className="loading-screen">
                <img src={cargando} className="loading-screen__spinner" alt="loading..." />
            </div>
        );
    }

    if (error) return <p>Ocurrió un error al cargar la lista.</p>;

    const list = data[activeTab];
    const hidden = activeTab === 'followers' ? data.followers_hidden : data.following_hidden;



    return (
        <section className="follow-list">
            <Link to={`/profile/${username}`} className="follow-list__back">← @{username}</Link>

            <div className="follow-list__tabs">
                <Link
                    to={`/profile/${username}/follows/followers`}
                    className={`follow-list__tab ${activeTab === 'followers' ? 'follow-list__tab--active' : ''}`}
                >
                    {data.followers_hidden ? '🔒' : data.followers.length} Seguidores
                </Link>
                <Link
                    to={`/profile/${username}/follows/following`}
                    className={`follow-list__tab ${activeTab === 'following' ? 'follow-list__tab--active' : ''}`}
                >
                    {data.following_hidden ? '🔒' : data.following.length} Siguiendo
                </Link>
            </div>

            {hidden ? (
                <p className="follow-list__empty">This user keeps this list private</p>
            ) : list.length === 0 ? (
                <p className="follow-list__empty">
                    {activeTab === 'followers' ? 'Aún no tiene seguidores' : 'Aún no sigue a nadie'}
                </p>
            ) : (
                <ul className="follow-list__items">
                    {list.map((u) => (
                        <li key={u.id}>
                            <Link to={`/profile/${u.username}`} className="follow-list__item">
                                <SafeImage src={getImageUrl(u.avatar)} alt={u.username} className="follow-list__avatar" />
                                <div>
                                    <p className="follow-list__name">{u.first_name || u.username}</p>
                                    <p className="follow-list__username">@{u.username}</p>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}