const BASE_URL = 'https://praedial-noemi-hyperparasitic.ngrok-free.dev/api';

/**
 * Función genérica para manejar todas las peticiones fetch.
 * @param {string} endpoint - El endpoint al que se llamará (ej. '/perfiles-clientes/')
 * @param {object} options - Opciones de Fetch (method, body, headers, etc.)
 */
async function request(endpoint, options = {}) {
    const isFormData = options.body instanceof FormData;
    
    // Configuración por defecto de los headers
    const headers = {
        //'Content-Type': 'application/json',
        'Accept': 'application/json',
        'ngrok-skip-browser-warning': 'true',
        ...options.headers, 
    };

    const token = localStorage.getItem('token');
    if (token) {
        // Lo añade al header.
        headers['Authorization'] = `Token ${token}`;
    }
    
    if (!isFormData) {
        headers['Content-Type'] = 'application/json';
    }

    const config = {
        ...options,
        headers,
    };

    // Construimos la URL completa
    const url = `${BASE_URL}${endpoint}`;

    try {
        const response = await fetch(url, config);

        // Si la respuesta no es OK (ej. 404, 500), lanzamos un error
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            
            // Buscamos un mensaje principal para el error estándar
            const errorMessage = errorData.detail || errorData.message || `Error ${response.status}: ${response.statusText}`;
            
            // Creamos el objeto de error
            const error = new Error(errorMessage);
            
            // Le adjuntamos los datos crudos al error
            error.data = errorData; 
            error.status = response.status;

            throw error;
        }

        // Si la respuesta es 204 (No Content), no hay cuerpo que parsear
        if (response.status === 204) {
            return null;
        }

        // Parseamos la respuesta como JSON
        return await response.json();

    } catch (error) {
        console.error('Error en la petición API:', error);
        throw error; // Relanzamos el error para que el componente lo atrape
    }
}

// Exportamos métodos HTTP simplificados
export const apiService = {
    get: (endpoint) => request(endpoint, { method: 'GET' }),
    
    post: (endpoint, body) => request(endpoint, { 
        method: 'POST', 
        body: body instanceof FormData ? body : JSON.stringify(body) 
    }),
    
    put: (endpoint, body) => request(endpoint, { 
        method: 'PUT', 
        body: body instanceof FormData ? body : JSON.stringify(body) 
    }),
    
    patch: (endpoint, body) => request(endpoint, { 
        method: 'PATCH', 
        body: body instanceof FormData ? body : JSON.stringify(body) 
    }),
    
    delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
};