import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal/Modal';
import AppointmentDetailsAdminModal from '../../components/layout/AppointmentDetailsAdminModal/AppointmentDetailsAdminModal';
import { appointmentService } from '../../services/appointmentService';
import styles from './AppointmentHistoryPage.module.css';

import { ReactComponent as ViewDetailsIcon } from '../../assets/icons/attention-detail.svg';

const AppointmentHistoryPage = () => {
  const navigate = useNavigate();

  // Estados
  const [historyAppointments, setHistoryAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados del modal
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);

  // Carga de datos
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        // Obtenemos todas las citas
        const data = await appointmentService.getAllAppointments();
        
        // Filtramos: Solo COMPLETADA o CANCELADA
        const historyData = data.filter(appt => 
            appt.estado === 'COMPLETADA' || appt.estado === 'CANCELADA'
        );

        // Ordenamos: Las más recientes primero (Descendente)
        historyData.sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora));

        setHistoryAppointments(historyData);
      } catch (err) {
        console.error("Error cargando historial:", err);
        setError("No se pudo cargar el historial de citas.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  // Handlers
  const handleOpenDetailsModal = (appId) => {
    setSelectedAppointmentId(appId);
    setIsDetailsModalOpen(true);
  };

  const handleCloseDetailsModal = () => setIsDetailsModalOpen(false);

  // Helpers de formato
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

  // Renderizado
  if (loading) return <div className={styles['page-container']}><p className={styles.loading}>Cargando historial...</p></div>;
  if (error) return <div className={styles['page-container']}><p className={styles.error}>{error}</p></div>;

  return (
    <div className={styles['page-container']}>
      <main className={styles['appointment-history-content']}>
        <header className={styles['page-header']}>
          <div>
            <h1>Historial de Citas - Admin</h1>
            <p style={{textAlign: 'left'}}>Citas concluidas o canceladas.</p>
          </div>
          
          <div className={styles['header-buttons-container']}>
            <button className={styles['add-button']} onClick={() => navigate('/admin/crear-cita')}>
                + Nueva Cita
            </button>
            <button className={styles['add-button']} onClick={() => navigate('/admin/citas')}>
              Volver
            </button>
          </div>
        </header>

        <div className={styles['table-container']}>
          <table className={styles['data-table']}>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Servicio</th>
                <th>Cliente</th>
                <th>Barbero</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {historyAppointments.length === 0 ? (
                  <tr>
                      <td colSpan="7" style={{textAlign: 'center', padding: '30px', color: '#666'}}>
                          No hay historial de citas aún.
                      </td>
                  </tr>
              ) : (
                  historyAppointments.map((appt) => (
                    <tr key={appt.id}>
                      <td>{formatDate(appt.fecha_hora)}</td>
                      <td>{formatTime(appt.fecha_hora)}</td>
                      
                      <td>
                          <strong>{appt.servicio?.nombre}</strong>
                          <br/>
                          <small style={{color: '#42d135ff'}}>${appt.servicio?.precio}</small>
                      </td>

                      {/* CLIENTE: Acceso directo (JSON plano de /citas/) */}
                      <td>
                          {appt.cliente 
                              ? `${appt.cliente.nombres} ${appt.cliente.apellidos}`
                              : 'Desconocido'}
                      </td>

                      {/* BARBERO */}
                      <td>
                          {appt.barbero 
                              ? `${appt.barbero.nombres} ${appt.barbero.apellidos}`
                              : 'Sin asignar'}
                      </td>

                      {/* ESTADO (Badge) */}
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
                            title="Ver Detalles Completos"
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

      {/* Modal solo lectura */}
      <Modal isOpen={isDetailsModalOpen} onClose={handleCloseDetailsModal}>
        <AppointmentDetailsAdminModal 
          selectedAppointmentId={selectedAppointmentId} 
          onClose={handleCloseDetailsModal}
          onEdit={() => {}} 
          showEditButton={false}
        />
      </Modal>
    </div>
  );
};

export default AppointmentHistoryPage;