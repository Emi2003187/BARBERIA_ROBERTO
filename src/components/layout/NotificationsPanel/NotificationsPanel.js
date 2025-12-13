import React from 'react';
import './NotificationsPanel.css';
import { ReactComponent as CloseIcon } from '../../../assets/icons/cross.svg';

// Datos de muestra
const sampleNotifications = [
  { id: 1, type: 'Recordatorio', text: 'Cita programada para el Lunes 15 de Septiembre a las 12:30 PM.' },
  { id: 2, type: 'Aviso', text: 'Confirme su asistencia para su cita del Lunes 15 de Septiembre a las 12:30.' },
];

const NotificationsPanel = ({ onClose }) => {
  return (
    <div className="notifications-panel">
      <div className="notifications-header">
        <h3>Notificaciones</h3>
      </div>
      <ul className="notifications-list">
        {sampleNotifications.map(notif => (
          <li key={notif.id} className="notification-item">
            <div className="notification-item-header">
              <strong>{notif.type}:</strong>
              <CloseIcon className="notification-close-icon" />
            </div>
            <p>{notif.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default NotificationsPanel;