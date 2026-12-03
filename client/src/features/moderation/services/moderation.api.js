import axios from 'axios';
import { setAuthInterceptor } from '../../../services/setAuthInterceptor.api';

const moderationApi = axios.create({
    baseURL: 'http://localhost:8000/falaxart/api/moderation/v1/',
});
setAuthInterceptor(moderationApi);

export const getModerationUsers = (params, signal) => moderationApi.get('users/', { params, signal });
export const banUser = (id, duration) => moderationApi.post(`users/${id}/ban/`, { duration });
export const commentBanUser = (id, duration) => moderationApi.post(`users/${id}/comment-ban/`, { duration });
export const updateUserAdmin = (id, data) => moderationApi.patch(`users/${id}/`, data);
export const getModerationPublications = (params, signal) => moderationApi.get('publications/', { params, signal });
export const deleteModerationPublication = (id) => moderationApi.delete(`publications/${id}/`);
export const getUserReports = (id) => moderationApi.get(`users/${id}/reports/`);
export const reviewUserReports = (id) => moderationApi.post(`users/${id}/reports/review/`);