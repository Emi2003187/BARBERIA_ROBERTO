import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal/Modal';
import AppointmentForm from '../../components/layout/AppointmentForm/AppointmentForm';
import AppointmentDetailsAdminModal from '../../components/layout/AppointmentDetailsAdminModal/AppointmentDetailsAdminModal';
import styles from './AdminAppointmentsPage.module.css';

import { ReactComponent as EditIcon } from '../../assets/icons/file-edit.svg';
import { ReactComponent as DeleteIcon } from '../../assets/icons/trash-xmark.svg';
import { ReactComponent as ViewDetailsIcon } from '../../assets/icons/attention-detail.svg';

// Datos de muestra para la vista de admin
const sampleAppointments = [
  { 
    id: 'c1', 
    date: '2025-08-19', // Usamos formato ISO para pasar al modal
    services: 'Corte con fade (30 mins), Cera para peinar Calaverita Studio(x2)', 
    client: 'mauris',
    barber: 'José Martínez', 
    time: '12:30 PM', 
  },
  { 
    id: 'c2', 
    date: '2025-10-03',
    services: 'Retoque general (30 mins)', 
    client: 'pollitomx',
    barber: 'Dorito', 
    time: '3:00 PM', 
  },
  { 
    id: 'c3', 
    date: '2025-10-15',
    services: 'Corte aesthetic supremo (60 mins)', 
    client: 'eduardo23',
    barber: 'Juan Pérez', 
    time: '5:30 PM', 
  },
];

const AdminAppointmentsPage = () => {
  const navigate = useNavigate(); // Inicializamos useNavigate
  // Estado para el modal de Crear/Editar
  const [editingAppointment, setEditingAppointment] = useState(null);
  
  // Estado para el modal de 'Ver Detalles'
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedAppointmentIdForDetails, setSelectedAppointmentIdForDetails] = useState(null); // ID de la cita para el modal de detalles

  const handleOpenCreateModal = () => setEditingAppointment({});
  const handleOpenEditModal = (appointment) => setEditingAppointment(appointment);
  const handleCloseEditModal = () => setEditingAppointment(null);

  // Funciones para el modal de 'Ver Detalles'
  const handleOpenDetailsModal = (appointmentId) => {
    setSelectedAppointmentIdForDetails(appointmentId);
    setIsDetailsModalOpen(true);
  };
  const handleCloseDetailsModal = () => setIsDetailsModalOpen(false);

  // Función para manejar la acción de 'Editar' desde el modal de detalles
  const handleEditFromDetailsModal = (appointmentData) => {
    setIsDetailsModalOpen(false); // Cierra el modal de detalles
    setEditingAppointment(appointmentData); // Abre el modal de edición con los datos
  };
  
  // Formateador de fecha simple para mostrar en la tabla
  const formatDateForDisplay = (isoDate) => {
    // Asegura que 'isoDate' sea una fecha válida antes de intentar formatear
    if (!isoDate) return '';
    const parts = isoDate.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`; // Convierte YYYY-MM-DD a DD/MM/YYYY
    }
    return isoDate; // Devuelve original si no es formato esperado
  };

  return (
    <div className={styles['page-container']}>
      <main className={styles['admin-appointments-content']}>
        <header className={styles['page-header']}>
          <h1>Manejo de Citas - Admin</h1>
          <p>Aquí se muestran las citas que están pendientes.</p>
          {/* Contenedor para los botones */}
          <div className={styles['header-buttons-container']}>
            {/*<button className='add-button' onClick={handleOpenCreateModal}>
              Programar Cita
            </button>*/}
            <button className={styles['add-button']} onClick={() => navigate('/admin/crear-cita')}>Crear Cita</button>
            <button className={styles['add-button']} onClick={() => navigate('/admin/citas/historial')}>Historial</button>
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
              {sampleAppointments.map((app) => (
                <tr key={app.id}>
                  <td>{formatDateForDisplay(app.date)}</td>
                  <td>{app.services}</td>
                  <td>{app.client}</td>
                  <td>{app.barber}</td>
                  <td>{app.time}</td>
                  <td>
                    <div className={styles['actions-cell']}>
                      <ViewDetailsIcon className={styles['action-icon']} onClick={() => handleOpenDetailsModal(app.id)} />
                      <EditIcon className={styles['action-icon']} onClick={() => handleOpenEditModal(app)} />
                      <DeleteIcon className={styles['action-icon']} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Modal para Crear/Editar Cita (reutilizado) */}
      <Modal isOpen={editingAppointment !== null} onClose={handleCloseEditModal}>
        <AppointmentForm 
          onClose={handleCloseEditModal}
          initialData={editingAppointment}
        />
      </Modal>

      {/* Modal para ver Detalles de la Cita (administrador) */}
      <Modal isOpen={isDetailsModalOpen} onClose={handleCloseDetailsModal}>
        <AppointmentDetailsAdminModal 
          selectedAppointmentId={selectedAppointmentIdForDetails} // Pasamos el ID de la cita
          onClose={handleCloseDetailsModal}
          onEdit={handleEditFromDetailsModal} // Pasamos la función para 'Editar'
        />
      </Modal>
    </div>
  );
};

export default AdminAppointmentsPage;