import axios from "axios";
import { setAuthInterceptor } from "../../../services/setAuthInterceptor.api";

// CAMBIA ESTO
const MOBILE_DEBUG = false;

// TU IP LOCAL
const LOCAL_IP = "192.168.1.39";

// URL BASE
const BASE_URL = MOBILE_DEBUG
  ? `http://${LOCAL_IP}:8000/falaxart/api/notifications/v1/`
  : "http://localhost:8000/falaxart/api/notifications/v1/";

const notificationsApi = axios.create({
    baseURL: BASE_URL
});
setAuthInterceptor(notificationsApi);

export const getNotifications = () => notificationsApi.get('notifications/');
export const getUnreadCount = () => notificationsApi.get('notifications/unread-count/');
export const markNotificationsRead = () => notificationsApi.post('notifications/read/');