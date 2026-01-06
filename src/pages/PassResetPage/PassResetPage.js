import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import styles from '../LoginPage/LoginPage.module.css';

const PassResetPage = () => {
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    
    const togglePasswordVisibility = () => {
      setShowPassword(!showPassword);
    };
    
    // Fases: 'REQUEST' (Pedir correo) o 'CONFIRM' (Ingresar token)
    const [step, setStep] = useState('REQUEST'); 

    // Estados del formulario
    const [email, setEmail] = useState('');
    const [token, setToken] = useState('');
    const [new_password, setPassword] = useState('');
    
    // Feedback
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null); // Para éxito
    const [error, setError] = useState(null);     // Para errores

    // --- MANEJADOR: Solicitar Token (Paso 1) ---
    const handleRequestSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);

        try {
            await authService.requestPasswordReset(email);
            setMessage(`Si el correo ${email} existe, recibirás un enlace/token.`);
            // Opcional: Automáticamente pasar al siguiente paso tras unos segundos
            // O dejar que el usuario decida cuándo tiene el token
            setTimeout(() => setStep('CONFIRM'), 2000); 
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // --- MANEJADOR: Confirmar Cambio (Paso 2) ---
    const handleConfirmSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);

        try {
            await authService.confirmPasswordReset(email, token, new_password);
            alert('¡Contraseña restablecida con éxito! Ahora puedes iniciar sesión.');
            navigate('/login');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles['login-page-container']}>
            <div className={styles['login-image-section']}></div>

            <div className={styles['login-form-section']}>
                <div className={styles['login-form-container']}>
                    
                    {/* --- HEADER DINÁMICO --- */}
                    <div className={styles['form-header']}>
                        <h1>{step === 'REQUEST' ? 'Recuperar Contraseña' : 'Crear Nueva Contraseña'}</h1>
                        <p style={{color: '#666'}}>
                            {step === 'REQUEST' 
                                ? 'Ingresa tu correo para recibir un token de seguridad.' 
                                : 'Ingresa el token recibido y tu nueva contraseña.'}
                        </p>
                    </div>

                    {/* --- FORMULARIO 1: SOLICITUD --- */}
                    {step === 'REQUEST' && (
                        <form onSubmit={handleRequestSubmit}>
                            <div className={styles['form-group']}>
                                <label htmlFor="email">Correo Electrónico</label>
                                <input 
                                    type="email" 
                                    id="email" 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="ejemplo@correo.com"
                                    required
                                />
                            </div>

                            {/* Botón para cambiar manualmente a "Ya tengo un token" */}
                            <div style={{textAlign: 'right', marginBottom: '15px'}}>
                                <button 
                                    type="button" 
                                    onClick={() => setStep('CONFIRM')}
                                    style={{background: 'none', border: 'none', color: '#1B76FC', cursor: 'pointer', textDecoration: 'underline'}}
                                >
                                    ¿Ya tienes un código?
                                </button>
                            </div>

                            <div className={styles['form-action']}>
                                <button type="submit" className={styles['submit-button']} disabled={loading}>
                                    {loading ? 'Enviando...' : 'Enviar Solicitud'}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* --- FORMULARIO 2: CONFIRMACIÓN --- */}
                    {step === 'CONFIRM' && (
                        <form onSubmit={handleConfirmSubmit}>
                            <div className={styles['form-group']}>
                                <label htmlFor="token">Token / Código</label>
                                <input 
                                    type="text" 
                                    id="token" 
                                    value={token}
                                    onChange={(e) => setToken(e.target.value)}
                                    placeholder="Pega el código aquí..."
                                    required
                                />
                            </div>

                            <div className={styles['form-group']}>
                                <label htmlFor="newPassword">Nueva Contraseña</label>
                            </div>
                            <div className={styles['inputWrapper']}>
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    className={styles['inputField']}
                                    id="newPassword" 
                                    value={new_password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    style={{ paddingRight: '10px' }}
                                    placeholder="Mínimo 8 caracteres"
                                    required
                                />
                                <span 
                                  className={styles['iconButton']}
                                  onClick={togglePasswordVisibility}
                                >
                                  <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                </span>
                            </div>

                            <div style={{textAlign: 'right', marginBottom: '15px'}}>
                                <button 
                                    type="button" 
                                    onClick={() => setStep('REQUEST')}
                                    style={{background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontSize: '0.9em'}}
                                >
                                    ← Volver a solicitar código
                                </button>
                            </div>

                            <div className={styles['form-action']}>
                                <button type="submit" className={styles['submit-button']} disabled={loading}>
                                    {loading ? 'Restableciendo...' : 'Cambiar Contraseña'}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* --- MENSAJES DE FEEDBACK --- */}
                    <div style={{marginTop: '20px', textAlign: 'center'}}>
                        {message && <p style={{color: 'green', fontWeight: 'bold'}}>{message}</p>}
                        {error && <p style={{color: '#ff3b3b', fontWeight: 'bold'}}>{error}</p>}
                    </div>

                    <div className={styles['form-footer']}>
                        <p>¿Recordaste tu contraseña? <Link to="/login">Iniciar Sesión</Link></p>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default PassResetPage;