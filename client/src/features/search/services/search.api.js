import axios from 'axios';
import { setAuthInterceptor } from '../../../services/setAuthInterceptor.api';

const searchApi = axios.create({
    baseURL: 'http://localhost:8000/falaxart/api/search/v1/',
});

setAuthInterceptor(searchApi);

export const getSuggestions = (q, signal) => searchApi.get('suggestions/', { params: { q }, signal });
export const getSearchResults = (q, signal) => searchApi.get('results/', { params: { q }, signal });