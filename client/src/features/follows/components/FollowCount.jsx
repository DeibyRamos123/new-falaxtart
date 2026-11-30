import '../styles/followCount.css';

export default function FollowCount({ fCount, followingCount, colorCondition, onOpen }) {
    return (
        <div className="follow-count" style={colorCondition}>
            <button
                type="button"
                className="follow-count__btn"
                style={colorCondition}
                onClick={() => onOpen('followers')}
            >
                <strong>{fCount}</strong> Seguidores
            </button>
            <button
                type="button"
                className="follow-count__btn"
                style={colorCondition}
                onClick={() => onOpen('following')}
            >
                <strong>{followingCount}</strong> Siguiendo
            </button>
        </div>
    );
}