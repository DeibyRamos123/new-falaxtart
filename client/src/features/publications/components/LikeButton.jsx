import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHeart } from '@fortawesome/free-solid-svg-icons';
import { useLike } from '../hooks/useLike';
import '../styles/likeButton.css';

export default function LikeButton({ publicationId, liked, likesCount }) {
    const { liked: isLiked, count, toggle } = useLike({
        publicationId,
        initialLiked: liked,
        initialCount: likesCount,
    });

    return (
        <button
            type="button"
            className={`like-btn ${isLiked ? 'like-btn--active' : ''}`}
            onClick={toggle}
            aria-pressed={isLiked}
            aria-label={isLiked ? 'Remove like' : 'Like'}
        >
            <FontAwesomeIcon icon={faHeart} className="like-btn__icon" />
            <span className="like-btn__count">{count}</span>
        </button>
    );
}