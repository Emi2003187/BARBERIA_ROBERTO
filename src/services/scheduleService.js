import { apiService } from './apiService';

export const scheduleService = {
    /**
     * Obtiene los días laborales configurados.
     */
    getMySchedule: (barberoProfileId) => {
        return apiService.get(`/disponibilidades-barberos/?barbero=${barberoProfileId}`);
    },

    createWorkDay: (data) => {
        return apiService.post('/disponibilidades-barberos/', data);
    },

    updateWorkDay: (id, data) => {
        return apiService.patch(`/disponibilidades-barberos/${id}/`, data);
    },

    deleteWorkDay: (id) => {
        return apiService.delete(`/disponibilidades-barberos/${id}/`);
    },

    updateBarberProfile: (profileId, data) => {
        // PATCH a /api/perfiles-barberos/{id}/
        return apiService.patch(`/perfiles-barberos/${profileId}/`, data);
    }
};