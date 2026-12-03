import { useState } from 'react'
import '../styles/ProfileCard.css'
import { useAuth } from '../../auth/useAuth';
import { ProfileButtons } from '../components/ProfileButtons';
import { EditProfileModal } from '../components/EditProfileModal';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCrown } from '@fortawesome/free-solid-svg-icons';
import FollowCount from '../../follows/components/FollowCount';
import useFollows from '../../follows/hooks/useFollows';
import RoleBadge from './RoleBadge';
import FollowListModal from '../../follows/components/FollowListModal';
import { useRequireLogin } from '../../auth/hooks/useRequireLogin';
import SafeImage from '../../../components/ui/SafeImage';
import { DEFAULT_COVER, DEFAULT_AVATAR } from '../../../utils/defaults';
import ProfileMoreMenu from '../../safety/components/ProfileMoreMenu';

export function ProfileCard({ username, img, coverImg, biography, name, currentUser, premium, colorTheme, bgTheme, bgDivsTheme, glowColor, userID, params, managing, onToggleManaging, role, blockedByMe, onBlockChange }) {


    const [modalState, setModalState] = useState(false);
    const { accessToken, user } = useAuth();
    const requireLogin = useRequireLogin();
    const { handleFollow, siguiendo, handleUnfollow, isLoading, fCount, followingCount } = useFollows(user?.id, userID);
    const [followModal, setFollowModal] = useState({ open: false, tab: 'followers' });

    const onFollow = () => requireLogin() && handleFollow();
    const onUnfollow = () => requireLogin() && handleUnfollow();

    const onClick = () => setModalState(true);

    const colorCondition = { color: bgDivsTheme == '#ffffff' && bgTheme == '#ffffff' || bgDivsTheme == '#ffffff' || bgTheme == '#ffffff' ? '#000000' : '#ffffff' }

    const borderCondition = {
        color: bgDivsTheme == '#ffffff' && bgTheme == '#ffffff' || bgDivsTheme == '#ffffff' || bgTheme == '#ffffff' ? '#000000' : '#ffffff',
        borderColor: bgDivsTheme == '#ffffff' && bgTheme == '#ffffff' || bgDivsTheme == '#ffffff' || bgTheme == '#ffffff' ? '#000000' : '#ffffff'
    }


    return (
        <section className="profile-info" style={{
            backgroundImage: `
            linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)),
            linear-gradient(to bottom, ${bgDivsTheme} 58%, ${bgTheme} 92%)
            `,
            border: `1px solid ${bgDivsTheme}`,
            boxShadow: `0 0 20px ${glowColor}`,
        }}>
            <div className="profile-info__cover">
                <SafeImage src={coverImg} fallback={DEFAULT_COVER} alt="cover" className="profile-info__cover-img" />
            </div>
            <div className="profile-info__user-info">
                <div className="profile-info__user-info-img-text">
                    <SafeImage src={img} alt="profile" style={{ borderColor: colorTheme }} className="profile-info__user-img" />
                    <div className="profile-info__user-text">
                        <div className="profile-info__user-text__name-section">
                            <h3 style={colorCondition} className={`profile-info__name`}>{name ? name : 'John'}</h3>
                            {premium && <FontAwesomeIcon icon={faCrown} color='#5D3FD3' />}
                            <RoleBadge role={role} />
                        </div>
                        <h4 style={colorCondition} className='profile-info__username'>{username ? `@${username}` : '@JohnDoe'}</h4>
                        <h4 style={colorCondition}>{biography ? biography : 'Hi im new in falaxart :D'}</h4>

                        <FollowCount
                            colorCondition={colorCondition}
                            fCount={fCount}
                            followingCount={followingCount}
                            onOpen={(tab) => setFollowModal({ open: true, tab })}
                        />

                    </div>
                </div>
                <ProfileButtons
                    userProfileID={userID}
                    currentUser={currentUser}
                    params={params}
                    onClick={onClick}
                    handleFollow={onFollow}
                    siguiendo={siguiendo}
                    handleUnfollow={onUnfollow}
                    isLoading={isLoading}
                    accessToken={accessToken}
                    borderCondition={borderCondition}
                    managing={managing}
                    onToggleManage={onToggleManaging}
                />

                {currentUser && (
                    <ProfileMoreMenu
                        userId={userID}
                        username={username}
                        blockedByMe={blockedByMe}
                        onBlockChange={onBlockChange}
                    />
                )}
            </div>
            {!currentUser && (
                <EditProfileModal
                    username={username}
                    img={img}
                    coverImg={coverImg}
                    biography={biography}
                    name={name}
                    modalState={modalState}
                    setModalState={setModalState}
                    colorTheme={colorTheme}
                    bgDivsTheme={bgDivsTheme}
                    gradientTheme={bgTheme}
                />
            )}

            {followModal.open && (
                <FollowListModal
                    username={username}
                    initialTab={followModal.tab}
                    onClose={() => setFollowModal((prev) => ({ ...prev, open: false }))}
                />
            )}
        </section>
    )
}
