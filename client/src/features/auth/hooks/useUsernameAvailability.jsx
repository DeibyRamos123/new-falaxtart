import { useEffect, useState } from 'react';
import { checkUsername } from '../../../services/usuarios.api';

// idle | invalid | checking | available | taken | error
export function useUsernameAvailability(username) {
    const [status, setStatus] = useState('idle');

    useEffect(() => {
        const value = (username || '').trim();

        if (!value) { setStatus('idle'); return; }
        if (!/^[\w.@+-]{3,150}$/.test(value)) { setStatus('invalid'); return; }

        setStatus('checking');
        let cancelled = false;

        const timer = setTimeout(async () => {
            try {
                const { data } = await checkUsername(value);
                if (!cancelled) setStatus(data.available ? 'available' : 'taken');
            } catch {
                if (!cancelled) setStatus('error');
            }
        }, 500);

        return () => { cancelled = true; clearTimeout(timer); };
    }, [username]);

    return status;
}