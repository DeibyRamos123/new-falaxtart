import { useEffect, useState } from 'react';
import { getFollowLists } from '../services/follows.api'; // adjust the path

export function useFollowLists(username) {
    const [data, setData] = useState({ followers: [], following: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError(null);
                const res = await getFollowLists(username);
                setData(res.data);
            } catch (err) {
                setError(err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [username]);

    return { data, loading, error };
}