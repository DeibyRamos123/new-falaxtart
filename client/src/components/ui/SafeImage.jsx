import { useEffect, useState } from 'react';
import { DEFAULT_AVATAR } from '../../utils/defaults';

export default function SafeImage({ src, fallback = DEFAULT_AVATAR, alt = '', ...props }) {
    const [failed, setFailed] = useState(false);

    useEffect(() => setFailed(false), [src]);

    return (
        <img
            src={!src || failed ? fallback : src}
            alt={alt}
            onError={() => setFailed(true)}
            {...props}
        />
    );
}