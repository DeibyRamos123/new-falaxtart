import { BACKEND_URL } from '../services/config';

export const getImageUrl = (path) => {
    if (!path) return '';
    return path.startsWith('http') ? path : `${BACKEND_URL}/${path}`;
};