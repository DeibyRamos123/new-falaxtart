import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShieldHalved, faScrewdriverWrench } from '@fortawesome/free-solid-svg-icons';

const ROLES = {
    admin: { icon: faShieldHalved, color: '#e5484d', label: 'Admin' },
    staff: { icon: faScrewdriverWrench, color: '#3b82f6', label: 'Staff' },
};

export default function RoleBadge({ role }) {
    const data = ROLES[role];
    if (!data) return null; // regular users have no icon

    return <FontAwesomeIcon icon={data.icon} color={data.color} title={data.label} aria-label={data.label} />;
}