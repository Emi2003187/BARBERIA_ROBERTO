import { apiService } from './apiService';

export const catalogService = {
    getAllServices: () => apiService.get('/servicios/'),
    getAllProducts: () => apiService.get('/productos/'),
};