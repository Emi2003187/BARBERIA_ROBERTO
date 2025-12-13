import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';

// --- Datos Falsos (Mock Data) ---
const FAKE_USERS = {
    'admin@barber.com': { 
        id: 1, 
        name: 'Admin User', 
        email: 'admin@barber.com', 
        role: 'admin' 
    },
    'barbero@barber.com': { 
        id: 2, 
        name: 'Renee McKelvey', 
        email: 'barbero@barber.com', 
        role: 'barbero' 
    },
    'cliente@barber.com': { 
        id: 3, 
        name: 'Cliente Fiel', 
        email: 'cliente@barber.com', 
        role: 'cliente' 
    }
};
// ---------------------------------

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false); // Para simular estado de carga
    const [error, setError] = useState(null);   // Para simular errores de login

    // Previene "parpadeos" de la app al recargar
    const [isAuthLoading, setIsAuthLoading] = useState(true);

    useEffect(() => {
        // Al cargar la app, revisa localStorage
        try {
            const token = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');
            
            if (token && storedUser) {
                // No llamamos a /api/me.
                // Confiamos en los datos guardados.
                setUser(JSON.parse(storedUser));
            }
        } catch (e) {
            console.error("Error al cargar sesión de localStorage:", e);
            // Si falla (ej. JSON malformado), borramos todo
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
        // Terminamos la carga inicial
        setIsAuthLoading(false); 
    }, []); // El array vacío hace que se ejecute solo 1 vez

    // Función de Login
    const login = async (username, password) => {
        setLoading(true);
        setError(null);

        try {
            // Llama al servicio
            const responseData = await authService.login(username, password);

            // Guarda en localStorage
            localStorage.setItem('token', responseData.token);
            // Guardamos el objeto de usuario entero
            const userData = { ...responseData };
            delete userData.token;
            localStorage.setItem('user', JSON.stringify(userData));

            // Pone el usuario en el estado
            setUser(userData);

            setLoading(false);
            return userData; // Devuelve el usuario (para el redirect de LoginPage)

        } catch (err) {
            setError(err.message);
            setLoading(false);
            return null; // Devuelve null en caso de fallo
        }
    };

    // Función de Logout
    const logout = () => {
        // Limpia localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Limpia estado
        setUser(null);
    };

    const value = { 
        user, 
        loading, 
        error, 
        login, 
        logout, 
        isAuthenticated: !!user,
        isAuthLoading
    };

    // No renderizar la app hasta que la autenticación inicial termine
    if (isAuthLoading) {
        return <div>Verificando sesión...</div>; 
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}