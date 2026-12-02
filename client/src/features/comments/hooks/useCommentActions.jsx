import { updateComment, deleteComment } from '../services/comments.api';

export function useCommentActions(setComments) {
    // only the request: the list is updated after the animation ends
    const requestDelete = (id) => deleteComment(id);

    const removeFromList = (id) =>
        setComments((prev) => prev.filter((c) => c.id !== id));

    const update = async (id, contenido) => {
        const { data } = await updateComment(id, contenido);
        setComments((prev) => prev.map((c) => (c.id === id ? data : c)));
    };

    return { requestDelete, removeFromList, update };
}