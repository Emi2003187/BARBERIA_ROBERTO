import React, { useState } from 'react';
import '../LoginPage/LoginPage.css'; 
import { Link } from 'react-router-dom';

const RequestPasswordPage = () => {
  // Estado para guardar el correo electrónico del usuario
  const [email, setEmail] = useState('');

  // Función para manejar el envío del formulario
  const handleSubmit = (event) => {
    event.preventDefault();
    console.log(`Solicitando enlace de recuperación para el correo: ${email}`);
    alert('Si el correo está registrado, recibirás un enlace para reestablecer tu contraseña.');
  };

  return (
    <div className="login-page-container">
      <div className="login-image-section"></div>
      <div className="login-form-section">
        <div className="login-form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-header">
              <h1>Reestablecer Contraseña</h1>
            </div>

            <div className="form-group">
              <label htmlFor="email">Correo</label>
              <input 
                type="email" 
                id="email" 
                placeholder="Escriba su correo..." 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <p style={{ color: '#666', marginBottom: '25px', fontSize: '0.9em' }}>
              Se le enviará un enlace de recuperación a su correo.
            </p>

            <div className="form-actions-multiple">
              <button type="button" className="button-secondary">Volver</button>
              <button type="submit" className="button-primary">Enviar</button>
            </div>

            <div className="form-footer">
              <p>¿Ya tienes cuenta? <Link to="/reestablecer-contrasena">Iniciar sesión</Link></p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RequestPasswordPage;