import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal/Modal';
import AppointmentDetailsAdminModal from '../../components/layout/AppointmentDetailsAdminModal/AppointmentDetailsAdminModal';
import { appointmentService } from '../../services/appointmentService';
import styles from './AdminAppointmentsPage.module.css';

import { ReactComponent as EditIcon } from '../../assets/icons/file-edit.svg';
import { ReactComponent as DeleteIcon } from '../../assets/icons/trash-xmark.svg';
import { ReactComponent as ViewDetailsIcon } from '../../assets/icons/attention-detail.svg';
import { ReactComponent as CheckIcon } from '../../assets/icons/check.svg';

const AdminAppointmentsPage = () => {
  const navigate = useNavigate();
  
  // Estados de datos
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados del modal de detalles
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);

  // Carga de citas
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const data = await appointmentService.getAllAppointments();

      if (data.length > 0) {
          console.group("🔍 DIAGNÓSTICO DE CITA");
          console.log("Objeto crudo:", data[0]);
          console.log("¿Qué es cliente?", data[0].cliente);
          console.log("¿Qué es barbero?", data[0].barbero);
          console.groupEnd();
      }
      
      // Filtramos solo las activas (Pendientes y Confirmadas)
      const activeAppointments = data.filter(appt => 
          appt.estado === 'PENDIENTE' || appt.estado === 'CONFIRMADA'
      );
      
      // Ordenamos por fecha (más próximas primero)
      activeAppointments.sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora));

      setAppointments(activeAppointments);
    } catch (err) {
      console.error("Error cargando citas:", err);
      setError("No se pudieron cargar las citas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Acciones

  // Ver Detalles
  const handleOpenDetailsModal = (id) => {
    setSelectedAppointmentId(id);
    setIsDetailsModalOpen(true);
  };

  // Editar (Navegación)
  const handleEdit = (id) => {
    // Redirigimos a la pantalla de edición (similar a EditAppointmentPage)
    navigate(`/admin/citas/editar/${id}`);
  };

  // Cancelar Cita
  const handleCancel = async (id) => {
    if (window.confirm("¿Estás seguro de cancelar esta cita?")) {
        try {
            await appointmentService.updateAppointmentStatus(id, 'CANCELADA');
            // Recargamos la lista para que desaparezca
            setAppointments(prev => prev.filter(appt => appt.id !== id));
            alert("Cita cancelada correctamente.");
        } catch (err) {
            alert("Error al cancelar: " + err.message);
        }
    }
  };

  // Confirmar Cita (Opcional, útil para admin)
  const handleConfirm = async (id) => {
      try {
          await appointmentService.updateAppointmentStatus(id, 'CONFIRMADA');
          // Actualizamos localmente el estado a CONFIRMADA para ver el cambio de color/badge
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
          day: '2-digit', month: '2-digit', year: 'numeric'
      });
  };

  const formatTime = (isoString) => {
      if (!isoString) return '-';
      return new Date(isoString).toLocaleTimeString('es-MX', {
          hour: '2-digit', minute: '2-digit', hour12: true
      });
  };

  if (loading) return <div className={styles['page-container']}><p className={styles.loading}>Cargando citas...</p></div>;
  if (error) return <div className={styles['page-container']}><p className={styles.error}>{error}</p></div>;

  return (
    <div className={styles['page-container']}>
      <main className={styles['admin-appointments-content']}>
        <header className={styles['page-header']}>
          <h1>Manejo de Citas - Admin</h1>
          <p>Mostrando citas Pendientes y Confirmadas.</p>
          
          <div className={styles['header-buttons-container']}>
            <button className={styles['add-button']} onClick={() => navigate('/admin/crear-cita')}>
                + Nueva Cita
            </button>
            <button className={styles['add-button']} onClick={() => navigate('/admin/citas/historial')}>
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
                <th>Barbero</th>
                <th>Servicio</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 ? (
                  <tr>
                      <td colSpan="7" style={{textAlign: 'center', padding: '20px'}}>No hay citas pendientes.</td>
                  </tr>
              ) : (
                  appointments.map((appt) => (
                    <tr key={appt.id}>
                      <td>{formatDate(appt.fecha_hora)}</td>
                      <td>{formatTime(appt.fecha_hora)}</td>
                      
                      {/* CLIENTE: Acceso directo (Corregido) */}
                      <td>
                          {appt.cliente 
                              ? `${appt.cliente.nombres} ${appt.cliente.apellidos}`
                              : 'Cliente desconocido'}
                          <br/>
                          {/* Usamos optional chaining por seguridad */}
                          <small style={{color: 'b4b2b7'}}>@{appt.cliente?.username}</small>
                      </td>

                      {/* BARBERO: Acceso directo (Corregido) */}
                      <td>
                          {appt.barbero 
                              ? `${appt.barbero.nombres} ${appt.barbero.apellidos}` 
                              : 'Sin asignar'}
                      </td>

                      <td>{appt.servicio?.nombre}</td>
                      
                      <td>
                          <span className={`${styles.badge} ${styles[appt.estado]}`}>
                              {appt.estado}
                          </span>
                      </td>

                      <td>
                        <div className={styles['actions-cell']}>
                          
                          {/* Acciones (Se mantienen igual) */}
                          {/*appt.estado === 'PENDIENTE' && (
                              <CheckIcon 
                                className={`${styles['action-icon']} ${styles['confirm-icon']}`}
                                onClick={() => handleConfirm(appt.id)}
                                title="Confirmar Cita"
                              />
                          )*/}

                          <ViewDetailsIcon 
                            className={styles['action-icon']} 
                            onClick={() => handleOpenDetailsModal(appt.id)} 
                            title="Ver Detalles"
                          />
                          
                          <EditIcon 
                            className={styles['action-icon']} 
                            onClick={() => handleEdit(appt.id)} 
                            title="Editar / Reprogramar"
                          />
                          
                          <DeleteIcon 
                            className={`${styles['action-icon']} ${styles['delete-icon']}`} 
                            onClick={() => handleCancel(appt.id)} 
                            title="Cancelar Cita"
                          />
                        </div>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Modal de Detalles */}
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

export default AdminAppointmentsPage;