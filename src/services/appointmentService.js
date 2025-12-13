import { apiService } from './apiService';

export const appointmentService = {
    // Obtener catálogos
    getAllServices: () => apiService.get('/servicios/'),
    getAllBarbers: () => apiService.get('/perfiles-barberos/'),

    // Obtener disponibilidad
    getAvailability: (barberoId, dateString) => {
        return apiService.get(`/disponibilidad/?barbero=${barberoId}&fecha=${dateString}`)
            .catch(() => {
                console.warn("Endpoint de disponibilidad no listo. Usando simulación.");
                return []; // Retorna vacío por defecto para no romper la UI
            });
    },

    // Crear la cita
    createAppointment: (data) => apiService.post('/citas/', data),

    // Obtener todas las citas
    getAllAppointments: () => {
        return apiService.get('/citas/');
    },

    // Cancelar Cita (Cambio de estado)
    cancelAppointment: (id) => {
        // Enviamos PATCH con el nuevo estado
        return apiService.patch(`/citas/${id}/`, { estado: 'CANCELADA' });
    },

    // Obtener una cita por ID
    getAppointmentById: (id) => {
        return apiService.get(`/citas/${id}/`);
    },
    
    // Actualizar Cita
    updateAppointment: (id, data) => {
        return apiService.patch(`/citas/${id}/`, data);
    },

    // Obtener citas de un barbero
    getAppointmentsByBarber: (barberUserId) => {
        return apiService.get(`/citas/?barbero=${barberUserId}`);
    },

    // Cambiar estado de cita
    updateAppointmentStatus: (id, newStatus) => {
        return apiService.patch(`/citas/${id}/`, { estado: newStatus });
    },
};