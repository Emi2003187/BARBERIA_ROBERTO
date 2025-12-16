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

    // --- SUSCRIPCIONES (Usuario Final) ---

    /**
     * Obtiene la suscripción del usuario.
     * Al ser un filtro ?usuario=ID, la API suele devolver un Array.
     */
    getUserSubscription: (userId) => apiService.get(`/usuarios-membresias/?usuario=${userId}`),

    /**
     * Crea una nueva suscripción.
     * Payload: { usuario_id, membresia_id, fecha_inicio, estado: 'ACTIVA' }
     */
    subscribeUser: (data) => apiService.post('/usuarios-membresias/', data),

    /**
     * Cancela (o actualiza) una suscripción.
     */
    updateSubscriptionStatus: (subscriptionId, status) => {
        return apiService.patch(`/usuarios-membresias/${subscriptionId}/`, { estado: status });
    },
};
