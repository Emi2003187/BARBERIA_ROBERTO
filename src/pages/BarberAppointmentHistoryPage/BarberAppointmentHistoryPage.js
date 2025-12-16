import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/common/Modal/Modal';
import AppointmentDetailsAdminModal from '../../components/layout/AppointmentDetailsAdminModal/AppointmentDetailsAdminModal';
import { appointmentService } from '../../services/appointmentService';
import styles from '../AppointmentHistoryPage/AppointmentHistoryPage.module.css'; 

import { ReactComponent as ViewDetailsIcon } from '../../assets/icons/attention-detail.svg';

const BarberAppointmentHistoryPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [historyAppointments, setHistoryAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        // Citas del Barbero
        const data = await appointmentService.getAppointmentsByBarber(user.id);
        
        // Filtro Historial (Completada/Cancelada)
        const historyData = data.filter(appt => 
            appt.estado === 'COMPLETADA' || appt.estado === 'CANCELADA'
        );

        historyData.sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora));

        setHistoryAppointments(historyData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  const handleOpenDetailsModal = (id) => {
    setSelectedAppointmentId(id);
    setIsDetailsModalOpen(true);
  };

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

  if (loading) return <div className={styles['page-container']}><p className={styles.loading}>Cargando historial...</p></div>;

  return (
    <div className={styles['page-container']}>
      <main className={styles['appointment-history-content']}>
        <header className={styles['page-header']}>
          <div>
            <h1 style={{ textAlign: 'left' }}>Mi Historial</h1>
            <p>Citas concluidas o canceladas.</p>
          </div>
          
          <div className={styles['header-buttons-container']}>
            <button className={styles['add-button']} onClick={() => navigate('/barberos/citas')}>
              Volver a Agenda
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
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {historyAppointments.length === 0 ? (
                  <tr>
                      <td colSpan="6" style={{textAlign: 'center', padding: '30px', color: '#666'}}>
                          Historial vacío.
                      </td>
                  </tr>
              ) : (
                  historyAppointments.map((appt) => (
                    <tr key={appt.id}>
                      <td>{formatDate(appt.fecha_hora)}</td>
                      <td>{formatTime(appt.fecha_hora)}</td>
                      
                      <td>
                          <strong>{appt.servicio?.nombre}</strong>
                      </td>

                      <td>
                           {/* Ajustar según cómo venga el objeto cliente en tu endpoint filtrado */}
                          {appt.cliente 
                              ? (appt.cliente.nombres ? `${appt.cliente.nombres} ${appt.cliente.apellidos}` : `${appt.cliente.usuario?.nombres} ${appt.cliente.usuario?.apellidos}`)
                              : 'Desconocido'}
                      </td>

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

      <Modal isOpen={isDetailsModalOpen} onClose={() => setIsDetailsModalOpen(false)}>
        <AppointmentDetailsAdminModal 
          selectedAppointmentId={selectedAppointmentId} 
          onClose={() => setIsDetailsModalOpen(false)}
          onEdit={() => {}} 
          showEditButton={false} 
        />
      </Modal>
    </div>
  );
};

export default BarberAppointmentHistoryPage;