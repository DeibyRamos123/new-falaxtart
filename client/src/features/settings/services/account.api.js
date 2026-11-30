
import axios from 'axios'
import { setAuthInterceptor } from '../../../services/setAuthInterceptor.api';

// CAMBIA ESTO
const MOBILE_DEBUG = false;

// TU IP LOCAL
const LOCAL_IP = "192.168.1.39";

// URL BASE
const BASE_URL = MOBILE_DEBUG
    ? `http://${LOCAL_IP}:8000/falaxart/api/account/v1/`
    : 'http://localhost:8000/falaxart/api/account/v1/';

const accountApi = axios.create({
    baseURL: BASE_URL
})

setAuthInterceptor(accountApi);

export const changePassword = (data) => accountApi.post('change-password/', data);
export const getSessions = () => accountApi.get('sessions/');
export const closeSessionRequest = (id) => accountApi.delete(`sessions/${id}/`);
export const closeOtherSessions = () => accountApi.post('sessions/close-others/');
export const logoutRequest = () => accountApi.post('logout/');
export const getPrivacy = () => accountApi.get('privacy/');
export const updatePrivacy = (data) => accountApi.patch('privacy/', data);