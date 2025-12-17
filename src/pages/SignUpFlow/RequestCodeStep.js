import React, { useState } from 'react';
import styles from '../LoginPage/LoginPage.module.css';
import { Link } from 'react-router-dom';

// Recibimos las props (las "herramientas") del componente padre
const RequestCodeStep = ({ nextStep, handleChange, values }) => {
  
  const [codeError, setCodeError] = useState(null);

  // Creamos una función que se ejecutará al enviar el formulario
  const continueStep = (e) => {
    e.preventDefault(); // Prevenimos que la página se recargue

    const code = (values.code || '').toString().trim();
    if (!code) {
      setCodeError('El código es obligatorio.');
      return;
    }
    if (code.length < 3) {
      setCodeError('El código parece demasiado corto.');
      return;
    }

    setCodeError(null);
    nextStep(); // Llamamos a la función para avanzar al siguiente paso
  };

  return (
    // Conectamos nuestra función al evento 'onSubmit' del formulario
    <form onSubmit={continueStep}>
      <div className={styles['form-header']}>
        <h1>Registrarse</h1>
      </div>

      <div className={styles['form-group']}>
        <label htmlFor="code">Código</label>
        {/* Conectamos el input con el estado del padre */}
        <input
          type="text"
          id="code"
          placeholder="Escriba su código..."
          value={values.code} // Su valor es el que está guardado en el padre
          onChange={(e) => { setCodeError(null); handleChange('code')(e); }} // Al escribir, actualizamos el estado en el padre
        />
        {codeError && <span style={{color: 'red', fontSize: '0.85rem'}}>{codeError}</span>}
      </div>

      <p style={{ color: '#666', marginBottom: '25px' }}>
        Por favor, introduce el código que se te proporcionó en el local.
      </p>

      <div className={styles['form-action']}>
        <button type="submit" className={styles['submit-button']}>Siguiente</button>
      </div>

      <div className={styles['form-footer']}>
        <p>¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link></p>
      </div>
    </form>
  );
};

export default RequestCodeStep;