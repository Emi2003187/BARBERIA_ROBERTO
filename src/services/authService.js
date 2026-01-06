const NGROK_URL = 'https://praedial-noemi-hyperparasitic.ngrok-free.dev';

export const authService = {
    /**
     * Intenta iniciar sesión en el backend.
     * @param {string} username 
     * @param {string} password 
     * @returns {Promise<object>} La respuesta completa del backend (token y datos de usuario).
     */
    login: async (username, password) => {
        const loginUrl = `${NGROK_URL}/api/auth/login/`;

        const response = await fetch(loginUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true' // Header clave de ngrok
            },
            body: JSON.stringify({ username, password })
        });

        // Obtenemos los datos de la respuesta (sea éxito o error)
        const data = await response.json();

        if (!response.ok) {
            // Si la respuesta no fue 2xx, lanzamos un error
            const errorMsg = data.non_field_errors 
                ? data.non_field_errors[0] // "Unable to log in..."
                : 'Ocurrió un error inesperado en el login.';
            throw new Error(errorMsg);
        }

        // Si todo OK, devolvemos el objeto completo: { token: "...", id: ..., ... }
        return data;
    },

    /**
     * Registra un nuevo usuario en el backend.
     * @param {object} registerData - Los datos del formulario de registro.
     * @returns {Promise<object>} La respuesta con los detalles del usuario creado.
     */
    register: async (registerData) => {
        // Mapea los nombres del formulario a los nombres de la API
        const apiBody = {
            username: registerData.username,
            password: registerData.password,
            codigo: registerData.code,
            nombres: registerData.nombres,
            apellidos: registerData.apellidos,
            correo: registerData.correo,
        };

        const registerUrl = `${NGROK_URL}/api/usuarios/registro/`;

        const response = await fetch(registerUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify(apiBody)
        });

        const data = await response.json();

        if (!response.ok) {
            // Intenta encontrar un mensaje de error legible
            const errorMsg = data.detail || data.codigo?.[0] || data.username?.[0] || data.correo?.[0] || 'Ocurrió un error en el registro.';
            throw new Error(errorMsg);
        }

        // Devuelve el objeto de respuesta exitosa (ej. { detail: "...", usuario: {...} })
        return data;
    },

    // Solicitar reseteo de contraseña
    requestPasswordReset: async (email) => {
        const url = `${NGROK_URL}/api/users/password-reset/request/`;
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.detail || data.email?.[0] || 'Error al solicitar el restablecimiento.');
        }
        return data;
    },

    // Confirmar reseteo de contraseña
    confirmPasswordReset: async (email, token, newPassword) => {
        const url = `${NGROK_URL}/api/users/password-reset/confirm/`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            // El backend espera el token y la nueva contraseña
            body: JSON.stringify({email: email, token, new_password: newPassword }) 
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.detail || data.token?.[0] || data.password?.[0] || 'Error al restablecer la contraseña.');
        }
        return data;
    },

    getCurrentUser: async () => {
        const token = localStorage.getItem('token');
        const url = `${NGROK_URL}/api/me/`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true',
                'Authorization': `Token ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('No se pudo obtener la información del usuario.');
        }
        return await response.json();
    }

};