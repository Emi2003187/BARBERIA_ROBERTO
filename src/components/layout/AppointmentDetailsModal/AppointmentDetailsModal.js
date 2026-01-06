import styles from './AppointmentDetailsModal.module.css';
import React, { useState, useEffect } from 'react';

const AppointmentDetailsModal = ({ date, appointments, onStatusChange, onClose }) => {
  // Local state so we can animate/optimistically update rows
  const [localAppointments, setLocalAppointments] = useState(appointments || []);
  // Map of recent changes: { [id]: 'pending'|'success'|'error' }
  const [recentChanges, setRecentChanges] = useState({});

  useEffect(() => {
    setLocalAppointments(appointments || []);
  }, [appointments]);

  // Helper para hora
  const getTime = (isoString) => {
      return new Date(isoString).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  };

  const performStatusChange = async (id, newStatus) => {
    // Mark as pending while we call the parent handler
    setRecentChanges(prev => ({ ...prev, [id]: 'pending' }));

    try {
      await onStatusChange(id, newStatus);

      // Update local copy (optimistic final state)
      setLocalAppointments(prev => prev.map(a => a.id === id ? { ...a, estado: newStatus } : a));

      // Trigger success animation
      setRecentChanges(prev => ({ ...prev, [id]: 'success' }));
      // remove flag after animation duration
      setTimeout(() => setRecentChanges(prev => { const copy = { ...prev }; delete copy[id]; return copy; }), 1800);
    } catch (err) {
      console.error('Error changing status:', err);
      // Trigger error animation
      setRecentChanges(prev => ({ ...prev, [id]: 'error' }));
      setTimeout(() => setRecentChanges(prev => { const copy = { ...prev }; delete copy[id]; return copy; }), 2200);
    }
  };

  return (
    <div className={styles['appointment-details-modal-content']}>
      <h2 className={styles['.modal-title-details']}>Citas del {date}</h2>
      
      <div className={styles['appointments-table-container']}>
        {localAppointments.length === 0 ? (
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
                    {localAppointments.map(appt => (
                        <tr key={appt.id} className={recentChanges[appt.id] ? styles[`row-${recentChanges[appt.id]}`] : ''}>
                            <td><strong>{getTime(appt.fecha_hora)}</strong></td>
                            <td>
                                {appt.cliente.nombres}
                                <br/>
                                <small>{appt.cliente.username}</small>
                            </td>
                            <td>{appt.servicio.nombre}</td>
                            <td>
                                {/* Usamos el nombre del estado como clase CSS dinámicamente */}
                                <span className={`${styles.badge} ${styles[appt.estado]} ${recentChanges[appt.id] === 'success' ? styles['badge-flash-success'] : ''} ${recentChanges[appt.id] === 'error' ? styles['badge-flash-error'] : ''}`}>
                                    {appt.estado}
                                </span>
                            </td>
                            <td>
                                <div className={styles['modal-actions-details']} style={{justifyContent:'left'}}>
                                    {/* Botón Completar (Solo si no está cancelada/completada) */}
                                    {appt.estado !== 'CANCELADA' && appt.estado !== 'COMPLETADA' && (
                                        <button 
                                            className={styles.btnComplete}
                                            onClick={() => performStatusChange(appt.id, 'COMPLETADA')}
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
                                                    performStatusChange(appt.id, 'CANCELADA');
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