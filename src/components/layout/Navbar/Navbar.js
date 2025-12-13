import React, {useState, useEffect, useRef} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

import styles from './Navbar.module.css'
import logo from '../../../assets/images/spi_logo.jpg';
import { ReactComponent as MenuIcon } from '../../../assets/icons/menu-burger.svg';
import { ReactComponent as ShopcartIcon } from '../../../assets/icons/shopping-cart.svg';
import { ReactComponent as AccountIcon } from '../../../assets/icons/circle-user.svg';
import { ReactComponent as LogoutIcon } from '../../../assets/icons/exit.svg';
import { ReactComponent as NotificationIcon } from '../../../assets/icons/bell.svg';

import NotificationsPanel from '../NotificationsPanel/NotificationsPanel';
import useOutsideClick from '../../../hooks/useOutsideClick.js';

const Navbar = () => {
  // Crea un estado para controlar la visibilidad del panel
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  
    useEffect(() => {
      // Actualiza la fecha cada minuto
      const timer = setInterval(() => {
          setCurrentDateTime(new Date());
      }, 6000);
  
      // Detiene el reloj si el componente se desmonta
      return () => clearInterval(timer);
    }, []);
  
    // Función para convertir la fecha a texto
    const formatDateTime = (date) => {
      // Configuración regional: Español México, Zona Horaria Tijuana
      const TIMEZONE = 'America/Tijuana'; 
  
      // Opciones para la fecha
      const dateOptions = { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long',
        timeZone: TIMEZONE 
      };
  
      // Opciones para la hora
      const timeOptions = { 
        hour: 'numeric', 
        minute: 'numeric', 
        hour12: true,
        timeZone: TIMEZONE 
      };
  
      // Obtenemos las cadenas
      let dateString = date.toLocaleDateString('es-MX', dateOptions);
      const timeString = date.toLocaleTimeString('es-MX', timeOptions);
  
      dateString = dateString.charAt(0).toUpperCase() + dateString.slice(1);
  
      return `${dateString}, ${timeString}`;
    };

  // Crea una referencia para el "hook"
  const notificationsRef = useRef(null);

  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate('/login'); // Redirige al usuario al login
  };

  // Llama al hook
  // Si se hace clic fuera de 'notificationsRef', se ejecuta la función
  useOutsideClick(notificationsRef, () => setIsNotificationsOpen(false));

  return (
    <header className={styles['main-header']}>
      <nav className={styles['navbar-container']}>
        <div className={styles['navbar-left']}>
          <MenuIcon className={`${styles['nav-icon']} ${styles['menu-icon']}`} />
          <Link to="/">
            <img src={logo} alt="Logo de la empresa" className={styles['navbar-logo']} />
          </Link>
        </div>

        <div className={styles['navbar-center']}>
          <Link to="/clientes/mis-citas" className={styles['nav-button']}>Citas</Link>
          <Link to="/membresias" className={styles['nav-button']}>Membresías</Link>
          <Link to="/catalogo" className={styles['nav-button']}>Catálogo</Link>
          <Link to="/servicios" className={styles['nav-button']}>Servicios</Link>
        </div>

        <div className={styles['navbar-right']}>
          <ShopcartIcon className={styles['nav-icon']}/>
          <div ref={notificationsRef} className={styles['notifications-wrapper']}>
            <NotificationIcon 
              className={styles['nav-icon']} 
              onClick={() => setIsNotificationsOpen(prev => !prev)} // Alterna la visibilidad
            />
            
            {/* Renderizado condicional del panel */}
            {isNotificationsOpen && <NotificationsPanel onClose={() => setIsNotificationsOpen(false)} />}
          </div>
          <Link to="/login">
            <AccountIcon className={styles['nav-icon']} />
          </Link>
          <a href="#" onClick={handleLogout}>
            <LogoutIcon className={styles['nav-icon']}/>
          </a>
        </div>
      </nav>
      <div className={styles['sub-navbar']}>
        <span>{formatDateTime(currentDateTime)}</span>
      </div>
    </header>
  );
};

export default Navbar;