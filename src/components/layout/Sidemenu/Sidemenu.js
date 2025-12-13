import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import styles from './Sidemenu.module.css';
import logo from '../../../assets/images/spi_logo.jpg';

function Sidemenu() {
    // Lógica de Estado (Reemplaza la manipulación de clases del DOM)

    // Estado para controlar si el menú está expandido o colapsado.
    const [isExpanded, setIsExpanded] = useState(false);

    // Estado para controlar si el popup de búsqueda está abierto.
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    // Estado para el valor del input de búsqueda.
    const [searchQuery, setSearchQuery] = useState('');

    // Estado para las sugerencias de búsqueda.
    const [suggestions, setSuggestions] = useState([]);

    // Refs (Para detectar clics fuera del elemento)
    const searchContainerRef = useRef(null);

    const { logout } = useAuth();
    const navigate = useNavigate();

    // Manejadores de Eventos (Reemplaza addEventListener)

    // Manejador para el botón de toggle (hamburguesa)
    const handleToggleSidebar = () => {
        setIsExpanded(!isExpanded);
    };

    // Manejador para el botón de búsqueda
    const handleSearchToggle = (e) => {
        e.preventDefault();
        setIsSearchOpen(!isSearchOpen);
    };

    // Manejador del logout
    const handleLogout = (e) => {
        e.preventDefault(); // Previene que el <a> navegue a '#'
        logout();
        navigate('/login'); // Redirige al usuario al login
    };

    // Manejador para el input de búsqueda
    const handleSearchInput = (e) => {
        const query = e.target.value.trim().toLowerCase();
        setSearchQuery(query);

        // TODO: Reemplazar la lógica de búsqueda.
        // La lógica original (buscar en document.body.innerText) no es
        // ideal en React. Deberíamos definir qué queremos buscar
        // (ej. los links de navegación, artículos, etc.)
        if (query.length === 0) {
            setSuggestions([]);
            return;
        }
        
        // Lógica de ejemplo (buscando en los links):
        const links = ['Dashboard', 'Calendario', 'Favoritos', 'Mensajes', 'Ajustes', 'Ayuda'];
        const filtered = links.filter(link => link.toLowerCase().includes(query));
        setSuggestions(filtered);
    };

    // Manejador para clic en una sugerencia
    const handleSuggestionClick = (suggestion) => {
        setSearchQuery(suggestion);
        setSuggestions([]);
        setIsSearchOpen(false);
        // Aquí iría la lógica para "ir" a esa sugerencia
        // window.find(suggestion); // Esto es del original, podríamos cambiarlo.
    };

    // Efectos Secundarios (Reemplaza addEventListener global)

    // Efecto para cerrar el dropdown de búsqueda si se hace clic fuera.
    useEffect(() => {
        function handleClickOutside(event) {
            // Si el ref existe y el clic NO fue dentro de él...
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
                setIsSearchOpen(false);
            }
        }
        // Añadir el listener
        document.addEventListener('mousedown', handleClickOutside);
        // Limpiar el listener al desmontar el componente
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [searchContainerRef]); // El efecto depende del ref


    // Renderizado (JSX)

    // Construcción de clases condicionales usando CSS Modules
    const sidebarClasses = `
        ${styles.sidebar}
        ${isExpanded ? styles.expanded : ''}
    `;

    return (
        <aside className={sidebarClasses}>
            <div className={styles['sidebar-header']}>
                <span className={styles['sidebar-menu-icon']} onClick={handleToggleSidebar}>
                    <i className="fa-solid fa-bars"></i>
                </span>
                <NavLink to="/">
                    <img src={logo} alt="Logo de la empresa" className={styles['navbar-logo']} />
                </NavLink>
                <span className={styles['sidebar-company']}>Panel de barberos</span>
            </div>

            <nav>
                <ul>
                    {/* El 'ref' se asigna al 'li' que contiene tanto 
                      el botón como el dropdown para el efecto de "clic afuera".
                    */}
                    <li ref={searchContainerRef} className={styles['sidebar-search-li']}>
                        <a href="#" onClick={handleSearchToggle}>
                            <span className={styles['sidebar-icon']}><i className="fa-solid fa-magnifying-glass"></i></span>
                            <span className={styles['sidebar-label']}>Buscar</span>
                        </a>

                        {/* Renderizado condicional del dropdown */}
                        {isSearchOpen && (
                            <div className={styles['sidebar-search-dropdown']}>
                                <div className={styles['sidebar-search-arrow']}></div>
                                <input 
                                    type="text" 
                                    className={styles['sidebar-search-input']} 
                                    placeholder="Buscar en la página..." 
                                    autoComplete="off"
                                    value={searchQuery}
                                    onChange={handleSearchInput}
                                />
                                <ul className={styles['sidebar-search-suggestions']}>
                                    {suggestions.map((s, index) => (
                                        <li 
                                            key={index}
                                            className={styles['sidebar-search-suggestion']}
                                            onClick={() => handleSuggestionClick(s)}
                                        >
                                            {s}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </li>

                    {/*
                      CAMBIO IMPORTANTE: Usamos <NavLink> de react-router-dom.
                      'to' es la ruta (ej. '/dashboard').
                      <NavLink> automáticamente añade la clase 'active' al link
                      que coincide con la URL actual. Solo necesitamos asegurarnos
                      que el CSS tenga un selector '.active' (el tuyo ya lo tiene).
                    */}
                    <li>
                        <NavLink to="/barberos">
                            <span className={styles['sidebar-icon']}><i className="fas fa-home"></i></span>
                            <span className={styles['sidebar-label']}>Dashboard</span>
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/barberos/agenda">
                            <span className={styles['sidebar-icon']}><i className="fa-solid fa-calendar"></i></span>
                            <span className={styles['sidebar-label']}>Calendario</span>
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/barberos/citas">
                            <span className={styles['sidebar-icon']}><i className="fa-solid fa-bookmark"></i></span>
                            <span className={styles['sidebar-label']}>Favoritos</span>
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/messages">
                            <span className={styles['sidebar-icon']}><i className="fa-solid fa-comments"></i></span>
                            <span className={styles['sidebar-label']}>Mensajes</span>
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/barberos/horarios">
                            <span className={styles['sidebar-icon']}><i className="fas fa-cog"></i></span>
                            <span className={styles['sidebar-label']}>Ajustes</span>
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/help">
                            <span className={styles['sidebar-icon']}><i className="fas fa-question-circle"></i></span>
                            <span className={styles['sidebar-label']}>Ayuda</span>
                        </NavLink>
                    </li>
                    <li>
                        {/*<NavLink to="/help">
                            <span className={styles['sidebar-icon']}><i className="fas fa-right-from-bracket"></i></span>
                            <span className={styles['sidebar-label']}>Cerrar Sesión</span>
                        </NavLink>*/}

                        <a href="#" onClick={handleLogout}>
                            <span className={styles['sidebar-icon']}>
                                {/* Este es el ícono estándar de logout */}
                                <i className="fa-solid fa-right-from-bracket"></i>
                            </span>
                            <span className={styles['sidebar-label']}>Cerrar Sesión</span>
                        </a>
                    </li>
                </ul>
            </nav>
        </aside>
    );
}

export default Sidemenu;