import { BACKEND_URL } from '../../../services/config';
import { getImageUrl } from '../../../utils/image';

export default function PublicationImage({
    publication,
    imagePreview,
    isEditing,
    fileInputRef,
    onPickImage,
    onImageChange,
}) {
    const imageSrc = imagePreview || getImageUrl(publication.content);

    return (
        <div className="publication-image-container">
            <img
                src={imageSrc}
                alt={publication.title}
                className="publication-image-container__publication-img"
            />

            {isEditing && (
                <>
                    <button
                        type="button"
                        className="publication-image-container__edit-btn"
                        onClick={onPickImage}
                        aria-label="Change image"
                        title="Change image"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="2"
                            strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                        </svg>
                    </button>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={onImageChange}
                        style={{ display: 'none' }}
                    />
                </>
            )}
        </div>
    );
}