import React, { useState, useEffect, useRef } from 'react';
import styles from './Header.module.css';
import { useAuth } from '../../../context/AuthContext';
import { NavLink } from 'react-router-dom';

const API_NOTIF = 'https://praedial-noemi-hyperparasitic.ngrok-free.dev/api/notificaciones/';

function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [activeTab, setActiveTab] = useState('notifications');
    const { user } = useAuth();
    
    // Ref para detectar clics fuera del menú
    const menuRef = useRef(null);

    // MANEJADORES DE EVENTOS

    const handleBellClick = (e) => {
        // Detenemos la propagación para que el 'click'
        // no sea detectado por el listener 'handleClickOutside'
        e.stopPropagation();
        setIsMenuOpen(!isMenuOpen);
    };

    const handleDeleteNotification = (e, indexToRemove) => {
        // Detenemos la propagación para que el clic
        // no cierre el menú
        e.stopPropagation();
        
        setNotifications(prevNotifs => 
            prevNotifs.filter((_, index) => index !== indexToRemove)
        );
    };

    const formatRole = (role) => {
        if (!role) return '';
        return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
    };

    // EFECTOS SECUNDARIOS (Hooks)

    // Efecto para obtener las notificaciones
    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const res = await fetch(API_NOTIF);
                if (!res.ok) {
                    console.error('Error cargando notificaciones', res.status);
                    return;
                }
                const data = await res.json();
                
                // Normalizamos la data
                let list = [];
                if (Array.isArray(data)) list = data;
                else if (Array.isArray(data.results)) list = data.results;
                else if (Array.isArray(data.notifications)) list = data.notifications;
                else if (data && typeof data === 'object') list = [data];
                
                setNotifications(list);

            } catch (err) {
                console.error('Fallo al obtener notificaciones:', err);
            }
        };

        // Carga inicial
        fetchNotifications();

        // Polling cada 60 segundos
        const intervalId = setInterval(fetchNotifications, 60000);

        // Limpieza: se ejecuta cuando el componente se desmonta
        return () => clearInterval(intervalId);
        
    }, []); // El array vacío significa que este efecto se ejecuta 1 vez (al montar)

    
    // Efecto para cerrar el menú al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Si el menú existe (ref) y el clic fue *fuera* de él...
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };

        // Solo añadimos el listener si el menú está abierto
        if (isMenuOpen) {
            document.addEventListener('click', handleClickOutside);
        }

        // Limpieza: removemos el listener
        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, [isMenuOpen]); // Este efecto se re-ejecuta cada vez que 'isMenuOpen' cambia


    // LÓGICA DE RENDERIZADO

    const notificationCount = notifications.length;

    // Lógica del badge
    const renderBadge = () => {
        if (notificationCount === 0) return null;
        
        return (
            <span className={styles['header-badge']}>
                {notificationCount > 9 ? '9+' : notificationCount}
            </span>
        );
    };

    // Parseamos la data para el render
    const parseNotification = (n) => {
        const text = (typeof n === 'string') ? n : (n.mensaje || n.title || n.descripcion || 'Notificación inválida');
        const timeVal = (n && (n.fecha_envio || n.created_at || n.timestamp));
        const time = timeVal ? new Date(timeVal).toLocaleString() : '';
        return { text, time };
    };

    // JSX
    
    return (
        // Usamos el ref aquí para encapsular todo el menú
        <header className={styles.header} ref={menuRef}>
            <div className={styles['header-right']}>
                <span className={styles['header-bell']} onClick={handleBellClick}>
                    <i className="fas fa-bell"></i>
                    {renderBadge()}
                </span>
                
                <span className={styles['header-user']}>
                    {user ? `${user.nombres} ${user.apellidos}` : 'Usuario'}
                </span>

                <span className={styles['header-role']}>
                    {user ? formatRole(user.rol) : ''}
                </span>

                {/*<span className={styles['header-avatar']}></span>*/}
                {/* Avatar */}
                {user && user.imagen ? (
                    <NavLink to='/barberos/perfil/'>
                        <img src={user.imagen} alt="Avatar" className={styles['header-avatar']} />
                    </NavLink>
                ) : (
                        <span className={styles['header-avatar']}></span> // Placeholder por defecto
                )}
            </div>

            {/* El menú de notificaciones. 
                Usamos clases condicionales de CSS Modules.
            */}
            <div 
                className={`
                    ${styles['notification-menu']} 
                    ${isMenuOpen ? styles.open : ''}
                `}
            >
                <div className={styles['notification-menu-arrow']}></div>
                <div className={styles['notification-menu-tabs']}>
                    <span 
                        className={`${styles['notification-tab']} ${activeTab === 'notifications' ? styles.active : ''}`}
                        onClick={() => setActiveTab('notifications')}
                    >
                        Notifications
                    </span>
                    <span 
                        className={`${styles['notification-tab']} ${activeTab === 'system' ? styles.active : ''}`}
                        onClick={() => setActiveTab('system')}
                    >
                        System
                    </span>
                </div>

                <div className={styles['notification-list']}>
                    
                    {notificationCount === 0 && (
                        <div className={styles['notification-empty-label']}>
                            No hay notificaciones pendientes.
                        </div>
                    )}

                    {notificationCount > 0 && notifications.map((n, index) => {
                        const { text, time } = parseNotification(n);
                        return (
                            <div className={styles['notification-item']} key={index}>
                                <div>
                                    <div className={styles['notification-title']}>{text}</div>
                                    {/* <div className={styles['notification-desc']}>Descripción...</div> */}
                                </div>
                                <div className={styles['notification-time']}>{time}</div>
                                <button 
                                    className={styles['notification-close']}
                                    onClick={(e) => handleDeleteNotification(e, index)}
                                >
                                    &times;
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </header>
    );
}

export default Header;