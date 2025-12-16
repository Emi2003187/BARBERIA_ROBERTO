import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import styles from './ClientHeader.module.css';

const ClientHeader = ({ 
  cartCount = 0, 
  wishlistCount = 0, 
  companyName = "Calaverita Studio"
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    console.log("Buscando:", searchTerm);
    // navigate(`/search?q=${searchTerm}`);
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        
        {/* LOGO */}
        <div className={styles.logo} onClick={() => navigate('/')}>
          <span className={styles['logo-icon']}>@</span>
          <span className={styles['logo-text']}>{companyName}</span>
        </div>
        
        {/* BARRA DE BÚSQUEDA */}
        <form className={styles['search-bar']} onSubmit={handleSearchSubmit}>
          <input 
            type="text" 
            placeholder="Buscar productos..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </form>
        
        {/* MENÚ DE NAVEGACIÓN */}
        <nav className={styles['nav-menu']}>
          <Link to="/clientes" className={styles.active}>Inicio</Link>
          <Link to="/client/servicios">Servicios</Link>
          <Link to="/client/productos">Productos</Link>
          <Link to="/clientes/membresias">Membresías</Link>
        </nav>
        
        <div className={styles['header-actions']}>
          {/* Enlaces secundarios */}
          <div className={styles['nav-links']}>
            <Link to="/contacto">Contacto</Link>
          </div>

          {/* ACCIONES DE USUARIO */}
          <div className={styles['user-actions']}>
            
            {/* Wishlist (Ejemplo visual) */}
            <div className={styles.wishlist}>
              <span className={styles.icon}>♡</span>
              {wishlistCount > 0 && <span className={styles.badge}>{wishlistCount}</span>}
            </div>

            {/* LÓGICA DE LOGIN / PERFIL */}
            {user ? (
                // Si está logueado, mostramos su nombre o avatar
                <div style={{display:'flex', gap:'10px', alignItems:'center'}}>
                    <span style={{fontWeight:'bold', fontSize:'0.9rem'}}>Hola, </span>
                    <Link to="/clientes/perfil" style={{border:'none', background:'none', cursor:'pointer', color:'#1B76FC', fontSize:'0.9rem'}}>{user.nombres}</Link>
                    <button 
                        onClick={logout} 
                        style={{border:'none', background:'none', cursor:'pointer', color:'#ff3b3b', fontSize:'0.9rem'}}
                    >
                        Salir
                    </button>
                </div>
            ) : (
                // Si NO está logueado, mostramos botón Login
                <Link to="/login" className={styles['login-btn']}>Login</Link>
            )}

            {/* Carrito */}
            <div className={styles.cart}>
              <span className={styles.icon}>🛒</span>
              {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default ClientHeader;