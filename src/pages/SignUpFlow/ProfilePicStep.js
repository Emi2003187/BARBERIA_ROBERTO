import React from 'react';
import '../LoginPage/LoginPage.css';
import './ProfilePicStep.css';
import { Link } from 'react-router-dom';

import { ReactComponent as PhotoIcon } from '../../assets/icons/photo-icon.svg';

// Recibimos las props del padre
const ProfilePicStep = ({ prevStep, handleSubmit, handleChange }) => {

  const backStep = (e) => {
    e.preventDefault();
    prevStep(); // Llamamos a la función para retroceder
  };
  
  const submitForm = (e) => {
    e.preventDefault();
    handleSubmit(); // Llamamos a la función para el envío final
  };

  return (
    // Conectamos la función de envío final
    <form onSubmit={submitForm}>
      <div className="form-header">
        <h1>Registrarse</h1>
      </div>

      <p style={{ textAlign: 'center', marginBottom: '20px' }}>
        Por favor, seleccione una foto de perfil...
      </p>

      <div className="image-uploader">
        <div className="image-preview">
            <PhotoIcon className="image-icon" />
        </div>
        <label htmlFor="file-upload" className="custom-file-upload">
          Inspeccionar...
        </label>
        {/* Conectamos el input de archivo al manejador de cambios */}
        <input 
          id="file-upload" 
          type="file" 
          accept="image/*"
          onChange={handleChange('profilePic')} 
        />
      </div>

      <div className="form-actions-multiple">
        {/* Conectamos el botón de "Volver" */}
        <button type="button" className="button-secondary" onClick={backStep}>Volver</button>
        <button type="submit" className="button-primary">Registrarse</button>
      </div>

      <div className="form-footer">
        <p>¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link></p>
      </div>
    </form>
  );
};

export default ProfilePicStep;