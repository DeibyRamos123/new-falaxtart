import { useEffect, useState } from 'react';
import { getPrivacy, updatePrivacy } from '../services/account.api';
import useToast from '../../../hooks/useToast';

export function usePrivacy() {
    const { toast, showToast } = useToast();
    const [settings, setSettings] = useState(null);

    useEffect(() => {
        getPrivacy()
            .then(({ data }) => setSettings(data))
            .catch(() => showToast('Could not load your privacy settings', 'error'));
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const toggle = async (field) => {
        const next = !settings[field];
        setSettings((prev) => ({ ...prev, [field]: next })); // the switch moves immediately

        try {
            await updatePrivacy({ [field]: next });
            showToast('Saved');
        } catch {
            setSettings((prev) => ({ ...prev, [field]: !next })); // undo if the server failed
            showToast('Could not save the change', 'error');
        }
    };

    return { settings, toggle, toast };
}