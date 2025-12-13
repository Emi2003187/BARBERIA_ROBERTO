import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { authService } from '../../services/authService';

import RequestCodeStep from './RequestCodeStep';
import UserDataStep from './UserDataStep';

import styles from '../LoginPage/LoginPage.module.css';

const RegisterFlow = () => {
  const navigate = useNavigate();
  // Estado para controlar el paso actual (1, 2, o 3)
  const [currentStep, setCurrentStep] = useState(1);

  // Estado para guardar TODA la información del formulario
  const [formData, setFormData] = useState({
    code: '',
    username: '',
    correo: '', 
    password: '',
    nombres: '',
    apellidos: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Función para ir al siguiente paso
  const handleNextStep = () => {
    setCurrentStep(prevStep => prevStep + 1);
  };

  // Función para volver al paso anterior
  const handlePrevStep = () => {
    setCurrentStep(prevStep => prevStep - 1);
  };

  // Función para actualizar los datos del formulario
  const handleChange = (input) => (e) => {
    setFormData({ ...formData, [input]: e.target.value });
  };
  
  // Función para el envío final
  const handleFinalSubmit = async (e) => {
    e.preventDefault(); // Previene recarga si se llama desde un form
    setLoading(true);
    setError(null);

    try {
        // Llama al servicio con los datos del estado
        const response = await authService.register(formData);
        
        console.log("REGISTRO EXITOSO:", response);
        alert(response.detail || "¡Usuario registrado con éxito! Serás redirigido para iniciar sesión...");
        navigate('/login');

    } catch (err) {
        console.error("Error en el registro:", err);
        setError(err.message); // Muestra el error de la API al usuario
    } finally {
        setLoading(false);
    }
  };

  // Función para renderizar el paso actual
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
            <RequestCodeStep 
                nextStep={handleNextStep} 
                handleChange={handleChange} 
                values={formData} 
            />
        );
      case 2:
        return (
            <UserDataStep 
                prevStep={handlePrevStep} 
                handleSubmit={handleFinalSubmit} 
                handleChange={handleChange} 
                values={formData}
                // Pasa el estado de carga y error
                loading={loading}
                error={error}
            />
        );
      default:
        return (
            <RequestCodeStep 
                nextStep={handleNextStep} 
                handleChange={handleChange} 
                values={formData} 
            />
        );
    }
  };

  return (
    <div className={styles['login-page-container']}>
      <div className={styles['login-image-section']}></div>
      <div className={styles['login-form-section']}>
        <div className={styles['login-form-container']}>
          {renderStep()}
        </div>
      </div>
    </div>
  );
};

export default RegisterFlow;