import React, { useState } from 'react';
import styles from './ProfilePicStep.module.css';
import { findForbiddenWord } from '../../utils/validations';

const UserDataStep = ({ prevStep, handleSubmit, handleChange, values, loading, error }) => {
  

    const backStep = (e) => {
        e.preventDefault();
        prevStep();
    };

    const [showPassword, setShowPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    // Local wrappers to apply masking / basic restrictions before delegating to parent
    const localChange = (field) => (e) => {
        const raw = e.target.value;

        // Names: only letters and spaces
        if (field === 'nombres' || field === 'apellidos') {
            if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/.test(raw)) return; // ignore invalid characters
            // delegate to parent handler
            handleChange(field)({ target: { value: raw } });
            if (fieldErrors[field]) setFieldErrors({ ...fieldErrors, [field]: null });
            return;
        }

        // Username: trim spaces at ends
        if (field === 'username') {
            const cleaned = raw.trim();
            handleChange(field)({ target: { value: cleaned } });
            if (fieldErrors.username) setFieldErrors({ ...fieldErrors, username: null });
            return;
        }

        // Email and password: just forward and clear errors
        handleChange(field)({ target: { value: raw } });
        if (fieldErrors[field]) setFieldErrors({ ...fieldErrors, [field]: null });
    };

    const validateForm = () => {
        const errors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!values.username || values.username.trim().length < 3) errors.username = 'El nombre de usuario debe tener al menos 3 caracteres.';
        if (values.username && findForbiddenWord(values.username)) errors.username = 'Nombre de usuario no permitido.';

        if (!values.nombres || values.nombres.trim().length === 0) errors.nombres = 'El nombre es requerido.';
        if (values.nombres && findForbiddenWord(values.nombres)) errors.nombres = 'El nombre contiene términos no permitidos.';

        if (!values.apellidos || values.apellidos.trim().length === 0) errors.apellidos = 'Los apellidos son requeridos.';
        if (values.apellidos && findForbiddenWord(values.apellidos)) errors.apellidos = 'Los apellidos contienen términos no permitidos.';

        if (!values.correo || !emailRegex.test(values.correo)) errors.correo = 'Introduce un correo válido.';

        // Password: minimum 6 chars; you can tune this rule
        if (!values.password || values.password.length < 6) errors.password = 'La contraseña debe tener al menos 6 caracteres.';

        return errors;
    };

    const onSubmit = (e) => {
        e.preventDefault();
        const errors = validateForm();
        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }
        // All good, call parent submit handler
        handleSubmit(e);
    };

    return (
        <form onSubmit={onSubmit}>
        <div className={styles['form-group']}>
            <label htmlFor="username">Nombre de Usuario</label>
            <input
                type="text"
                id="username"
                placeholder="Crea un nombre de usuario..."
                value={values.username}
                onChange={localChange('username')}
            />
            {fieldErrors.username && <span style={{color:'red', fontSize:'0.85rem'}}>{fieldErrors.username}</span>}
        </div>

        <div className={styles['form-group']}>
            <label htmlFor="nombres">Nombre(s)</label>
            <input
                type="text"
                id="nombres"
                placeholder="Escribe tu(s) nombre(s)..."
                value={values.nombres}
                onChange={localChange('nombres')}
            />
            {fieldErrors.nombres && <span style={{color:'red', fontSize:'0.85rem'}}>{fieldErrors.nombres}</span>}
        </div>

        <div className={styles['form-group']}>
            <label htmlFor="apellidos">Apellidos</label>
            <input
                type="text"
                id="apellidos"
                placeholder="Escribe tus apellidos..."
                value={values.apellidos}
                onChange={localChange('apellidos')}
            />
            {fieldErrors.apellidos && <span style={{color:'red', fontSize:'0.85rem'}}>{fieldErrors.apellidos}</span>}
        </div>
        
        <div className={styles['form-group']}>
            <label htmlFor="correo">Correo Electrónico</label>
            <input 
                type="email" 
                id="correo" 
                placeholder="Escribe tu correo..."
                value={values.correo}
                onChange={localChange('correo')}
            />
            {fieldErrors.correo && <span style={{color:'red', fontSize:'0.85rem'}}>{fieldErrors.correo}</span>}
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
                onChange={localChange('password')}
            />
            <span 
              className={styles['iconButton']}
              onClick={togglePasswordVisibility}
              >
              <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
            </span>
        </div>
        {fieldErrors.password && <span style={{color:'red', fontSize:'0.85rem'}}>{fieldErrors.password}</span>}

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