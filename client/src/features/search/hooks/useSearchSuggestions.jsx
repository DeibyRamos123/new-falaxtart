import { useEffect, useState } from 'react';
import { getSuggestions } from '../services/search.api';

const EMPTY = { users: [], publications: [] };
const MIN_LENGTH = 2;

export function useSearchSuggestions(query) {
    const [suggestions, setSuggestions] = useState(EMPTY);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const q = query.trim();

        if (q.length < MIN_LENGTH) {
            setSuggestions(EMPTY);
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        setLoading(true);

        const timer = setTimeout(async () => {
            try {
                const { data } = await getSuggestions(q, controller.signal);
                setSuggestions(data);
                setLoading(false);
            } catch (error) {
                if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') return;
                setSuggestions(EMPTY);
                setLoading(false);
            }
        }, 300);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query]);

    return { suggestions, loading };
}