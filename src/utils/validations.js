const BLACKLIST = [
    'admin', 'root', 'master', 'superuser', 'pendejo', 'baboso', 'idiota', 'imbecil', 'imbécil' ,'tonto', 'estupido', 'cretino', 'tarado', 
    'verga', 'chingar', 'joder', 'puta', 'mierda', 'culero', 'puto', 'zorra', 'cabrón', 'puto', 'gilipollas', 'coño', 'carajo', 'chinga',
    'chinga tu madre', 'hijo de puta', 'cabron', '   ', 'ññ', 'moderador', '/', '\\', 'null', 'undefined', 'NaN'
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

/**
 * Filtra las horas disponibles basándose en si la fecha es hoy y la hora actual.
 * @param {Array} timeSlots - Array de strings ["09:00", "09:30", ...]
 * @param {Date|string} selectedDate - La fecha que eligió el usuario
 * @param {number} bufferHours - Horas de antelación requeridas (default 1)
 */
export const filterPastTimes = (timeSlots, selectedDate, bufferHours = 1) => {
    if (!selectedDate || !timeSlots) return [];

    const now = new Date();
    const targetDate = new Date(selectedDate);

    // Verificar si la fecha seleccionada es HOY (comparamos día, mes y año)
    const isToday = targetDate.getDate() === now.getDate() &&
                    targetDate.getMonth() === now.getMonth() &&
                    targetDate.getFullYear() === now.getFullYear();

    // Si NO es hoy (es mañana o futuro), mostramos todas las horas
    if (!isToday) {
        // Opcional: Si la fecha es anterior a hoy (ayer), devolver array vacío
        if (targetDate < new Date().setHours(0,0,0,0)) return []; 
        return timeSlots;
    }

    // Si ES hoy, filtramos:
    return timeSlots.filter(time => {
        const [hours, minutes] = time.split(':').map(Number);
        
        // Creamos una fecha objeto para esa hora específica del slot
        const slotTime = new Date(now); 
        slotTime.setHours(hours, minutes, 0, 0);

        // Calculamos el límite (Ahora + Buffer)
        const limitTime = new Date(now.getTime() + (bufferHours * 60 * 60 * 1000));

        // Solo pasa si la hora del slot es mayor al límite
        return slotTime > limitTime;
    });
};