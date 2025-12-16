import React, { useState } from 'react';
import styles from './ProfilePicStep.module.css';

const UserDataStep = ({ prevStep, handleSubmit, handleChange, values, loading, error }) => {
  

    const backStep = (e) => {
        e.preventDefault();
        prevStep();
    };

    const [showPassword, setShowPassword] = useState(false);

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return (
        <form onSubmit={handleSubmit}>
        <div className={styles['form-group']}>
            <label htmlFor="username">Nombre de Usuario</label>
            <input
                type="text"
                id="username"
                placeholder="Crea un nombre de usuario..."
                value={values.username}
                onChange={handleChange('username')}
            />
        </div>

        <div className={styles['form-group']}>
            <label htmlFor="nombres">Nombre(s)</label>
            <input
                type="text"
                id="nombres"
                placeholder="Escribe tu(s) nombre(s)..."
                value={values.nombres}
                onChange={handleChange('nombres')}
            />
        </div>

        <div className={styles['form-group']}>
            <label htmlFor="apellidos">Apellidos</label>
            <input
                type="text"
                id="apellidos"
                placeholder="Escribe tus apellidos..."
                value={values.apellidos}
                onChange={handleChange('apellidos')}
            />
        </div>
        
        <div className={styles['form-group']}>
            <label htmlFor="correo">Correo Electrónico</label>
            <input 
                type="email" 
                id="correo" 
                placeholder="Escribe tu correo..."
                value={values.correo}
                onChange={handleChange('correo')}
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
                placeholder="Crea una contraseña..."
                value={values.password}
                onChange={handleChange('password')}
            />
            <span 
              className={styles['iconButton']}
              onClick={togglePasswordVisibility}
            >
              <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
            </span>
        </div>

        {error && (
            <div style={{ color: 'red', margin: '10px 0' }}>
                {error}
            </div>
        )}

        {/* Botones para navegar */}
        <div className={styles['form-actions-multiple']} style={{marginTop: '20px'}}>
            <button className={styles['button-primary']} type='submit' disabled={loading}>
                {loading ? 'Registrando...' : 'Finalizar Registro'}
            </button>
            <button className={styles['button-secondary']} type='button' onClick={backStep} disabled={loading}>
                Atrás
            </button>
        </div>
        </form>
    );
};

export default UserDataStep;