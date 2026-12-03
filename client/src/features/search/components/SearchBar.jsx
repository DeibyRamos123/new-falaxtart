import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faImage } from '@fortawesome/free-solid-svg-icons';
import { useSearchSuggestions } from '../hooks/useSearchSuggestions';
import SafeImage from '../../../components/ui/SafeImage';
import { getImageUrl } from '../../../utils/image';
import '../styles/search.css';

export default function SearchBar() {
    const navigate = useNavigate();
    const rootRef = useRef(null);
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);

    const { suggestions, loading } = useSearchSuggestions(query);

    // one flat list, so the arrow keys can move through users and publications
    const items = [
        ...suggestions.users.map((u) => ({ kind: 'user', key: `u${u.id}`, data: u, to: `/profile/${u.username}` })),
        ...suggestions.publications.map((p) => ({ kind: 'publication', key: `p${p.id}`, data: p, to: `/update-publication/${p.id}` })),
    ];

    const trimmed = query.trim();
    const canSearch = trimmed.length >= 2;

    useEffect(() => setActive(-1), [query]);

    useEffect(() => {
        if (!open) return;
        const handleClick = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [open]);

    const go = (to) => {
        setOpen(false);
        setQuery('');
        navigate(to);
    };

    const goToResults = () => {
        if (!canSearch) return;
        setOpen(false);
        navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
            setActive((prev) => (prev + 1 >= items.length ? -1 : prev + 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((prev) => (prev <= -1 ? items.length - 1 : prev - 1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (active >= 0 && items[active]) go(items[active].to);
            else goToResults();
        } else if (e.key === 'Escape') {
            setOpen(false);
        }
    };

    const showPanel = open && canSearch;

    return (
        <div className="search" ref={rootRef}>
            <div className="search__field">
                <FontAwesomeIcon icon={faMagnifyingGlass} className="search__icon" />
                <input
                    type="search"
                    className="search__input"
                    placeholder="Search publications and users..."
                    value={query}
                    maxLength={50}
                    autoComplete="off"
                    onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
                    onFocus={() => setOpen(true)}
                    onKeyDown={handleKeyDown}
                    role="combobox"
                    aria-expanded={showPanel}
                    aria-label="Search"
                />
            </div>

            {showPanel && (
                <div className="search__panel" role="listbox">
                    {loading && items.length === 0 && <p className="search__hint">Searching...</p>}
                    {!loading && items.length === 0 && <p className="search__hint">No results for “{trimmed}”</p>}

                    {suggestions.users.length > 0 && <p className="search__title">Users</p>}
                    {items.map((item, index) => {
                        const isActive = index === active;
                        const showPubTitle = item.kind === 'publication' && items[index - 1]?.kind !== 'publication';

                        return (
                            <div key={item.key}>
                                {showPubTitle && <p className="search__title">Publications</p>}
                                <button
                                    type="button"
                                    role="option"
                                    aria-selected={isActive}
                                    className={`search__item ${isActive ? 'search__item--active' : ''}`}
                                    onMouseEnter={() => setActive(index)}
                                    onClick={() => go(item.to)}
                                >
                                    {item.kind === 'user' ? (
                                        <>
                                            <SafeImage src={getImageUrl(item.data.avatar)} alt="" className="search__avatar" />
                                            <span className="search__text">
                                                <strong>{item.data.first_name || item.data.username}</strong>
                                                <small>@{item.data.username}</small>
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <SafeImage
                                                src={getImageUrl(item.data.content)}
                                                fallback=""
                                                alt=""
                                                className="search__thumb"
                                            />
                                            <span className="search__text">
                                                <strong>{item.data.title}</strong>
                                                <small><FontAwesomeIcon icon={faImage} /> Publication</small>
                                            </span>
                                        </>
                                    )}
                                </button>
                            </div>
                        );
                    })}

                    <button type="button" className="search__all" onClick={goToResults}>
                        See all results for “{trimmed}”
                    </button>
                </div>
            )}
        </div>
    );
}