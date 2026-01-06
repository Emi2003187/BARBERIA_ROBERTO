import { useEffect, useMemo, useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

import styles from '../../../../Barbershop-main/src/pages/AgendaPage/AgendaPage.module.css';
import Modal from 'barbershop-main/src/components/common/Modal/Modal';
import AppointmentDetailsModal from 'barbershop-main/src/components/layout/AppointmentDetailsModal/AppointmentDetailsModal';
import { appointmentService } from 'barbershop-main/src/services/appointmentService';

type Appointment = {
  id: number | string;
  fecha_hora: string;
  estado?: string;
  cliente?: {
    nombres?: string;
    apellidos?: string;
    username?: string;
  };
  barbero?: {
    nombres?: string;
    apellidos?: string;
  };
  servicio?: {
    nombre?: string;
  };
};

export default function AdminAgendaPage() {
  const [date, setDate] = useState<Date>(new Date());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedDayDate, setSelectedDayDate] = useState<string | null>(null);
  const [modalAppointments, setModalAppointments] = useState<Appointment[]>([]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const data = await appointmentService.getAllAppointments();
      const list: Appointment[] = Array.isArray(data) ? data : (data?.results ?? []);
      setAppointments(list);
    } catch (error) {
      console.error('Error cargando agenda (admin):', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const appointmentsByDate = useMemo(() => {
    const groups: Record<string, Appointment[]> = {};
    appointments.forEach((appt) => {
      const dateKey = appt.fecha_hora?.split('T')?.[0];
      if (!dateKey) return;

      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(appt);
    });
    return groups;
  }, [appointments]);

  const historyList = useMemo(() => {
    return [...appointments].sort(
      (a, b) => new Date(b.fecha_hora).getTime() - new Date(a.fecha_hora).getTime()
    );
  }, [appointments]);

  const handleDayClick = (dateKey: string, dayAppts: Appointment[]) => {
    setSelectedDayDate(dateKey);
    setModalAppointments(dayAppts);
    setIsDetailsModalOpen(true);
  };

  const tileContent = ({ date, view }: { date: Date; view: string }) => {
    if (view !== 'month') return null;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateKey = `${year}-${month}-${day}`;

    const dayAppointments = appointmentsByDate[dateKey];

    return (
      dayAppointments &&
      dayAppointments.length > 0 && (
        <div
          className={styles['appointment-info-wrapper']}
          onClick={(e) => {
            e.stopPropagation();
            handleDayClick(dateKey, dayAppointments);
          }}
        >
          <div className={styles['appointment-info']}>{dayAppointments.length} citas</div>
        </div>
      )
    );
  };

  return (
    <div className={styles['page-container']}>
      <main className={styles['agenda-content']}>
        <header className={styles['agenda-header']}>
          <h1>Agenda General (Admin)</h1>
          <p>Consulta todas las citas de todos los barberos (solo lectura).</p>
          {loading && <p>Cargando...</p>}
        </header>

        <div className={styles['agenda-calendar-container']}>
          <Calendar onChange={(value) => setDate(value as Date)} value={date} tileContent={tileContent} locale="es-ES" />
        </div>

        <div className={styles['history-section']}>
          <h2>Historial de Citas</h2>
          <div className={styles['table-container']}>
            <table className={styles['history-table']}>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Barbero</th>
                  <th>Servicio</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {historyList.length === 0 ? (
                  <tr>
                    <td colSpan={5}>No hay historial reciente.</td>
                  </tr>
                ) : (
                  historyList.map((appt) => (
                    <tr key={appt.id}>
                      <td>{new Date(appt.fecha_hora).toLocaleString()}</td>
                      <td>
                        {appt.cliente?.nombres} {appt.cliente?.apellidos}
                      </td>
                      <td>
                        {appt.barbero?.nombres} {appt.barbero?.apellidos}
                      </td>
                      <td>{appt.servicio?.nombre}</td>
                      <td>
                        <span className={`${styles.badge} ${styles[appt.estado ?? '']}`}>{appt.estado}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Modal isOpen={isDetailsModalOpen} onClose={() => setIsDetailsModalOpen(false)}>
        {isDetailsModalOpen && (
          <AppointmentDetailsModal
            date={selectedDayDate}
            appointments={modalAppointments}
            readOnly={true}
            onClose={() => setIsDetailsModalOpen(false)}
          />
        )}
      </Modal>
    </div>
  );
}
