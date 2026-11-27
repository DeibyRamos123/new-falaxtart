import { useCallback, useEffect, useRef, useState } from 'react';

export default function useToast(duration = 3000) {
    const [toast, setToast] = useState(null); // { message, type }
    const timeoutRef = useRef(null);

    const showToast = useCallback((message, type = 'success') => {
        clearTimeout(timeoutRef.current);
        setToast({ message, type });
        timeoutRef.current = setTimeout(() => setToast(null), duration);
    }, [duration]);

    useEffect(() => {
        return () => clearTimeout(timeoutRef.current);
    }, []);

    return { toast, showToast };
}