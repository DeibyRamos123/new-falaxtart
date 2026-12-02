import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisVertical, faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
import '../styles/comments.css';
import { ReadMore } from '../../../components/ui/ReadMore';
import { getTimeAgo } from '../../../utils/platform';
import SafeImage from '../../../components/ui/SafeImage';

export default function Comment({
    id, userAvatar, firstName, username, comment, colorTheme,
    createdAt, editedAt, isOwner, onDelete, onRemoved, onUpdate,
}) {
    const [menu, setMenu] = useState(null);       // { bottom, right } while open
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(comment);
    const [saving, setSaving] = useState(false);
    const [removing, setRemoving] = useState(false);

    const buttonRef = useRef(null);
    const menuRef = useRef(null);
    const skipBlur = useRef(false);

    // The menu is rendered in <body> with fixed position, so the scrollable
    // comments list can't cut it off, and it opens upwards from the button.
    const toggleMenu = () => {
        if (menu) return setMenu(null);
        const rect = buttonRef.current.getBoundingClientRect();
        setMenu({
            bottom: window.innerHeight - rect.top + 6,
            right: window.innerWidth - rect.right,
        });
    };

    useEffect(() => {
        if (!menu) return;

        const close = () => setMenu(null);
        const handleClick = (e) => {
            if (menuRef.current?.contains(e.target) || buttonRef.current?.contains(e.target)) return;
            close();
        };
        const handleKey = (e) => e.key === 'Escape' && close();

        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
            window.removeEventListener('scroll', close, true);
            window.removeEventListener('resize', close);
        };
    }, [menu]);

    const startEdit = () => {
        setMenu(null);
        setDraft(comment);
        setEditing(true);
    };

    // saves when the user clicks outside the input
    const finishEdit = async () => {
        if (skipBlur.current) {
            skipBlur.current = false;
            return;
        }
        const text = draft.trim();
        setEditing(false);
        if (!text || text === comment) return;

        try {
            setSaving(true);
            await onUpdate(id, text);
        } catch (error) {
            console.error('could not edit the comment', error);
        } finally {
            setSaving(false);
        }
    };

    const handleEditKey = (e) => {
        if (e.key === 'Enter') e.currentTarget.blur();   // Enter = click outside
        if (e.key === 'Escape') {                        // Escape = cancel
            skipBlur.current = true;
            setEditing(false);
        }
    };

    const handleDelete = async () => {
        setMenu(null);
        try {
            await onDelete(id);    // the server confirms first
            setRemoving(true);     // then the animation starts
        } catch (error) {
            console.error('could not delete the comment', error);
        }
    };

    return (
        <div
            className={`user-comment ${removing ? 'user-comment--removing' : ''} ${saving ? 'user-comment--saving' : ''}`}
            onAnimationEnd={(e) => {
                if (removing && e.target === e.currentTarget) onRemoved(id);
            }}
        >
            <Link to={`/profile/${username}`}>
                <div className="user-comment__avatar-container">
                    <SafeImage
                        src={userAvatar}
                        alt={username}
                        className="user-comment__avatar"
                        style={{ borderColor: colorTheme }}
                    />
                </div>
            </Link>

            <div className="user-comment__text-comment">
                <div className="user-comment__meta">
                    <Link to={`/profile/${username}`}>
                        <span className="user-comment__username" style={{ color: colorTheme }}>
                            {firstName}
                        </span>
                    </Link>

                    <span className="user-comment__created">
                        {getTimeAgo(createdAt)}
                        {editedAt && <span className="user-comment__edited"> · edited</span>}
                    </span>
                </div>

                {editing ? (
                    <input
                        type="text"
                        className="user-comment__edit-input"
                        value={draft}
                        maxLength={255}
                        autoFocus
                        onChange={(e) => setDraft(e.target.value)}
                        onBlur={finishEdit}
                        onKeyDown={handleEditKey}
                        onFocus={(e) => e.target.setSelectionRange(draft.length, draft.length)}
                    />
                ) : (
                    <ReadMore comment={comment} />
                )}
            </div>

            {isOwner && !editing && (
                <button
                    ref={buttonRef}
                    type="button"
                    className="user-comment__menu-btn"
                    onClick={toggleMenu}
                    aria-label="Comment options"
                    aria-haspopup="menu"
                    aria-expanded={!!menu}
                >
                    <FontAwesomeIcon icon={faEllipsisVertical} />
                </button>
            )}

            {menu && createPortal(
                <div
                    ref={menuRef}
                    className="comment-menu"
                    role="menu"
                    style={{ bottom: menu.bottom, right: menu.right }}
                >
                    <button type="button" className="comment-menu__item" onClick={startEdit}>
                        <FontAwesomeIcon icon={faPen} /> Edit
                    </button>
                    <button type="button" className="comment-menu__item comment-menu__item--danger" onClick={handleDelete}>
                        <FontAwesomeIcon icon={faTrash} /> Delete
                    </button>
                </div>,
                document.body
            )}
        </div>
    );
}