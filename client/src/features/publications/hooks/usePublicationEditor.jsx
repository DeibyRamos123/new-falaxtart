import { useEffect, useRef, useState } from 'react';
import { updatePublication } from '../services/publications.api';
import useToast from '../../../hooks/useToast';
import { banFromError } from '../../../utils/ban';

export default function usePublicationEditor(publication, publicationId) {
    const { toast, showToast } = useToast();
    const fileInputRef = useRef(null);

    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({ title: '', description: '' });
    const [currentPublication, setCurrentPublication] = useState(null);

    const [newImage, setNewImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    // sync when the publication is loaded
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

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const openFilePicker = () => fileInputRef.current?.click();

    const resetImage = () => {
        setNewImage(null);
        setImagePreview(null);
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

    const startEditing = () => setIsEditing(true);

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
            const res = await updatePublication(publicationId, data);
            setCurrentPublication(res.data);
            resetImage();
            setIsEditing(false);
            showToast('Update successful');
        } catch (err) {
            if (banFromError(err)) {
                showToast("You're banned and can't edit publications", 'error');
                return;
            }
            setError('Could not update the publication');
            showToast('Could not update the publication', 'error');
        } finally {
            setSaving(false);
        }
    };

    return {
        // data
        currentPublication,
        formData,
        imagePreview,
        // ui state
        isEditing,
        saving,
        error,
        toast,
        fileInputRef,
        // actions
        handleChange,
        handleImageChange,
        openFilePicker,
        startEditing,
        handleCancel,
        handleSave,
    };
}