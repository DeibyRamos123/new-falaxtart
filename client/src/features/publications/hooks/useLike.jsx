import { useEffect, useRef, useState } from 'react';
import { likePublication, unlikePublication } from '../services/publications.api';
import { useRequireLogin } from '../../auth/hooks/useRequireLogin';
import { banFromError } from '../../../utils/ban';

export function useLike({ publicationId, initialLiked, initialCount }) {
    const requireLogin = useRequireLogin();
    const [liked, setLiked] = useState(!!initialLiked);
    const [count, setCount] = useState(initialCount ?? 0);
    const busy = useRef(false);

    // keep it in sync if the publication data is reloaded
    useEffect(() => {
        setLiked(!!initialLiked);
        setCount(initialCount ?? 0);
    }, [publicationId, initialLiked, initialCount]);

    const toggle = async (e) => {
        // the card may be inside a <Link>: the heart must not open the publication
        e?.preventDefault();
        e?.stopPropagation();

        if (!requireLogin() || busy.current) return;
        busy.current = true;

        const next = !liked;
        setLiked(next);
        setCount((c) => Math.max(0, c + (next ? 1 : -1)));

        try {
            const { data } = next
                ? await likePublication(publicationId)
                : await unlikePublication(publicationId);
            setLiked(data.liked);
            setCount(data.likes_count);
        } catch (error) {
            setLiked(!next);                                        // undo
            setCount((c) => Math.max(0, c + (next ? -1 : 1)));
            if (banFromError(error)) onBlocked?.();
        } finally {
            busy.current = false;
        }
    };

    return { liked, count, toggle };
}