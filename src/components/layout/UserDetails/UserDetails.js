import React, { useState, useEffect } from 'react';
import { userService } from '../../../services/userService';
import styles from './UserDetails.module.css';
import { ReactComponent as PhotoIcon } from '../../../assets/icons/photo-icon.svg';

const UserDetails = ({ userId, onClose }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (userId) {
            setLoading(true);
            userService.getUserById(userId)
                .then(data => {
                    setUser(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Error al cargar detalles:", err);
                    setError("No se pudo cargar la información del usuario.");
                    setLoading(false);
                });
        }
    }, [userId]);

    if (loading) return <div className={styles.loadingContainer}>Cargando información...</div>;
    if (error) return <div className={styles.errorContainer}>{error}</div>;
    if (!user) return null;

    // Helper para formatear fechas
    const formatDate = (dateString) => {
        if (!dateString) return 'Nunca';
        return new Date(dateString).toLocaleDateString('es-MX', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className={styles.detailsContainer}>
            <div className={styles.headerProfile}>
                <div className={styles.profileImageContainer}>
                    {user.usuario.imagen ? (
                        <img 
                            src={user.usuario.imagen} 
                            alt={`Perfil de ${user.usuario.username}`} 
                            className={styles.profileImage} 
                        />
                    ) : (
                        <div className={styles.placeholderIcon}>
                            <PhotoIcon />
                        </div>
                    )}
                </div>
                <h2 className={styles.fullName}>
                    {user.usuario.nombres} {user.usuario.apellidos}
                </h2>
                <div className={styles.badgesContainer}>
                    <span className={`${styles.badge} ${styles[user.usuario.rol]}`}>
                        {user.usuario.rol}
                    </span>
                    <span className={`${styles.badge} ${user.usuario.esta_activo ? styles.active : styles.inactive}`}>
                        {user.usuario.esta_activo ? 'Activo' : 'Inactivo'}
                    </span>
                </div>
            </div>

            <hr className={styles.divider} />

            <div className={styles.infoGrid}>
                
                {/* Sección: Cuenta */}
                <div className={styles.infoGroup}>
                    <label>Nombre de Usuario</label>
                    <p>{user.usuario.username}</p>
                </div>
                <div className={styles.infoGroup}>
                    <label>Correo Electrónico</label>
                    <p>{user.usuario.correo}</p>
                </div>

                {/* Sección: Contacto (Datos del Perfil) */}
                <div className={styles.infoGroup}>
                    <label>Teléfono</label>
                    <p>{user.telefono || 'No registrado'}</p>
                </div>
                <div className={styles.infoGroup}>
                    <label>Dirección</label>
                    <p>{user.direccion || 'No registrada'}</p>
                </div>

                {/* Sección: Actividad */}
                <div className={styles.infoGroup}>
                    <label>Fecha de Registro</label>
                    <p>{formatDate(user.usuario.fecha_registro)}</p>
                </div>
                <div className={styles.infoGroup}>
                    <label>Último Inicio de Sesión</label>
                    <p>{formatDate(user.usuario.ultimo_login)}</p>
                </div>

                 {/* Sección: Preferencias (Opcional) */}
                 {user.preferencias && (
                    <div className={`${styles.infoGroup} ${styles.fullWidth}`}>
                        <label>Preferencias / Notas</label>
                        <p>{user.preferencias}</p>
                    </div>
                 )}
            </div>

            <div className={styles.footerActions}>
                <button className={styles.closeButton} onClick={onClose}>Cerrar</button>
            </div>
        </div>
    );
};

export default UserDetails;