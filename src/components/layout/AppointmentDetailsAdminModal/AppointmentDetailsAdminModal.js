import React, { useState, useEffect } from 'react';
import './AppointmentDetailsAdminModal.css';

// Datos de muestra para el detalle de una cita
const sampleAppointmentDetail = {
  id: 'c1',
  date: '2025-09-15', // Usamos formato ISO
  time: '12:30 PM',
  clientName: 'mauris',
  barberName: 'José Martínez',
  creationDate: '2025-10-09',
  creationTime: '11:11:59',
  notes: 'Deseo recibir un trato digno y que se me proporcione el servicio que solicité con calidad. Preferiría no tener que charlar mucho en el proceso, pero unas que otras palabras de vez en cuando no estarían mal.',
  servicesAndProducts: [
    { name: 'Corte sencillo con fade (30 mins)', cost: 250.00, duration: 30, quantity: 1 },
    { name: 'Cera para peinar Calaverite Studio', cost: 140.00, duration: 'NA', quantity: 2 },
  ],
  totalCost: 390.00,
  totalDuration: 30, // Solo sumamos las duraciones si son numéricas
  totalQuantity: 3,
};

const AppointmentDetailsAdminModal = ({ selectedAppointmentId, onClose, onEdit, showEditButton = true }) => {
  const [appointmentDetails, setAppointmentDetails] = useState(null);

  useEffect(() => {
    if (selectedAppointmentId) {
      setAppointmentDetails(sampleAppointmentDetail);
    }
  }, [selectedAppointmentId]);

  if (!appointmentDetails) {
    return <div className="appointment-details-admin-modal-content">Cargando detalles...</div>;
  }

  // Formatear fecha y hora para el título y el contenido
  const formatDateTime = (date, time) => {
    const d = new Date(`${date}T${time}`);
    return d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) + ` a las ${time}`;
  };

  const formatCreationDateTime = (date, time) => {
    const d = new Date(`${date}T${time}`);
    return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'numeric', year: 'numeric' }) + ` ${time}`;
  };


  return (
    <div className="appointment-details-admin-modal-content">
      <h2 className="modal-title-admin">Detalles de la Cita</h2>
      
      <div className="info-grid">
        <div className="info-group">
          <label>Fecha y Hora</label>
          <span>{formatDateTime(appointmentDetails.date, appointmentDetails.time)}</span>
        </div>
        <div className="info-group">
          <label>Cliente quien solicita</label>
          <span>{appointmentDetails.clientName}</span>
        </div>
        <div className="info-group">
          <label>Barbero quien atiende la solicitud</label>
          <span>{appointmentDetails.barberName}</span>
        </div>
        <div className="info-group">
          <label>Fecha de Creación</label>
          <span>{formatCreationDateTime(appointmentDetails.creationDate, appointmentDetails.creationTime)}</span>
        </div>
        <div className="info-group notes-group">
          <label>Notas de la Cita</label>
          <p>{appointmentDetails.notes}</p>
        </div>
      </div>

      <div className="products-table-container">
        <table className="products-table">
          <thead>
            <tr>
              <th>Producto/Servicio</th>
              <th>Costo (MX)</th>
              <th>Duración (mins)</th>
              <th>Cantidad</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {appointmentDetails.servicesAndProducts.map((item, index) => (
              <tr key={index}>
                <td>{item.name}</td>
                <td>{item.cost.toFixed(2)}</td>
                <td>{item.duration}</td>
                <td>{item.quantity}</td>
                <td></td> {/* Columna de acciones vacía */}
              </tr>
            ))}
            <tr className="table-summary-row">
              <td>Total</td>
              <td>{appointmentDetails.totalCost.toFixed(2)}</td>
              <td>{appointmentDetails.totalDuration}</td>
              <td>{appointmentDetails.totalQuantity}</td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="modal-actions-details">
        {/* El botón "Editar" llama a la función onEdit */}
        {/* El botón "Editar" solo se muestra si showEditButton es true */}
        {showEditButton && (
          <button className="button-primary" onClick={() => onEdit(appointmentDetails)}>Editar</button>
        )}
        <button className="button-secondary" onClick={onClose}>Volver</button>
      </div>
    </div>
  );
};

export default AppointmentDetailsAdminModal;