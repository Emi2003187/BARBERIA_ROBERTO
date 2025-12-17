const BLACKLIST = [
    'admin', 'root', 'master', 'superuser', 'pendejo', 'baboso', 'idiota', 'imbecil', 'imbécil' ,'tonto', 'estupido', 'cretino', 'tarado', 
    'verga', 'chingar', 'joder', 'puta', 'mierda', 'culero', 'puto', 'zorra', 'cabrón', 'puto', 'gilipollas', 'coño', 'carajo', 'chinga',
    'chinga tu madre', 'hijo de puta', 'cabron'
    ];

/**
 * Verifica si un texto contiene palabras prohibidas.
 * @param {string} text - El texto a analizar.
 * @returns {string|null} - Devuelve la palabra encontrada o null si está limpio.
 */
export const findForbiddenWord = (text) => {
    if (!text) return null;
    const lowerText = text.toLowerCase();
    
    // Usamos .find() en lugar de .some() si queremos saber QUÉ palabra fue la culpable
    return BLACKLIST.find(word => lowerText.includes(word));
};

export const getFriendlyErrorMessage = (error) => {
    // Verificar conexión
    if (error.message === 'Failed to fetch') {
        return "No se pudo conectar con el servidor. Verifica tu internet o que el backend esté encendido.";
    }

    // Extraer los datos. 
    const data = error.data; 

    if (!data) {
        return error.message || "Ocurrió un error inesperado.";
    }

    // Traducir errores de Django
    if (data.username) {
        const msg = data.username[0]; // "A user with that username already exists."
        if (msg.includes("exists")) return "Este nombre de usuario ya está ocupado.";
        return `Usuario: ${msg}`;
    }
    
    if (data.email || data.correo) {
        const msg = data.email ? data.email[0] : data.correo[0];
        if (msg.includes("valid")) return "Ingresa un correo electrónico válido.";
        if (msg.includes("unique") || msg.includes("exists")) return "Este correo ya está registrado.";
        return `Correo: ${msg}`;
    }

    if (data.telefono) {
        return `Teléfono: ${data.telefono[0]}`;
    }

    if (data.detail) {
        return data.detail; // Errores genéricos (ej. "Credenciales inválidas")
    }

    // Si hay datos pero no reconocemos el campo
    return "Verifica los datos ingresados.";
};