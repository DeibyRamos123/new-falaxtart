import { Link, useSearchParams } from 'react-router-dom';
import { useSearchResults } from '../features/search/hooks/useSearchResults';
import { PublicationCard } from '../features/publications/components/PublicationCard';
import SafeImage from '../components/ui/SafeImage';
import { getImageUrl } from '../utils/image';
import cargando from '../assets/images/loading.gif';
import '../styles/Home.css';
import '../styles/loading.css';
import '../features/search/styles/searchPage.css';

export function SearchPage() {
    const [params, setParams] = useSearchParams();
    const q = (params.get('q') || '').trim();
    const tab = params.get('tab') === 'users' ? 'users' : 'publications';

    const { data, loading, error } = useSearchResults(q);

    const changeTab = (next) => setParams({ q, tab: next }, { replace: true });
    const tabClass = (name) => `search-page__tab ${tab === name ? 'search-page__tab--active' : ''}`;

    if (loading) {
        return (
            <div className="loading-screen">
                <img src={cargando} className="loading-screen__spinner" alt="loading..." />
            </div>
        );
    }

    if (q.length < 2) {
        return <p className="search-page__empty">Type at least 2 characters to search.</p>;
    }

    if (error) {
        return <p className="search-page__empty">Something went wrong while searching.</p>;
    }

    return (
        <section className="search-page">
            <h2 className="search-page__title">Results for “{q}”</h2>

            <div className="search-page__tabs">
                <button type="button" className={tabClass('publications')} onClick={() => changeTab('publications')}>
                    Publications ({data.publications.length})
                </button>
                <button type="button" className={tabClass('users')} onClick={() => changeTab('users')}>
                    Users ({data.users.length})
                </button>
            </div>

            {tab === 'publications' && (
                data.publications.length === 0 ? (
                    <p className="search-page__empty">No publications match “{q}”.</p>
                ) : (
                    <div className="publications-home-section">
                        {data.publications.map((publication) => (
                            <PublicationCard
                                key={publication.id}
                                variant="feed"
                                title={publication.title}
                                content={getImageUrl(publication.content)}
                                username={publication.usuario.username}
                                avatar={getImageUrl(publication.usuario.avatar)}
                                usuarioId={publication.usuario.id}
                                publicationId={publication.id}
                                platform={publication.platform_publication}
                                tag={publication.tag2}
                                colorTheme={publication.usuario.color_theme}
                                liked={publication.liked_by_me}
                                likesCount={publication.likes_count}
                            />
                        ))}
                    </div>
                )
            )}

            {tab === 'users' && (
                data.users.length === 0 ? (
                    <p className="search-page__empty">No users match “{q}”.</p>
                ) : (
                    <ul className="search-page__users">
                        {data.users.map((u) => (
                            <li key={u.id}>
                                <Link to={`/profile/${u.username}`} className="user-result">
                                    <SafeImage
                                        src={getImageUrl(u.avatar)}
                                        alt={u.username}
                                        className="user-result__avatar"
                                        style={{ borderColor: u.color_theme }}
                                    />
                                    <div className="user-result__info">
                                        <p className="user-result__name">{u.first_name} {u.last_name}</p>
                                        <p className="user-result__username">@{u.username}</p>
                                        {u.biography && <p className="user-result__bio">{u.biography}</p>}
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )
            )}
        </section>
    );
}