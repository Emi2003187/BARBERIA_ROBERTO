import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal/Modal';
import AppointmentDetailsAdminModal from '../../components/layout/AppointmentDetailsAdminModal/AppointmentDetailsAdminModal';
import styles from './AppointmentHistoryPage.module.css';

import { ReactComponent as ViewDetailsIcon } from '../../assets/icons/attention-detail.svg';

// Datos de muestra con fechas pasadas para simular el historial
const sampleHistory = [
  { id: 'h1', date: '2025-09-05', services: 'Corte con fade (30 mins), Cera...', client: 'mauris', barber: 'José Martínez', time: '12:30 PM' },
  { id: 'h2', date: '2025-09-03', services: 'Retoque general (30 mins)', client: 'pollitomx', barber: 'Dorito', time: '3:00 PM' },
  { id: 'h3', date: '2025-09-02', services: 'Corte aesthetic supremo (60 mins)', client: 'eduardo23', barber: 'Juan Pérez', time: '5:30 PM' },
  { id: 'h4', date: '2025-08-29', services: 'Corte con fade (30 mins), Cera...', client: 'mauris', barber: 'José Martínez', time: '12:30 PM' },
  { id: 'h5', date: '2025-08-28', services: 'Retoque general (30 mins)', client: 'pollitomx', barber: 'Dorito', time: '3:00 PM' },
  { id: 'h6', date: '2025-08-27', services: 'Corte aesthetic supremo (60 mins)', client: 'eduardo23', barber: 'Juan Pérez', time: '5:30 PM' },
  { id: 'h7', date: '2025-08-26', services: 'Corte con fade (30 mins), Cera...', client: 'mauris', barber: 'José Martínez', time: '12:30 PM' },
];

const AppointmentHistoryPage = () => {
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);
  const navigate = useNavigate(); // Inicializamos useNavigate

  const handleOpenDetailsModal = (appId) => {
    setSelectedAppointmentId(appId);
    setIsDetailsModalOpen(true);
  };
  const handleCloseDetailsModal = () => setIsDetailsModalOpen(false);

  // Formateador de fecha simple
  const formatDateForDisplay = (isoDate) => {
    if (!isoDate) return '';
    const parts = isoDate.split('-');
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  return (
    <div className={styles['page-container']}>
      <main className={styles['appointment-history-content']}>
        <header className={styles['page-header']}>
          <h1>Historial de Citas - Admin</h1>
          <p>Aquí se muestran las citas que han concluido.</p>
          <div className={styles['header-buttons-container']}>
            <button className={styles['add-button']}>Programar Cita</button>
            {/* Botón 'Volver' que navega a la página anterior */}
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
                <th>Servicio(s)</th>
                <th>Cliente</th>
                <th>Barbero</th>
                <th>Hora</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {sampleHistory.map((app) => (
                <tr key={app.id}>
                  <td>{formatDateForDisplay(app.date)}</td>
                  <td>{app.services}</td>
                  <td>{app.client}</td>
                  <td>{app.barber}</td>
                  <td>{app.time}</td>
                  <td>
                    <div className={styles['actions-cell']}>
                      <ViewDetailsIcon className={styles['action-icon']} onClick={() => handleOpenDetailsModal(app.id)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      <Modal isOpen={isDetailsModalOpen} onClose={handleCloseDetailsModal}>
        <AppointmentDetailsAdminModal 
          selectedAppointmentId={selectedAppointmentId} 
          onClose={handleCloseDetailsModal}
          onEdit={() => {}} // Pasamos una función vacía o nula
          showEditButton={false} // Aquí le decimos al modal que NO muestre el botón 'Editar'
        />
      </Modal>
    </div>
  );
};

export default AppointmentHistoryPage;