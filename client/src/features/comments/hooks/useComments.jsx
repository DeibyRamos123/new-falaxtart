import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../auth/useAuth';
import { createComment, getComments } from '../services/comments.api';
import useToast from '../../../hooks/useToast';
import { isCommentBan } from '../../../utils/ban';

export default function useComments(params) {
    const { register, handleSubmit, reset } = useForm();
    const { user } = useAuth();
    const [comment, setComment] = useState([]);   // renamed so it matches PublicationComments
    const [loadingComment, setLoadingComment] = useState(true);
    const { toast, showToast } = useToast();

    const loadComments = useCallback(async () => {
        try {
            const response = await getComments(params.id);
            setComment(response.data);
        } catch (err) {
            console.error('error al cargar el contenido', err);
        } finally {
            setLoadingComment(false);
        }
    }, [params.id]);

    const onSubmitComment = handleSubmit(async (data) => {
        const contenido = (data.contenido || '').trim();
        if (!contenido) return;   // don't send empty comments

        try {
            const formData = new FormData();
            formData.append('publication', params.id);
            formData.append('contenido', contenido);
            // "usuario" is not sent: the backend uses request.user

            await createComment(formData);
            reset();
            await loadComments();   // the list comes back complete, with the nested user
        } catch (err) {
            if (isCommentBan(err)) {
                reset();
                showToast('You are banned from the comments', 'error');
                return;
            }
            console.error('Error al subir el comentario', err);
        }
    });

    useEffect(() => {
        loadComments();
    }, [loadComments]);

    return { register, comment, setComment, loadingComment, onSubmitComment, toast };
}