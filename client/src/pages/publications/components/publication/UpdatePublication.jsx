import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import '../../../../styles/updatePub.css'
import '../../../../styles/loading.css';
import cargando from '../../../../assets/loading.gif';
import { useIsDifferentUser } from '../../../../hooks/useIsDifferentUser';
import usePublicationData from '../../../../hooks/usePublicationData';
import PublicationButtons from './PublicationButtons';
import PublicationComments from '../comments/PublicationComments';
import { BACKEND_URL } from '../../../../services/config';
import { PublicationUserInformation } from './PublicationUserInformation';
import { updatePublication } from '../../../../services/publications.api';  // adjust the path
import useToast from '../../../../hooks/useToast';
import Toast from '../../../../components/ui/Toast';

export function UpdatePublication() {
    const params = useParams();
    const { publication, publicationUser, loadingPublication } = usePublicationData(params);
    const isDifferentUser = useIsDifferentUser(publicationUser?.id);
    const { toast, showToast } = useToast();

    const fileInputRef = useRef(null);

    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({ title: '', description: '' });
    const [currentPublication, setCurrentPublication] = useState(null);

    // new image selected by the user
    const [newImage, setNewImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    useEffect(() => {
        if (publication) {
            setCurrentPublication(publication);
            setFormData({
                title: publication.title,
                description: publication.description ?? '',
            });
        }
    }, [publication]);

    // free the memory of the preview URL
    useEffect(() => {
        return () => {
            if (imagePreview) URL.revokeObjectURL(imagePreview);
        };
    }, [imagePreview]);

    if (loadingPublication || isDifferentUser === null || !currentPublication) {
        return (
            <div className="loading-screen">
                <img src={cargando} className="loading-screen__spinner" alt="loading..." />
            </div>
        )
    }

    const user_avatar = `${BACKEND_URL}/${publicationUser.avatar}`;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setError('Please select a valid image');
            return;
        }

        setError('');
        setNewImage(file);
        setImagePreview(URL.createObjectURL(file));
        e.target.value = ''; // lets you choose the same file again
    };

    const resetImage = () => {
        setNewImage(null);
        setImagePreview(null);
    };

    const handleCancel = () => {
        setFormData({
            title: currentPublication.title,
            description: currentPublication.description ?? '',
        });
        resetImage();
        setError('');
        setIsEditing(false);
    };

    const handleSave = async () => {
        if (!formData.title.trim()) {
            setError('The title cannot be empty');
            return;
        }

        const data = new FormData();
        data.append('title', formData.title);
        data.append('description', formData.description);
        if (newImage) data.append('content', newImage);

        try {
            setSaving(true);
            setError('');
            const res = await updatePublication(params.id, data);
            setCurrentPublication(res.data);
            resetImage();
            setIsEditing(false);
            showToast('Update successful');
        } catch (err) {
            setError('Could not update the publication');
            showToast('Could not update the publication', 'error');
        } finally {
            setSaving(false);
        }
    };

    const imageSrc = imagePreview || `${BACKEND_URL}/${currentPublication.content}`;

    return (
        <section className="publication-section">
            <Toast toast={toast}/>
            <div className="publication">
                <div className="publication-image-container">
                    <img
                        src={imageSrc}
                        alt={currentPublication.title}
                        className="publication-image-container__publication-img"
                    />

                    {isEditing && (
                        <>
                            <button
                                type="button"
                                className="publication-image-container__edit-btn"
                                onClick={() => fileInputRef.current.click()}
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
                                onChange={handleImageChange}
                                style={{ display: 'none' }}
                            />
                        </>
                    )}
                </div>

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

                        <PublicationButtons
                            isDifferentUser={isDifferentUser}
                            isEditing={isEditing}
                            saving={saving}
                            onEdit={() => setIsEditing(true)}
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