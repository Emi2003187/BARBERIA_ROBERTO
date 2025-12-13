import React, { useState } from 'react';
import styles from '../MembershipForm/MembershipForm.module.css'; 

const defaultEmptyForm = {
  services: '',
  barber: '',
  date: '',
  time: '',
};

const AppointmentForm = ({ onClose, initialData }) => {
  const [formData, setFormData] = useState({
    ...defaultEmptyForm,
    ...(initialData || {}),
  });

  const isEditing = initialData && initialData.id;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEditing) {
      console.log('Actualizando cita:', formData);
      alert('Cita reagendada (simulación)');
    } else {
      console.log('Creando cita:', formData);
      alert('Cita programada (simulación)');
    }
    onClose();
  };

  return (
    <form className={styles['add-membership-form']} onSubmit={handleSubmit}>
      <h2 className={styles['form-title']}>
        {isEditing ? 'Editar Cita' : 'Programar Nueva Cita'}
      </h2>
      
      <div className={styles['form-group']}>
        <label htmlFor="services">Servicio(s)</label>
        <input type="text" id="services" name="services" value={formData.services} onChange={handleChange} />
      </div>
      
      <div className={styles['form-group']}>
        <label htmlFor="date">Fecha</label>
        <input type="date" id="date" name="date" value={formData.date} onChange={handleChange} />
      </div>

      <div className={styles['form-actions']}>
        <button type="submit" className={styles['button-primary']}>
          {isEditing ? 'Guardar Cambios' : 'Programar'}
        </button>
        <button type="button" className={styles['button-secondary']} onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
};

export default AppointmentForm;