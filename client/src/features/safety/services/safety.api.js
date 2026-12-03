import axios from 'axios';
import { setAuthInterceptor } from '../../../services/setAuthInterceptor.api';

const safetyApi = axios.create({
    baseURL: 'http://localhost:8000/falaxart/api/safety/v1/',
});
setAuthInterceptor(safetyApi);

export const blockUser = (id) => safetyApi.post(`block/${id}/`);
export const unblockUser = (id) => safetyApi.delete(`block/${id}/`);
export const reportUser = (id, reason) => safetyApi.post(`report/${id}/`, { reason });