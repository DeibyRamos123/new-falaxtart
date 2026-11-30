import { Link } from 'react-router-dom';
import '../styles/followCount.css'

export default function FollowCount({ username, fCount, followingCount, colorCondition }) {
    return (
        <div className="follow-count" style={colorCondition}>
            <Link to={`/profile/${username}/follows/followers`} style={colorCondition}>
                <strong>{fCount}</strong> Seguidores
            </Link>
            <Link to={`/profile/${username}/follows/following`} style={colorCondition}>
                <strong>{followingCount}</strong> Siguiendo
            </Link>
        </div>
    );
}