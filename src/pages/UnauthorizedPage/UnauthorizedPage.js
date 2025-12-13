import React from 'react';
import { Link } from 'react-router-dom';

function UnauthorizedPage() {
    return (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h1>Acceso Denegado</h1>
            <p>No tienes permiso para ver esta página.</p>
            <Link to="/">Volver al inicio</Link>
        </div>
    );
}

export default UnauthorizedPage;