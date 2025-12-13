import { apiService } from './apiService';

export const membershipService = {
    
    // CRUD básico
    getAllMemberships: () => apiService.get('/membresias/'),
    getMembershipById: (id) => apiService.get(`/membresias/${id}/`),
    createMembership: (data) => apiService.post('/membresias/', data),
    updateMembership: (id, data) => apiService.put(`/membresias/${id}/`, data), // O patch
    deleteMembership: (id) => apiService.delete(`/membresias/${id}/`),

    // Asignar items
    addServiceToMembership: (data) => apiService.post('/membresias-servicios/', data),
    removeServiceFromMembership: (relationId) => apiService.delete(`/membresias-servicios/${relationId}/`),

    addProductToMembership: (data) => apiService.post('/membresias-productos/', data),
    removeProductFromMembership: (relationId) => apiService.delete(`/membresias-productos/${relationId}/`),
};
