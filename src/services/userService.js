import { apiService } from './apiService';

/**
 * Define todos los endpoints relacionados con usuarios/perfiles.
 */
export const userService = {

    /**
     * Obtiene la lista completa de todos los usuarios/perfiles.
     * @returns {Promise<Array>} Un array de objetos de usuario.
     */
    getAllUsers: () => {
        return apiService.get('/usuarios/');
    },

    // Obtiene la lista completa de todos los perfiles de cliente.
    getAllUserProfiles: () => {
        return apiService.get('/perfiles-clientes/');
    },

    getUserById: (userId) => {
        return apiService.get(`/usuarios/${userId}/`);
    },

    getProfileByUserId: (userId) => {
        return apiService.get(`/perfiles-clientes/?usuario=${userId}`);
    },

    // Actualiza el recurso de Usuario (username, rol, password, correo)
    updateCoreUser: (userId, coreData) => {
        return apiService.patch(`/usuarios/${userId}/`, coreData);
    },

    createClientProfile: (data) => {
        return apiService.post('/perfiles-clientes/', data);
    },

    // Actualiza el recurso de Perfil (telefono, direccion, etc.)
    updateUserProfile: (profileId, profileData) => {
        return apiService.patch(`/perfiles-clientes/${profileId}/`, profileData);
    },

    createUser: (userData) => {
        return apiService.post('/usuarios/registro/', userData);
    },

    updateUserImage: (userId, imageFile) => {
        // Creamos un objeto FormData
        const formData = new FormData();
        formData.append('imagen', imageFile);
        // Enviamos al endpoint de /usuarios/
        return apiService.patch(`/usuarios/${userId}/`, formData);
    },

    deleteUser: (coreUserId) => {
        return apiService.delete(`/usuarios/${coreUserId}/`);
    },

    // BARBEROS 

    /**
     * Obtiene el perfil completo de un barbero por su ID de PERFIL.
     */
    getBarberById: (profileId) => {
        return apiService.get(`/perfiles-barberos/${profileId}/`);
    },

    /**
     * Crea un perfil de barbero nuevo.
     * @param {object} data - { usuario_id, telefono, especialidad, ... }
     */
    createBarberProfile: (data) => {
        return apiService.post('/perfiles-barberos/', data);
    },

    /**
     * Actualiza datos del perfil de barbero.
     */
    updateBarberProfile: (profileId, data) => {
        return apiService.patch(`/perfiles-barberos/${profileId}/`, data);
    },

    // GESTIÓN DE CÓDIGOS DE REGISTRO

    /**
     * Obtiene la lista de todos los códigos generados.
     */
    getAllRegistrationCodes: () => {
        return apiService.get('/codigos-registro/');
    },

    /**
     * Genera un nuevo código aleatorio.
     * Petición POST vacía.
     */
    generateRegistrationCode: () => {
        return apiService.post('/codigos/generar/', {});
    }
};