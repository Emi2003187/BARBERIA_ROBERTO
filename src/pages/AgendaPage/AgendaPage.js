import React, { useState, useEffect, useMemo } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import styles from './AgendaPage.module.css';
import Modal from '../../components/common/Modal/Modal';
import AppointmentDetailsModal from '../../components/layout/AppointmentDetailsModal/AppointmentDetailsModal';
import { useAuth } from '../../context/AuthContext';
import { appointmentService } from '../../services/appointmentService';

// Helper para formato de fecha YYYY-MM-DD local
const toLocalDateString = (date) => {
    const d = new Date(date);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); // Ajuste a local
    return d.toISOString().split('T')[0];
};

const AgendaPage = () => {
  const { user } = useAuth();
  const [date, setDate] = useState(new Date());
  
  // Estados de datos
  const [appointments, setAppointments] = useState([]); // Lista plana de la API
  const [loading, setLoading] = useState(true);
  
  // Estados del modal
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedDayDate, setSelectedDayDate] = useState(null); // String YYYY-MM-DD
  const [modalAppointments, setModalAppointments] = useState([]); // Citas del día seleccionado

  // Carga de citas
  const fetchAppointments = async () => {
      if (!user) return;
      try {
          setLoading(true);
          // Usamos el ID de usuario del barbero
          const data = await appointmentService.getAppointmentsByBarber(user.id);
          setAppointments(data);
      } catch (error) {
          console.error("Error cargando agenda:", error);
      } finally {
          setLoading(false);
      }
  };

  useEffect(() => {
      fetchAppointments();
  }, [user]);

  // Agrupación de citas para el calendario
  // Creamos un diccionario: { '2025-10-30': [cita1, cita2], ... }
  const appointmentsByDate = useMemo(() => {
      const groups = {};
      appointments.forEach(appt => {
          // Extraemos la fecha (YYYY-MM-DD) de la fecha_hora
          const dateKey = appt.fecha_hora.split('T')[0]; 
          
          if (appt.estado === 'PENDIENTE' || appt.estado === 'CONFIRMADA') {
              if (!groups[dateKey]) groups[dateKey] = [];
              groups[dateKey].push(appt);
          }
      });
      return groups;
  }, [appointments]);

  // Clasificación del historial
  const historyList = useMemo(() => {
      const now = new Date();
      return appointments.filter(appt => {
          const apptDate = new Date(appt.fecha_hora);
          return apptDate < now || appt.estado === 'CANCELADA' || appt.estado === 'COMPLETADA';
      }).sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora)); // Orden descendente
  }, [appointments]);


  const tileContent = ({ date, view }) => {
      if (view === 'month') {
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const dateKey = `${year}-${month}-${day}`;

          const dayAppointments = appointmentsByDate[dateKey];

          return (
              dayAppointments && dayAppointments.length > 0 && (
                  <div 
                      className={styles['appointment-info-wrapper']}
                      onClick={(e) => {
                          e.stopPropagation();
                          handleDayClick(dateKey, dayAppointments);
                      }}
                  >
                      <div className={styles['appointment-info']}>
                          {dayAppointments.length} citas
                      </div>
                  </div>
              )
          );
      }
      return null;
  };

  // Abrir modal
  const handleDayClick = (dateKey, dayAppts) => {
      setSelectedDayDate(dateKey);
      setModalAppointments(dayAppts); // Pasamos las citas ya filtradas
      setIsDetailsModalOpen(true);
  };

  // Actualizar estado
  const handleStatusChange = async (apptId, newStatus) => {
      try {
          await appointmentService.updateAppointmentStatus(apptId, newStatus);
          // Recargamos todo para refrescar calendario e historial
          fetchAppointments(); 
          // cerrar modal o actualizar lista local del modal
      } catch (error) {
          alert("Error actualizando cita: " + error.message);
      }
  };

  return (
    <div className={styles['page-container']}>
      <main className={styles['agenda-content']}>
        <header className={styles['agenda-header']}>
          <h1>Agenda del Barbero</h1>
          <p>Gestiona tus citas programadas.</p>
        </header>

        <div className={styles['agenda-calendar-container']}>
          <Calendar
            onChange={setDate}
            value={date}
            tileContent={tileContent}
            locale="es-ES"
          />
        </div>

        {/* SECCIÓN HISTORIAL */}
        <div className={styles['history-section']}>
            <h2>Historial de Citas</h2>
            <div className={styles['table-container']}>
                <table className={styles['history-table']}>
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Cliente</th>
                            <th>Servicio</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {historyList.length === 0 ? (
                            <tr><td colSpan="4">No hay historial reciente.</td></tr>
                        ) : (
                            historyList.map(appt => (
                                <tr key={appt.id}>
                                    <td>{new Date(appt.fecha_hora).toLocaleString()}</td>
                                    <td>{appt.cliente.nombres} {appt.cliente.apellidos}</td>
                                    <td>{appt.servicio.nombre}</td>
                                    <td>
                                        <span className={`${styles.badge} ${styles[appt.estado]}`}>
                                            {appt.estado}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>

      </main>

      {/* MODAL DETALLES */}
      <Modal isOpen={isDetailsModalOpen} onClose={() => setIsDetailsModalOpen(false)}>
        {isDetailsModalOpen && (
            <AppointmentDetailsModal 
                date={selectedDayDate}
                appointments={modalAppointments} // Pasamos la lista
                onStatusChange={handleStatusChange} // Pasamos la función
                onClose={() => setIsDetailsModalOpen(false)} 
            />
        )}
      </Modal>

    </div>
  );
};

export default AgendaPage;