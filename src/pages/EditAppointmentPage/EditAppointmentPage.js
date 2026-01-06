import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Calendar from 'react-calendar';

import 'react-calendar/dist/Calendar.css';
import { appointmentService } from '../../services/appointmentService';
import styles from '../CreateAppointmentPage/CreateAppointmentPage.module.css';
import { filterPastTimes } from '../../utils/validations';

// Helper: Combina un objeto Date y un string "HH:MM" en hora LOCAL 
// y lo devuelve en formato ISO UTC para la API.
const combineDateAndTime = (dateObj, timeStr) => {
    // Crea una copia de la fecha para no modificar el estado original
    const localDate = new Date(dateObj);
    
    // Extrae horas y minutos del string "12:30"
    const [hours, minutes] = timeStr.split(':').map(Number);
    
    // Establece la hora en el objeto fecha (esto usa la zona horaria local del navegador)
    localDate.setHours(hours);
    localDate.setMinutes(minutes);
    localDate.setSeconds(0);
    localDate.setMilliseconds(0);
    
    // Convertir a ISO string
    return localDate.toISOString();
};

// Helper para formatear fecha a YYYY-MM-DD
const formatDateForApi = (date) => {
    return date.toISOString().split('T')[0];
};

// Helper para extraer la hora "HH:MM" de un ISO String
const extractTimeFromISO = (isoString) => {
    const date = new Date(isoString);
    // Aseguramos formato HH:MM (ej. 14:30)
    return date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false });
};

// Helper de colisiones de horarios
const isSlotFree = (slotTime, serviceDuration, dayAppointments) => {
    // Minutos de la ranura candidata
    const [h, m] = slotTime.split(':').map(Number);
    const newStart = h * 60 + m;
    const newEnd = newStart + serviceDuration;

    for (let appt of dayAppointments) {
        if (appt.estado === 'CANCELADA') continue;

        const apptDate = new Date(appt.fecha_hora);
        
        // Corrección de hora local
        const apptStart = apptDate.getHours() * 60 + apptDate.getMinutes();
        
        const duration = appt.servicio?.duracion_minutos || 30;
        const apptEnd = apptStart + duration;

        // Lógica de Colisión: (InicioA < FinB) Y (FinA > InicioB)
        if (newStart < apptEnd && newEnd > apptStart) {
            return false; // Choca
        }
    }
    return true; // Libre
};

const EditAppointmentPage = () => {
  const { id } = useParams(); // Obtenemos el ID de la cita de la URL
  const navigate = useNavigate();
  const location = useLocation();

  const isAdminView = location.pathname.includes('/admin');
  const isBarberView = location.pathname.includes('/barberos');

  const handleRedirect = () => {
        if (isAdminView) {
            navigate('/admin/citas');
        } else if (isBarberView) {
            navigate('/barberos/citas');
        } else {
            navigate('/clientes/mis-citas');
        }
    };

  // Estados de datos
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  
  // Estados de selección
  const [selectedService, setSelectedService] = useState(null);
  const [selectedBarberId, setSelectedBarberId] = useState('');
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [availableTimes, setAvailableTimes] = useState([]); 
  const [selectedTime, setSelectedTime] = useState('');
  const [comments, setComments] = useState('');

  // Nota: Omitimos productos por ahora

  const [loading, setLoading] = useState(true);
  const [loadingTimes, setLoadingTimes] = useState(false);

  // Carga inicial
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                
                const [allServices, allBarbers, appointmentData] = await Promise.all([
                    appointmentService.getAllServices(),
                    appointmentService.getAllBarbers(), // Devuelve PERFILES
                    appointmentService.getAppointmentById(id) // Devuelve la cita con usuario.id
                ]);

                setServices(allServices);
                setBarbers(allBarbers);

                // Pre-llenar Servicio
                const serviceMatch = allServices.find(s => s.id === appointmentData.servicio.id);
                setSelectedService(serviceMatch);

                // Pre-llenar Barbero
                const barberProfileMatch = allBarbers.find(
                    profile => profile.usuario.id === appointmentData.barbero.id
                );

                if (barberProfileMatch) {
                    setSelectedBarberId(barberProfileMatch.id);
                }

                // Pre-llenar Fecha y Hora
                const apptDate = new Date(appointmentData.fecha_hora);
                setSelectedDate(apptDate);
                
                const timeString = extractTimeFromISO(appointmentData.fecha_hora);
                setSelectedTime(timeString);

                // Comentarios
                setComments(appointmentData.notas_cliente || '');

            } catch (error) {
                console.error("Error cargando datos:", error);
                alert("No se pudo cargar la información de la cita.");
                navigate('/clientes/citas'); 
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            loadData();
        }
    }, [id, navigate]);


  // Manejo de cambios
  const handleServiceChange = (e) => {
      const serviceId = parseInt(e.target.value);
      const serviceObj = services.find(s => s.id === serviceId);
      setSelectedService(serviceObj);
      // Al cambiar datos clave, reseteamos la hora para obligar a verificar disponibilidad
      setSelectedTime('');
      setAvailableTimes([]); 
  };

  // Cargar horarios disponibles y filtrar ocupados
  useEffect(() => {
      const fetchAvailability = async () => {
          // Necesitamos Barbero, Fecha y Servicio (para la duración) para calcular
          if (!selectedBarberId || !selectedDate || !selectedService) return;
          
          setLoadingTimes(true);
          // Nota: No borramos availableTimes inmediatamente para evitar parpadeos visuales
          
          try {
              // Traducción de ID
              const selectedProfile = barbers.find(b => b.id === parseInt(selectedBarberId));
              if (!selectedProfile) return;
              const barberUserId = selectedProfile.usuario.id;

              const dateStr = formatDateForApi(selectedDate);

              // Carga paralela
              const [potentialSlots, allAppointments] = await Promise.all([
                  appointmentService.getAvailability(selectedBarberId, dateStr),
                  appointmentService.getAppointmentsByBarber(barberUserId)
              ]);

              // Fallback si no hay horarios base
              let baseSlots = potentialSlots;
              /*if (!baseSlots || baseSlots.length === 0) {
                 baseSlots = ['Sin disponibilidad'];
              }*/

              // Filtrar citas del día seleccionado
              const dayAppointments = allAppointments.filter(appt => {
                  const apptDate = new Date(appt.fecha_hora);
                  const selected = new Date(selectedDate);
                  return apptDate.getFullYear() === selected.getFullYear() &&
                         apptDate.getMonth() === selected.getMonth() &&
                         apptDate.getDate() === selected.getDate();
              });

              // Excluir la cita actual de la edición
              // Si estamos reprogramando para el mismo día, ignoramos la cita que estamos editando (id)
              // para que no choque consigo misma.
              const otherAppointments = dayAppointments.filter(appt => appt.id !== parseInt(id));

              // Filtrar colisiones
              const finalSlots = baseSlots.filter(slot => {
                  return isSlotFree(slot, selectedService.duracion_minutos, otherAppointments);
              });

              // Filtrar horas pasadas si la fecha es hoy
                            // Pasamos los slots libres, la fecha seleccionada y 1 hora de buffer.
                            const finalRealTimeSlots = filterPastTimes(finalSlots, selectedDate, 1);
              
                            console.log(`Horarios Libres (Sin Colisión): ${finalSlots.length}`);
                            console.log(`Horarios Finales (Futuros): ${finalRealTimeSlots.length}`);
                            console.groupEnd();
              
                            console.log("Horarios Libres:", finalSlots.length);
                            console.groupEnd();
              
                            setAvailableTimes(finalRealTimeSlots);

          } catch (error) {
              console.error("Error calculando disponibilidad", error);
              setAvailableTimes([]);
          } finally {
              setLoadingTimes(false);
          }
      };

      // Ejecutar solo si no estamos en carga inicial
      if (!loading) {
          fetchAvailability();
      }
      
  }, [selectedBarberId, selectedDate, selectedService, barbers, loading, id]); // Agregamos 'id' y 'selectedService'


  // Enviar actualización PATCH
  const handleSubmit = async () => {
      if (!selectedTime) {
          alert("Por favor selecciona una hora.");
          return;
      }

      const dateTimeIso = combineDateAndTime(selectedDate, selectedTime);

      const selectedBarberProfile = barbers.find(b => b.id === parseInt(selectedBarberId));

      if (!selectedBarberProfile) {
          alert("Error identificando al barbero.");
          return;
      }

      // Extraemos el ID DE USUARIO para la creación de la cita
      const barberUserId = selectedBarberProfile.usuario.id;

      const payload = {
          barbero_id: barberUserId,
          servicio_id: selectedService.id,
          fecha_hora: dateTimeIso,
          notas_cliente: comments,
          // No enviamos estado, cliente_id, etc. si no cambian
      };

      try {
          await appointmentService.updateAppointment(id, payload);
          alert("Cita actualizada correctamente.");
          handleRedirect();
      } catch (error) {
          alert("Error al actualizar: " + error.message);
      }
  };

  if (loading) return <div className={styles['page-container']}><p style={{padding:'20px'}}>Cargando detalles de la cita...</p></div>;

  return (
    <div className={styles['page-container']}>
      <main className={`${styles['main-content']} ${styles['create-appointment-content']}`}>
        
        {/* === IZQUIERDA === */}
        <div className={styles['left-section']}>
          <h1>Editar Cita #{id}</h1>
          
          <div className={styles['form-group']}>
            <label>Servicio</label>
            <select onChange={handleServiceChange} value={selectedService ? selectedService.id : ''}>
                {services.map(s => (
                    <option key={s.id} value={s.id}>
                        {s.nombre} - ${s.precio}
                    </option>
                ))}
            </select>
          </div>

          <div className={styles['form-group']}>
            <label>Barbero</label>
            <select 
                value={selectedBarberId} 
                onChange={(e) => { setSelectedBarberId(e.target.value); setSelectedTime(''); }}
            >
                {barbers.map(profile => (
                    <option key={profile.id} value={profile.id}>
                        {profile.usuario.nombres} {profile.usuario.apellidos}
                    </option>
                ))}
            </select>
          </div>
          
          <div className={styles['form-group']}>
            <label>Comentarios</label>
            <textarea 
                rows="3" 
                value={comments} 
                onChange={(e) => setComments(e.target.value)}
            />
          </div>
        </div>

        {/* === DERECHA === */}
        <div className={styles['right-section']}>
            <h2>Reprogramar Fecha y Hora</h2>
            <div className={styles['create-appointment-calendar']}>
                <Calendar 
                    onChange={setSelectedDate}
                    value={selectedDate}
                    minDate={new Date()} 
                    locale="es-ES"
                />
            </div>

            <div className={styles['time-slots-container']}>
                {loadingTimes ? (
                    <p>Cargando horarios...</p>
                ) : availableTimes.length > 0 ? (
                    availableTimes.map(time => (
                        <button 
                            key={time}
                            className={`${styles['time-slot']} ${selectedTime === time ? styles['selected'] : ''}`}
                            onClick={() => setSelectedTime(time)}
                        >
                            {time}
                        </button>
                    ))
                ) : (
                    <p>Selecciona otra fecha.</p>
                )}
                
                {/* Visualizar hora seleccionada aunque no esté en la lista (caso borde) */}
                {selectedTime && !availableTimes.includes(selectedTime) && (
                    <button className={`${styles['time-slot']} ${styles['selected']}`}>
                        {selectedTime} (Actual)
                    </button>
                )}
            </div>

            <div className={styles['form-actions']}>
                <button className={styles['button-primary']} onClick={handleSubmit}>
                    Guardar Cambios
                </button>
                <button className={styles['button-secondary']} onClick={() => handleRedirect()}>
                    Cancelar
                </button>
            </div>
        </div>

      </main>
    </div>
  );
};

export default EditAppointmentPage;