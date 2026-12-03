import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProfileMenu } from '../../../components/ui/ProfileMenu';
import NotificationBell from '../../notifications/components/NotificationBell';
import { useAuth } from '../useAuth';
import { getImageUrl } from '../../../utils/image';
import { getActiveBan } from '../../../utils/ban';
import BanModal from '../../../components/ui/BanModal';

const DEFAULT_AVATAR = 'https://i.pinimg.com/736x/c9/23/cf/c923cfe92ff14e0953c694f3f3df022a.jpg';

export default function UserActions() {
    const { user } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    const [banModal, setBanModal] = useState(null);

    const handleUploadClick = (e) => {
        const ban = getActiveBan(user);
        if (ban) {
            e.preventDefault();      // don't navigate: show the modal instead
            setBanModal(ban);
        }
    };

    return (
        <div className="buttons-auth">
            <Link to="/upload-publication" className="button-upload-work" onClick={handleUploadClick}>Upload</Link>

            {banModal && <BanModal ban={banModal} onClose={() => setBanModal(null)} />}

            <NotificationBell />

            <div
                className="button-profile-info"
                onClick={() => setMenuOpen((prev) => !prev)}
                role="button"
                tabIndex={0}
            >
                <ProfileMenu
                    username={user?.username || 'John Doe'}
                    avatar={user?.avatar ? getImageUrl(user.avatar) : DEFAULT_AVATAR}
                    linkState={menuOpen}
                    id={user?.username || 'undefinded'}
                    setLinkState={setMenuOpen}
                />
            </div>
        </div>
    );
}