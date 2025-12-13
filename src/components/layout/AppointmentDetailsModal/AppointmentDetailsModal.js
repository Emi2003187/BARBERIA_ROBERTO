import React from 'react';
import styles from './AppointmentDetailsModal.module.css';

const AppointmentDetailsModal = ({ date, appointments, onStatusChange, onClose }) => {
  
  // Helper para hora
  const getTime = (isoString) => {
      return new Date(isoString).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  };

  return (
    <div className={styles['appointment-details-modal-content']}>
      <h2 className={styles['.modal-title-details']}>Citas del {date}</h2>
      
      <div className={styles['appointments-table-container']}>
        {appointments.length === 0 ? (
            <p>No hay citas activas.</p>
        ) : (
            <table className={styles['appointments-table']}>
                <thead>
                    <tr>
                        <th>Hora</th>
                        <th>Cliente</th>
                        <th>Servicio</th>
                        <th>Estatus</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {appointments.map(appt => (
                        <tr key={appt.id}>
                            <td><strong>{getTime(appt.fecha_hora)}</strong></td>
                            <td>
                                {appt.cliente.nombres}
                                <br/>
                                <small>{appt.cliente.username}</small>
                            </td>
                            <td>{appt.servicio.nombre}</td>
                            <td>
                                {/* Usamos el nombre del estado como clase CSS dinámicamente */}
                                <span className={`${styles.badge} ${styles[appt.estado]}`}>
                                    {appt.estado}
                                </span>
                            </td>
                            <td>
                                <div className={styles['modal-actions-details']} style={{justifyContent:'left'}}>
                                    {/* Botón Completar (Solo si no está cancelada/completada) */}
                                    {appt.estado !== 'CANCELADA' && appt.estado !== 'COMPLETADA' && (
                                        <button 
                                            className={styles.btnComplete}
                                            onClick={() => onStatusChange(appt.id, 'COMPLETADA')}
                                            title="Marcar como Completada"
                                        >
                                            ✓
                                        </button>
                                    )}
                                    
                                    {/* Botón Cancelar */}
                                    {appt.estado !== 'CANCELADA' && appt.estado !== 'COMPLETADA' && (
                                        <button 
                                            className={styles.btnCancel}
                                            onClick={() => {
                                                if(window.confirm('¿Cancelar esta cita?')) 
                                                    onStatusChange(appt.id, 'CANCELADA');
                                            }}
                                            title="Cancelar Cita"
                                        >
                                            ✕
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        )}
      </div>

      <button className={styles['button-secondary']} onClick={onClose}>Cerrar</button>
    </div>
  );
};

export default AppointmentDetailsModal;