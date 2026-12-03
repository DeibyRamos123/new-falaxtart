import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
import '../styles/comments.css';
import useComments from '../hooks/useComments';
import { useCommentActions } from '../hooks/useCommentActions';
import Comment from './Comment';
import CommentsToggle from './CommentsToggle';
import { getImageUrl } from '../../../utils/image';
import { useRequireLogin } from '../../auth/hooks/useRequireLogin';
import SafeImage from '../../../components/ui/SafeImage';
import Toast from '../../../components/ui/Toast';

const PAGE_SIZE = 6;

export default function PublicationComments({ user_avatar, publicationUser }) {
    const { user } = useAuth();
    const requireLogin = useRequireLogin();
    const params = useParams();

    const { register, comment, setComment, onSubmitComment, toast } = useComments(params);
    const { requestDelete, removeFromList, update } = useCommentActions(setComment);

    const [visibleComments, setVisibleComments] = useState(PAGE_SIZE);

    const curUserAvatar = user ? getImageUrl(user.avatar) : null;

    const handleSubmit = (e) => {
        if (!requireLogin()) {
            e.preventDefault();
            return;
        }
        onSubmitComment(e);
    };

    const allVisible = visibleComments >= comment.length;

    return (
        <section className="publication-info-section">
            {/* the publication's author, never the logged-in user */}
            <Toast toast={toast} />
            <div className="publication-user">
                <div className="publication-user-section__avatar" style={{ borderColor: publicationUser.color_theme }}>
                    <Link to={`/profile/${publicationUser.username}`}>
                        <SafeImage src={user_avatar} alt={publicationUser.username} className="user__avatar" />
                    </Link>
                </div>
                <div className="publication-user__names">
                    <p className="user-first-name">{publicationUser.first_name}</p>
                    <p className="user-username">{`@${publicationUser.username}`}</p>
                </div>
            </div>

            <section className="publication-comments-section">
                <form className="publication-comment-box" onSubmit={handleSubmit}>
                    <div
                        className="publication-user-section__avatar publication-user-section__avatar--small"
                        style={{ borderColor: user?.color_theme }}
                    >
                        <SafeImage src={curUserAvatar} alt={user?.username} className="user__avatar" />
                    </div>

                    <input
                        type="text"
                        className="publication-comment-box__input"
                        placeholder={user ? 'Write a comment...' : 'Log in to comment...'}
                        onFocus={() => requireLogin()}
                        {...register('contenido')}
                    />
                    <button className="publication-comment-box__btn">send</button>
                </form>

                <section className="publication-user-comments">
                    <p className="comments-count">
                        {comment.length > 0 ? `${comment.length} comments` : 'there is no comments yet'}
                    </p>

                    {comment.slice(0, visibleComments).map((c) =>
                        c?.usuario && (
                            <Comment
                                key={c.id}
                                id={c.id}
                                userAvatar={getImageUrl(c.usuario.avatar)}
                                firstName={c.usuario.first_name}
                                username={c.usuario.username}
                                comment={c.contenido}
                                colorTheme={c.usuario.color_theme}
                                createdAt={c.created_at}
                                editedAt={c.edited_at}
                                isOwner={!!user && user.id === c.usuario.id}
                                onDelete={requestDelete}
                                onRemoved={removeFromList}
                                onUpdate={update}
                            />
                        )
                    )}

                    {comment.length > PAGE_SIZE && (
                        <CommentsToggle
                            expanded={allVisible}
                            onToggle={() => setVisibleComments(allVisible ? PAGE_SIZE : comment.length)}
                        />
                    )}
                </section>
            </section>
        </section>
    );
}