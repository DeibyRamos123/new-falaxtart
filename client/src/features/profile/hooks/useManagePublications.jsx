import { useEffect, useState } from 'react';
import { deletePublication } from '../../publications/services/publications.api';
import useToast from '../../../hooks/useToast';

const ANIMATION_MS = 400; // must match the CSS transition

export function useManagePublications(publications) {
    const { toast, showToast } = useToast();

    const [items, setItems] = useState([]);
    const [managing, setManaging] = useState(false);
    const [pendingId, setPendingId] = useState(null);   // publication waiting for confirmation
    const [removingId, setRemovingId] = useState(null); // publication playing the animation
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        setItems(publications ?? []);
    }, [publications]);

    const toggleManaging = () => setManaging((prev) => !prev);
    const askDelete = (id) => setPendingId(id);
    const cancelDelete = () => setPendingId(null);

    const confirmDelete = async () => {
        const id = pendingId;
        try {
            setDeleting(true);
            await deletePublication(id);
            setPendingId(null);
            setRemovingId(id); // starts the shrink animation

            setTimeout(() => {
                setItems((prev) => prev.filter((p) => p.id !== id));
                setRemovingId(null);
            }, ANIMATION_MS);

            showToast('Publicación eliminada');
        } catch (error) {
            setPendingId(null);
            showToast('No se pudo eliminar la publicación', 'error');
        } finally {
            setDeleting(false);
        }
    };

    return {
        items, managing, pendingId, removingId, deleting, toast,
        toggleManaging, askDelete, cancelDelete, confirmDelete,
    };
}