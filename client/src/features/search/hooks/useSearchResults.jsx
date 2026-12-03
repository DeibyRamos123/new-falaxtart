import { useEffect, useState } from 'react';
import { getSearchResults } from '../services/search.api';

export function useSearchResults(query) {
    const [data, setData] = useState({ users: [], publications: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (query.length < 2) {
            setData({ users: [], publications: [] });
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        setLoading(true);
        setError(false);

        getSearchResults(query, controller.signal)
            .then(({ data }) => { setData(data); setLoading(false); })
            .catch((err) => {
                if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return;
                setError(true);
                setLoading(false);
            });

        return () => controller.abort();
    }, [query]);

    return { data, loading, error };
}