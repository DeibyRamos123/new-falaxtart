import { Link } from 'react-router-dom';
import { getImageUrl } from '../../../utils/image';
import { timeAgo } from '../../../utils/timeAgo';
import SafeImage from '../../../components/ui/SafeImage';

function getLink(n) {
    if (n.publication) return `/update-publication/${n.publication.id}`;
    return `/profile/${n.actor.username}`; // follow notifications
}

function getMessage(n) {
    const user = <strong>@{n.actor.username}</strong>;
    const title = <strong>{n.publication?.title}</strong>;

    switch (n.type) {
        case 'publication_uploaded':
            return <>{user} your {title} has been uploaded successfully</>;
        case 'new_publication':
            return <>{user} published {title}</>;
        case 'like':
            return <>{user} liked your publication {title}</>;
        case 'comment':
            return <>{user} commented on your publication {title}</>;
        case 'follow':
        default:
            return <>{user} empezó a seguirte</>;
    }
}

export default function NotificationContent({ notification, className, onClick }) {
    return (
        <Link to={getLink(notification)} className={className} onClick={onClick}>
            <SafeImage src={getImageUrl(notification.actor.avatar)} alt="" className="notif__avatar" />
            <p className="notif__text">
                {getMessage(notification)}
                <span className="notif__time">{timeAgo(notification.created_at)}</span>
            </p>
        </Link>
    );
}