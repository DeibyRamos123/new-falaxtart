import { useCallback, useState } from 'react';
import { getSessions, closeSessionRequest, closeOtherSessions } from '../services/account.api';

export function useSessions() {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [closingId, setClosingId] = useState(null); // a session id, or 'others'

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError('');
            const { data } = await getSessions();
            setSessions(data);
        } catch {
            setError('Could not load your sessions');
        } finally {
            setLoading(false);
        }
    }, []);

    const closeSession = async (id) => {
        try {
            setClosingId(id);
            await closeSessionRequest(id);
            setSessions((prev) => prev.filter((s) => s.id !== id));
            return true;
        } catch {
            setError('Could not close the session');
            return false;
        } finally {
            setClosingId(null);
        }
    };

    const closeOthers = async () => {
        try {
            setClosingId('others');
            await closeOtherSessions();
            setSessions((prev) => prev.filter((s) => s.is_current));
        } catch {
            setError('Could not close the other sessions');
        } finally {
            setClosingId(null);
        }
    };

    return { sessions, loading, error, closingId, load, closeSession, closeOthers };
}