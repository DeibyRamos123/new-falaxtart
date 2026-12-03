import { useEffect, useState } from 'react';

export function useModerationList(fetcher, query, page) {
    const [data, setData] = useState({ results: [], count: 0, pages: 1 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(false);

        fetcher({ q: query, page }, controller.signal)
            .then(({ data }) => { setData(data); setLoading(false); })
            .catch((err) => {
                if (err.code === 'ERR_CANCELED') return;
                setError(true);
                setLoading(false);
            });

        return () => controller.abort();
    }, [fetcher, query, page]);

    const updateItem = (updated) =>
        setData((prev) => ({ ...prev, results: prev.results.map((i) => (i.id === updated.id ? updated : i)) }));

    const removeItem = (id) =>
        setData((prev) => ({ ...prev, results: prev.results.filter((i) => i.id !== id), count: prev.count - 1 }));

    return { ...data, loading, error, updateItem, removeItem };
}