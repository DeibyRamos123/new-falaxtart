import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { updateUserInfo } from '../../../services/usuarios.api';

const defaultImg = 'https://i.pinimg.com/736x/7c/ee/6f/7cee6fa507169843e3430a90dd5377d4.jpg';
const defaultCover = 'https://i.pinimg.com/736x/15/e7/5d/15e75d82a96502ff9a8012a8d3cf7011.jpg';

export function useUpdateProfile(username, name, img, coverImg, biography, setModalState) {
    const { register, handleSubmit, setValue } = useForm();

    const [previewProfile, setPreviewProfile] = useState(img || defaultImg);
    const [previewCover, setPreviewCover] = useState(coverImg || defaultCover);

    // cropped files waiting to be uploaded
    const [avatarFile, setAvatarFile] = useState(null);
    const [coverFile, setCoverFile] = useState(null);

    useEffect(() => {
        if (name !== undefined) setValue('first_name', name);
        if (biography !== undefined) setValue('biography', biography);
        setPreviewProfile(img || defaultImg);
        setPreviewCover(coverImg || defaultCover);
    }, [username, name, biography, img, coverImg, setValue]);

    const applyCroppedImage = (type, file) => {
        const url = URL.createObjectURL(file);
        if (type === 'avatar') {
            setAvatarFile(file);
            setPreviewProfile(url);
        } else {
            setCoverFile(file);
            setPreviewCover(url);
        }
    };

    const onSubmit = handleSubmit(async (data) => {
        try {
            const token = localStorage.getItem('access_token');

            const formData = new FormData();
            formData.append('first_name', data.first_name);
            formData.append('biography', data.biography);

            if (avatarFile) formData.append('avatar', avatarFile);
            if (coverFile) formData.append('cover', coverFile);

            await updateUserInfo(formData, token);

            setModalState(false);
            window.location.reload();
        } catch (error) {
            console.error('error al hacer la solicitud', error);
        }
    });

    return { previewProfile, previewCover, onSubmit, register, applyCroppedImage };
}