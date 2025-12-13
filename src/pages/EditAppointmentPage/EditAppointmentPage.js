import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { appointmentService } from '../../services/appointmentService';
import styles from '../CreateAppointmentPage/CreateAppointmentPage.module.css'; 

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

const EditAppointmentPage = () => {
  const { id } = useParams(); // Obtenemos el ID de la cita de la URL
  const navigate = useNavigate();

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

  // Cargar horarios disponibles
  useEffect(() => {
      const fetchAvailability = async () => {
          if (!selectedBarberId || !selectedDate) return;
          
          setLoadingTimes(true);
          // Nota: No borramos availableTimes inmediatamente para evitar parpadeos si ya teníamos uno seleccionado
          
          try {
              const dateStr = formatDateForApi(selectedDate);
              const times = await appointmentService.getAvailability(selectedBarberId, dateStr);
              
              // Simulación si no hay endpoint
              const timeList = (times && times.length > 0) ? times : ['10:00', '11:00', '12:00', '16:00', '17:00'];
              
              setAvailableTimes(timeList);

          } catch (error) {
              console.error(error);
          } finally {
              setLoadingTimes(false);
          }
      };

      // Solo ejecutamos esto si ya terminamos la carga inicial (loading === false)
      // para no sobreescribir la hora pre-cargada innecesariamente
      if (!loading) {
          fetchAvailability();
      }
  }, [selectedBarberId, selectedDate, loading]);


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
          navigate('/clientes/mis-citas');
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
                <button className={styles['button-secondary']} onClick={() => navigate('/clientes/mis-citas')}>
                    Cancelar
                </button>
            </div>
        </div>

      </main>
    </div>
  );
};

export default EditAppointmentPage;