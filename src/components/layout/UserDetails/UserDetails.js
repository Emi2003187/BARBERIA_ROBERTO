import React, { useState, useEffect } from 'react';
import { userService } from '../../../services/userService';
import styles from './UserDetails.module.css';
import { ReactComponent as PhotoIcon } from '../../../assets/icons/photo-icon.svg';

const UserDetails = ({ userId, onClose }) => {
    // 'displayUser' contendrá la mezcla de datos del Usuario y del Perfil
    const [displayUser, setDisplayUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadFullUserData = async () => {
            if (!userId) return;

            try {
                setLoading(true);
                setError(null);

                // Obtener datos de la cuenta
                const userData = await userService.getUserById(userId);
                
                // Preparamos el objeto base (Estructura plana del endpoint /usuarios/)
                let finalData = { ...userData };

                // Intentamos buscar sus datos extendidos (Perfil)
                if (userData.rol === 'CLIENTE' || userData.rol === 'ADMIN' || userData.rol === 'BARBERO') {
                    try {
                        // Buscamos en el endpoint de perfiles filtrando por el ID de usuario
                        const profiles = await userService.getProfileByUserId(userId);
                        const profileData = Array.isArray(profiles) ? profiles[0] : profiles;

                        if (profileData) {
                            // FUSIONAMOS: Agregamos los campos del perfil al objeto final
                            finalData = {
                                ...finalData,
                                telefono: profileData.telefono,
                                direccion: profileData.direccion,
                                fecha_nacimiento: profileData.fecha_nacimiento,
                                preferencias: profileData.preferencias,
                            };
                        }
                    } catch (profileErr) {
                        console.warn("El usuario es Cliente pero no se encontró perfil asociado o falló la carga.", profileErr);
                        // No bloqueamos la UI, simplemente mostramos los datos básicos
                    }
                }
                
                // Guardar el objeto combinado
                setDisplayUser(finalData);

            } catch (err) {
                console.error("Error al cargar detalles:", err);
                setError("No se pudo cargar la información del usuario.");
            } finally {
                setLoading(false);
            }
        };

        loadFullUserData();
    }, [userId]);

    if (loading) return <div className={styles.loadingContainer}>Cargando información...</div>;
    if (error) return <div className={styles.errorContainer}>{error}</div>;
    if (!displayUser) return null;

    // Helper para fechas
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
                    {displayUser.imagen ? (
                        <img 
                            src={displayUser.imagen} 
                            alt={`Perfil de ${displayUser.username}`} 
                            className={styles.profileImage} 
                        />
                    ) : (
                        <div className={styles.placeholderIcon}>
                            <PhotoIcon />
                        </div>
                    )}
                </div>
                <h2 className={styles.fullName}>
                    {displayUser.nombres} {displayUser.apellidos}
                </h2>
                <div className={styles.badgesContainer}>
                    <span className={`${styles.badge} ${styles[displayUser.rol]}`}>
                        {displayUser.rol}
                    </span>
                    <span className={`${styles.badge} ${displayUser.esta_activo ? styles.active : styles.inactive}`}>
                        {displayUser.esta_activo ? 'Activo' : 'Inactivo'}
                    </span>
                </div>
            </div>

            <hr className={styles.divider} />

            <div className={styles.infoGrid}>
                
                {/* --- DATOS DE CUENTA (/api/usuarios/) --- */}
                <div className={styles.infoGroup}>
                    <label>Nombre de Usuario</label>
                    <p>{displayUser.username}</p>
                </div>
                <div className={styles.infoGroup}>
                    <label>Correo Electrónico</label>
                    <p>{displayUser.correo || displayUser.email}</p>
                </div>

                {/* --- DATOS DE PERFIL (/api/perfiles-clientes/) --- */}
                <div className={styles.infoGroup}>
                    <label>Teléfono</label>
                    <p>{displayUser.telefono || 'No registrado'}</p>
                </div>
                <div className={styles.infoGroup}>
                    <label>Dirección</label>
                    <p>{displayUser.direccion || 'No registrada'}</p>
                </div>

                {/* --- DATOS DE ACTIVIDAD --- */}
                <div className={styles.infoGroup}>
                    <label>Fecha de Registro</label>
                    <p>{formatDate(displayUser.fecha_registro)}</p>
                </div>
                <div className={styles.infoGroup}>
                    <label>Último Inicio de Sesión</label>
                    <p>{formatDate(displayUser.ultimo_login)}</p>
                </div>

                 {displayUser.preferencias && (
                    <div className={`${styles.infoGroup} ${styles.fullWidth}`}>
                        <label>Preferencias / Notas</label>
                        <p>{displayUser.preferencias}</p>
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