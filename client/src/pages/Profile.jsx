
import { ProfileCard } from '../features/profile/components/ProfileCard';
import '../features/profile/styles/ProfilePage.css'
import { PublicationCard } from '../features/publications/components/PublicationCard';
import { Link, useParams } from 'react-router-dom';
import cargando from '../assets/images/loading.gif';
import { useProfileData } from '../features/profile/hooks/useProfileData';
import { useIsDifferentUser } from '../features/profile/hooks/useIsDifferentUser';
import { getImageUrl } from '../utils/image';
import Toast from '../components/ui/Toast';
import { useManagePublications } from '../features/profile/hooks/useManagePublications';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../features/auth/useAuth';
import ConfirmModal from '../components/ui/ConfirmModal';

export function Profile() {
  const { username } = useParams();
  const { usuario, publicaciones, loading, error, reload } = useProfileData(username);
  const isDifferentUser = useIsDifferentUser(usuario?.id);

  const { user } = useAuth();
  const isOwner = !!user && !!usuario && user.id === usuario.id;

  const {
    items, managing, pendingId, removingId, deleting, toast,
    toggleManaging, askDelete, cancelDelete, confirmDelete,
  } = useManagePublications(publicaciones);


  if (loading) {
    return (
      <div className="loading-screen">
        <img src={cargando} className="loading-screen__spinner" alt="loading..." />
      </div>
    );
  }

  if (error) {
    const notFound = error.response?.status === 404;
    return (
      <p style={{ color: '#fff', padding: 24, textAlign: 'center' }}>
        {notFound ? 'This profile is not available.' : 'Ocurrió un error al cargar el perfil.'}
      </p>
    );
  }


  const profileImg = usuario?.avatar ? getImageUrl(usuario.avatar) : null;
  const coverImg = usuario?.cover ? getImageUrl(usuario.cover) : null;

  const hexToRgba = (hex, opacity) => {
    let r = parseInt(hex.slice(1, 3), 16);
    let g = parseInt(hex.slice(3, 5), 16);
    let b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  const glowColor = hexToRgba(usuario.background_divs, 0.3);

  if (isOwner && usuario.ban?.permanent) {
    return (
      <section className="banned-screen">
        <h2>Your account has been banned permanently</h2>
      </section>
    );
  }


  return (
    <>
      <Toast toast={toast} />

      <section className="profile-section">
        <ProfileCard
          userID={usuario.id}
          username={usuario.username}
          biography={usuario.biography}
          role={usuario.role}
          img={profileImg}
          coverImg={coverImg}
          name={usuario.first_name}
          currentUser={!isOwner}
          premium={usuario.premium}
          colorTheme={usuario.color_theme}
          bgTheme={usuario.background}
          bgDivsTheme={usuario.background_divs}
          glowColor={glowColor}
          params={usuario.id}
          managing={isOwner && managing}
          onToggleManaging={toggleManaging}
          blockedByMe={usuario.blocked_by_me}
          onBlockChange={reload}
        />
      </section>

      <section
        className="publications-section"
        style={{
          backgroundImage: `
        linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)),
        linear-gradient(to bottom, ${usuario.background_divs} 58%, ${usuario.background} 92%)
        `,
          backgroundAttachment: 'fixed',
          border: `1px solid ${usuario.background_divs}`,
          boxShadow: `0 0 20px ${glowColor}`,
        }}
      >
        {items.length > 0 ? (
          items.map((publicacion) => (
            <div
              key={publicacion.id}
              className={`publication-item ${removingId === publicacion.id ? 'publication-item--removing' : ''}`}
            >
              <Link
                to={`/update-publication/${publicacion.id}`}
                className="publication-link"
                onClick={(e) => managing && e.preventDefault()}
              >
                <PublicationCard
                  variant="profile"
                  publicationId={publicacion.id}
                  content={getImageUrl(publicacion.content)}
                  title={publicacion.title}
                  avatar={profileImg}
                  username={usuario.username}
                  platform={publicacion.platform_publication}
                  tag={publicacion.tag2}
                  colorTheme={publicacion.usuario.color_theme}
                  liked={publicacion.liked_by_me}
                  likesCount={publicacion.likes_count}
                />
              </Link>

              {managing && (
                <button
                  type="button"
                  className="publication-item__delete-btn"
                  onClick={() => askDelete(publicacion.id)}
                  aria-label="Eliminar publicación"
                  title="Eliminar publicación"
                >
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              )}
            </div>
          ))
        ) : (
          <p> No publications yet :(</p>
        )}
      </section>
      <ConfirmModal
        open={pendingId !== null}
        message="¿Está seguro que desea eliminar esta publicación?"
        confirmText="Aceptar"
        cancelText="Cancelar"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </>
  );

}
