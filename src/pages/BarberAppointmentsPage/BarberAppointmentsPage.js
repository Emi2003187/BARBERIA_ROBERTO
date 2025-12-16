import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/common/Modal/Modal';
import AppointmentDetailsAdminModal from '../../components/layout/AppointmentDetailsAdminModal/AppointmentDetailsAdminModal';
import { appointmentService } from '../../services/appointmentService';
import styles from '../AdminAppointmentsPage/AdminAppointmentsPage.module.css'; 

import { ReactComponent as EditIcon } from '../../assets/icons/file-edit.svg';
import { ReactComponent as DeleteIcon } from '../../assets/icons/trash-xmark.svg';
import { ReactComponent as ViewDetailsIcon } from '../../assets/icons/attention-detail.svg';
import { ReactComponent as CheckIcon } from '../../assets/icons/check.svg';

const BarberAppointmentsPage = () => {
  const { user } = useAuth(); // Obtenemos al barbero logueado
  const navigate = useNavigate();
  
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);

  // Carga de citas del barbero
  const fetchAppointments = async () => {
    if (!user) return; // Protección por si no hay sesión

    try {
      setLoading(true);
      // Usamos el endpoint filtrado por ID de Barbero
      const data = await appointmentService.getAppointmentsByBarber(user.id);
      
      // Filtramos Activas (Pendiente / Confirmada)
      const activeAppointments = data.filter(appt => 
          appt.estado === 'PENDIENTE' || appt.estado === 'CONFIRMADA'
      );
      
      // Ordenar por fecha
      activeAppointments.sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora));

      setAppointments(activeAppointments);
    } catch (err) {
      console.error("Error cargando citas:", err);
      setError("No se pudieron cargar tus citas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [user]); // Ejecutar cuando cargue el usuario

  // Acciones
  const handleOpenDetailsModal = (id) => {
    setSelectedAppointmentId(id);
    setIsDetailsModalOpen(true);
  };

  const handleEdit = (id) => {
    // Ruta específica de barberos
    navigate(`/barberos/citas/editar/${id}`);
  };

  const handleCancel = async (id) => {
    if (window.confirm("¿Deseas cancelar esta cita? El cliente será notificado.")) {
        try {
            await appointmentService.updateAppointmentStatus(id, 'CANCELADA');
            setAppointments(prev => prev.filter(appt => appt.id !== id));
        } catch (err) {
            alert("Error al cancelar: " + err.message);
        }
    }
  };

  const handleConfirm = async (id) => {
      try {
          await appointmentService.updateAppointmentStatus(id, 'CONFIRMADA');
          setAppointments(prev => prev.map(appt => 
              appt.id === id ? { ...appt, estado: 'CONFIRMADA' } : appt
          ));
      } catch (err) {
          alert("Error al confirmar: " + err.message);
      }
  };

  // Helpers visuales
  const formatDate = (isoString) => {
      if (!isoString) return '-';
      return new Date(isoString).toLocaleDateString('es-MX', {
          weekday: 'short', day: '2-digit', month: '2-digit'
      });
  };

  const formatTime = (isoString) => {
      if (!isoString) return '-';
      return new Date(isoString).toLocaleTimeString('es-MX', {
          hour: '2-digit', minute: '2-digit', hour12: true
      });
  };

  if (loading) return <div className={styles['page-container']}><p className={styles.loading}>Cargando agenda...</p></div>;

  return (
    <div className={styles['page-container']}>
      <main className={styles['admin-appointments-content']}> {/* Reutilizamos clase CSS */}
        <header className={styles['page-header']}>
          <h1>Mi Agenda</h1>
          <p>Tus próximas citas asignadas.</p>
          
          <div className={styles['header-buttons-container']}>
            {/* Ruta para que el barbero cree cita manual */}
            <button className={styles['add-button']} onClick={() => navigate('/barberos/crear-cita')}>
                + Agendar Cita
            </button>
            <button className={styles['add-button']} onClick={() => navigate('/barberos/citas/historial')}>
                Ver Historial
            </button>
          </div>
        </header>

        <div className={styles['table-container']}>
          <table className={styles['data-table']}>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Cliente</th>
                <th>Servicio</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 ? (
                  <tr>
                      <td colSpan="6" style={{textAlign: 'center', padding: '20px'}}>No tienes citas próximas.</td>
                  </tr>
              ) : (
                  appointments.map((appt) => (
                    <tr key={appt.id}>
                      <td>{formatDate(appt.fecha_hora)}</td>
                      <td>{formatTime(appt.fecha_hora)}</td>
                      
                      <td>
                          {appt.cliente?.usuario 
                              ? `${appt.cliente.usuario.nombres} ${appt.cliente.usuario.apellidos}` // Si viene anidado (depende endpoint)
                              : (appt.cliente ? `${appt.cliente.nombres} ${appt.cliente.apellidos}` : 'Cliente')}
                          <br/>
                          <small style={{color: '#e1dae6ff'}}>
                             {appt.cliente?.usuario ? `@${appt.cliente.usuario.username}` : `@${appt.cliente?.username}`}
                          </small>
                      </td>

                      <td>{appt.servicio?.nombre}</td>
                      
                      <td>
                          <span className={`${styles.badge} ${styles[appt.estado]}`}>
                              {appt.estado}
                          </span>
                      </td>

                      <td>
                        <div className={styles['actions-cell']}>
                          <ViewDetailsIcon 
                            className={styles['action-icon']} 
                            onClick={() => handleOpenDetailsModal(appt.id)} 
                            title="Detalles"
                            />
                          <EditIcon 
                            className={styles['action-icon']} 
                            onClick={() => handleEdit(appt.id)} 
                            title="Editar"
                            />
                          <DeleteIcon 
                            className={`${styles['action-icon']} ${styles['delete-icon']}`} 
                            onClick={() => handleCancel(appt.id)} 
                            title="Cancelar"
                            />
                            {appt.estado === 'PENDIENTE' && (
                                <CheckIcon 
                                  className={`${styles['action-icon']} ${styles['confirm-icon']}`}
                                  onClick={() => handleConfirm(appt.id)}
                                  title="Confirmar Asistencia"
                                />
                            )}
                        </div>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      <Modal isOpen={isDetailsModalOpen} onClose={() => setIsDetailsModalOpen(false)}>
        <AppointmentDetailsAdminModal 
          selectedAppointmentId={selectedAppointmentId}
          onClose={() => setIsDetailsModalOpen(false)}
          onEdit={() => {
              setIsDetailsModalOpen(false);
              handleEdit(selectedAppointmentId);
          }}
        />
      </Modal>
    </div>
  );
};

export default BarberAppointmentsPage;