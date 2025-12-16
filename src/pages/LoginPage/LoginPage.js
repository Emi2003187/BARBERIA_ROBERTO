import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import styles from './LoginPage.module.css';
import { useAuth } from '../../context/AuthContext'

const LoginPage = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    // Obtener estado y funciones del contexto
    const { login, loading, error } = useAuth();

    const [showPassword, setShowPassword] = useState(false);

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const loggedInUser = await login(username, password);

        // Si el login es exitoso, redirigir por rol.
        if (loggedInUser) {
            switch (loggedInUser.rol) {
                case 'ADMIN':
                    navigate('/admin');
                    break;
                case 'BARBERO':
                    navigate('/barberos/agenda');
                    break;
                case 'CLIENTE':
                    navigate('/clientes');
                    break;
                default:
                    navigate('/');
            }
        }
        // Si 'loggedInUser' es null, la función 'login' ya habrá 
        // actualizado el 'error' en el contexto, y se mostrará en el JSX.
    };

  return (
    <div className={styles['login-page-container']}>
      <div className={styles['login-image-section']}></div>

      <div className={styles['login-form-section']}>
        <div className={styles['login-form-container']}>

          <form onSubmit={handleSubmit}>
            <div className={styles['form-header']}>
              <h1>Login</h1>
            </div>

            <div className={styles['form-group']}>
              <label htmlFor="username">Usuario</label>
              <input 
                type="text"
                id="username" 
                placeholder="Escriba su email de prueba..."
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
              />
            </div>

            <div className={styles['form-group']} style={{marginBottom: '8px'}}>
              <label htmlFor="password">Contraseña</label>
            </div>
            <div className={styles['inputWrapper']}>
              <input 
                type={showPassword ? "text" : "password"}
                className={styles['inputField']}
                id="password" 
                placeholder="Escriba su contraseña..."
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: '10px' }}
              />
              <span 
                className={styles['iconButton']}
                onClick={togglePasswordVisibility}
              >
                <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </span>
            </div>

            <div className={styles['form-link']}>
              <Link to="/reestablecer-contrasena">¿Olvidó su contraseña?</Link>
            </div>

            {/* AÑADIR FEEDBACK DE CARGA Y ERROR */}
            <div className={styles['form-feedback']}>
                {loading && <p>Verificando...</p>}
                {error && <p className={styles['error-message']}>{error}</p>}
            </div>

            <div className={styles['form-action']}>
                {/* Deshabilita el botón y cambia el texto */}
              <button type="submit" className={styles['submit-button']} disabled={loading}>
                {loading ? 'Cargando...' : 'Iniciar Sesión'}
              </button>
            </div>

            <div className={styles['form-footer']}>
              <p>¿No tienes cuenta? <Link to="/registro">Registrarse</Link></p>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
};

export default LoginPage;