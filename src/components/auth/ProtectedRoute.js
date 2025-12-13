import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Este componente recibe un array de roles permitidos, ej: ['admin'] o ['barbero', 'admin']
function ProtectedRoute({ allowedRoles }) {
    const { isAuthenticated, user, isAuthLoading } = useAuth();

    // Si estamos verificando la sesión, no hagas nada todavía
    if (isAuthLoading) {
        // Muestra un loader mientras verificamos el token
        return <div>Cargando...</div>; 
    }

    // Si NO está autenticado (y ya terminamos de cargar)
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Si está autenticado, ¿tiene el rol correcto?
    // Comprobamos si el array 'allowedRoles' incluye el rol del usuario.
    if (allowedRoles && !allowedRoles.includes(user.rol)) {
        return <Navigate to="/unauthorized" replace />;
    }

    // ¡Éxito!
    // Si está autenticado Y tiene el rol permitido,
    // renderizamos el <Outlet />, que es el componente hijo.
    return <Outlet />;
}

export default ProtectedRoute;