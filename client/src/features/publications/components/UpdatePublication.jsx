import { useParams } from 'react-router-dom'
import '../styles/updatePub.css'
import '../../../styles/loading.css';
import cargando from '../../../assets/images/loading.gif';
import { useIsDifferentUser } from '../../profile/hooks/useIsDifferentUser';
import usePublicationData from '../hooks/usePublicationData';
import usePublicationEditor from '../hooks/usePublicationEditor';
import PublicationButtons from './PublicationButtons';
import PublicationImage from './PublicationImage';
import PublicationComments from '../../comments/components/PublicationComments';
import { BACKEND_URL } from '../../../services/config';
import { PublicationUserInformation } from './PublicationUserInformation';
import Toast from '../../../components/ui/Toast';
import { getImageUrl } from '../../../utils/image';
import { useAuth } from '../../auth/useAuth';
import LikeButton from './LikeButton';

export function UpdatePublication() {

    const params = useParams();
    const { publication, publicationUser, loadingPublication } = usePublicationData(params);
    const isDifferentUser = useIsDifferentUser(publicationUser?.id);

    const {
        currentPublication,
        formData,
        imagePreview,
        isEditing,
        saving,
        error,
        toast,
        fileInputRef,
        handleChange,
        handleImageChange,
        openFilePicker,
        startEditing,
        handleCancel,
        handleSave,
    } = usePublicationEditor(publication, params.id);



    if (loadingPublication || isDifferentUser === null || !currentPublication) {
        return (
            <div className="loading-screen">
                <img src={cargando} className="loading-screen__spinner" alt="loading..." />
            </div>
        )
    }

    const user_avatar = getImageUrl(publicationUser.avatar);

    return (
        <section className="publication-section">
            <Toast toast={toast} />

            <div className="publication">
                <PublicationImage
                    publication={currentPublication}
                    imagePreview={imagePreview}
                    isEditing={isEditing}
                    fileInputRef={fileInputRef}
                    onPickImage={openFilePicker}
                    onImageChange={handleImageChange}
                />

                <PublicationUserInformation
                    userAvatar={user_avatar}
                    publicationUser={publicationUser}
                    createdAt={currentPublication.created_at}
                />

                <div className="publication-text-context">
                    <div className="publication-title-button">
                        {isEditing ? (
                            <input
                                className="publication-title publication-title--edit"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                maxLength={25}
                                placeholder="Title"
                            />
                        ) : (
                            <h2 className="publication-title">{currentPublication.title}</h2>
                        )}

                        <LikeButton
                            publicationId={currentPublication.id}
                            liked={currentPublication.liked_by_me}
                            likesCount={currentPublication.likes_count}
                        />

                        <PublicationButtons
                            isDifferentUser={isDifferentUser}
                            isEditing={isEditing}
                            saving={saving}
                            onEdit={startEditing}
                            onCancel={handleCancel}
                            onSave={handleSave}
                        />
                    </div>

                    {isEditing ? (
                        <textarea
                            className="publication-description publication-description--edit"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={4}
                            placeholder="Description"
                        />
                    ) : (
                        <p className="publication-description">{currentPublication.description}</p>
                    )}



                    {error && <p className="publication-error">{error}</p>}
                </div>
            </div>

            <PublicationComments
                user_avatar={user_avatar}
                publicationUser={publicationUser}
            />
        </section>
    )
}