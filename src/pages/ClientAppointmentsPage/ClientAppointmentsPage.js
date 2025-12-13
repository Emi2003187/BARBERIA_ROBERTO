import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { appointmentService } from '../../services/appointmentService';
import styles from './ClientAppointmentsPage.module.css';

import { ReactComponent as EditIcon } from '../../assets/icons/file-edit.svg';
import { ReactComponent as DeleteIcon } from '../../assets/icons/trash-xmark.svg';
import { ReactComponent as CheckIcon } from '../../assets/icons/check.svg';

const ClientAppointmentsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Carga de datos
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        // Obtenemos TODAS las citas
        const allAppointments = await appointmentService.getAllAppointments();
        
        // Filtrado explícito
        const myAppointments = allAppointments.filter(appt => appt.cliente.id === user.id);
        
        setAppointments(myAppointments);
      } catch (err) {
        console.error("Error cargando citas:", err);
        setError("No se pudieron cargar tus citas.");
      } finally {
        setLoading(false);
      }
    };

    if (user) {
        fetchAppointments();
    }
  }, [user]);

  // Lógica de cancelación
  const handleCancelAppointment = async (apptId) => {
    if (window.confirm("¿Estás seguro que deseas cancelar esta cita?")) {
        try {
            await appointmentService.cancelAppointment(apptId);
            alert("Cita cancelada correctamente.");
            
            // Actualización optimista: Cambiamos el estado localmente
            setAppointments(prev => prev.map(appt => 
                appt.id === apptId ? { ...appt, estado: 'CANCELADA' } : appt
            ));
        } catch (err) {
            alert("Error al cancelar: " + err.message);
        }
    }
  };

  // Lógica de confirmación
  const handleConfirmAppointment = async (apptId) => {
    // Confirmación visual
    if (window.confirm("¿Deseas confirmar tu asistencia a esta cita?")) {
        try {
            await appointmentService.updateAppointmentStatus(apptId, 'CONFIRMADA');
            alert("¡Gracias! Tu asistencia ha sido confirmada.");
            
            // Actualización optimista
            setAppointments(prev => prev.map(appt => 
                appt.id === apptId ? { ...appt, estado: 'CONFIRMADA' } : appt
            ));
        } catch (err) {
            alert("Error al confirmar: " + err.message);
        }
    }
  };

  // Lógica de edición
  const handleEditAppointment = (apptId) => {
      // Redirigir a la pantalla de edición
      navigate(`/clientes/mis-citas/editar/${apptId}`);
  };

  // Clasificación de citas
  const now = new Date();

  const upcomingAppointments = appointments.filter(appt => {
      const apptDate = new Date(appt.fecha_hora);
      return apptDate >= now && (appt.estado === 'PENDIENTE' || appt.estado === 'CONFIRMADA');
  });

  const historyAppointments = appointments.filter(appt => {
      const apptDate = new Date(appt.fecha_hora);
      // Es historial si la fecha ya pasó O si está cancelada/completada
      return apptDate < now || appt.estado === 'CANCELADA' || appt.estado === 'COMPLETADA';
  });

  // Helper para formatear fecha
  const formatDate = (isoString) => {
      return new Date(isoString).toLocaleString('es-MX', {
          year: 'numeric', month: 'short', day: 'numeric',
          hour: '2-digit', minute: '2-digit'
      });
  };

  // Helper para clases de estado
  const getStatusClass = (status) => {
      switch(status) {
          case 'PENDIENTE': return styles.statusPending;
          case 'CONFIRMADA': return styles.statusConfirmed;
          case 'COMPLETADA': return styles.statusCompleted;
          case 'CANCELADA': return styles.statusCancelled;
          default: return '';
      }
  };

  // Renderizado de tabla
  const AppointmentsTable = ({ data, showActions }) => (
    <table className={styles['data-table']}>
      <thead>
        <tr>
          <th>Fecha y Hora</th>
          <th>Servicio</th>
          <th>Barbero</th>
          <th>Estado</th>
          {showActions && <th>Acciones</th>}
        </tr>
      </thead>
      <tbody>
        {data.length === 0 ? (
            <tr><td colSpan="5" style={{textAlign:'center', padding:'20px'}}>No hay citas en esta sección.</td></tr>
        ) : (
            data.map((appt) => (
            <tr key={appt.id}>
                <td>{formatDate(appt.fecha_hora)}</td>
                <td>
                    <strong>{appt.servicio.nombre}</strong>
                    <br/>
                    <small>${appt.servicio.precio} MX</small>
                </td>
                <td>{appt.barbero.nombres} {appt.barbero.apellidos}</td>
                <td>
                    <span className={`${styles.statusBadge} ${getStatusClass(appt.estado)}`}>
                        {appt.estado}
                    </span>
                </td>
                {showActions && (
                <td>
                    <div className={styles['actions-cell']}>
                        {/* Solo permite editar si es PENDIENTE */}
                        {/* BOTÓN CONFIRMAR: Solo si es PENDIENTE */}
                        {appt.estado === 'PENDIENTE' && (
                            <CheckIcon 
                                className={`${styles['action-icon']} ${styles['confirm-icon']}`} 
                                title="Confirmar Asistencia"
                                onClick={() => handleConfirmAppointment(appt.id)} 
                            />
                        )}

                        {/* EDITAR: Solo si es PENDIENTE */}
                        {appt.estado === 'PENDIENTE' && (
                            <EditIcon 
                                className={styles['action-icon']} 
                                title="Modificar Cita"
                                onClick={() => handleEditAppointment(appt.id)} 
                            />
                        )}

                        {/* CANCELAR: Permitimos cancelar aunque esté confirmada */}
                        {(appt.estado === 'PENDIENTE' || appt.estado === 'CONFIRMADA') && (
                            <DeleteIcon 
                                className={`${styles['action-icon']} ${styles['cancel-icon']}`}
                                title="Cancelar Cita"
                                onClick={() => handleCancelAppointment(appt.id)} 
                            />
                        )}
                    </div>
                </td>
                )}
            </tr>
            ))
        )}
      </tbody>
    </table>
  );

  if (loading) return <div className={styles.loading}>Cargando tus citas...</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles['page-container']}>
      <main className={styles['client-appointments-content']}>
        <header className={styles['page-header']}>
          <h1>Mis Citas</h1>
          <Link to='/clientes/mis-citas/programar-cita' className={styles['add-button']}>
            Nueva Cita
          </Link>
        </header>

        {/* SECCIÓN 1: PRÓXIMAS */}
        <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Próximas Citas</h2>
            <div className={styles['table-container']}>
                <AppointmentsTable data={upcomingAppointments} showActions={true} />
            </div>
        </section>

        {/* SECCIÓN 2: HISTORIAL */}
        <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Historial</h2>
            <div className={styles['table-container']}>
                <AppointmentsTable data={historyAppointments} showActions={false} />
            </div>
        </section>

      </main>
    </div>
  );
};

export default ClientAppointmentsPage;