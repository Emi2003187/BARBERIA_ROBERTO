import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import { useNavigate } from 'react-router-dom';
import 'react-calendar/dist/Calendar.css';
import { useAuth } from '../../context/AuthContext';
import { appointmentService } from '../../services/appointmentService';
import { catalogService } from '../../services/catalogService';
import styles from './CreateAppointmentPage.module.css';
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

// Helper para formatear fecha para API (YYYY-MM-DD)
const formatDateForApi = (date) => {
    return date.toISOString().split('T')[0];
};

// Helper de colisiones de horarios
const isSlotFree = (slotTime, serviceDuration, dayAppointments) => {
    // 1. Minutos de la ranura candidata
    const [h, m] = slotTime.split(':').map(Number);
    const newStart = h * 60 + m;
    const newEnd = newStart + serviceDuration;

    // console.log(`   🔎 Revisando Slot ${slotTime} (${newStart}-${newEnd})`);

    for (let appt of dayAppointments) {
        if (appt.estado === 'CANCELADA') continue;

        const apptDate = new Date(appt.fecha_hora);
        
        // --- CORRECCIÓN DE HORA LOCAL ---
        // Usamos getHours() local, no UTC
        const apptStart = apptDate.getHours() * 60 + apptDate.getMinutes();
        
        const duration = appt.servicio?.duracion_minutos || 30;
        const apptEnd = apptStart + duration;

        // console.log(`      vs Cita Existente: ${apptDate.toLocaleTimeString()} (${apptStart}-${apptEnd})`);

        // Lógica de Colisión: (InicioA < FinB) Y (FinA > InicioB)
        if (newStart < apptEnd && newEnd > apptStart) {
            console.warn(`      🔴 COLISIÓN DETECTADA: ${slotTime} choca con cita de las ${apptDate.toLocaleTimeString()}`);
            return false; // Choca
        }
    }
    return true; // Libre
};

const CreateAppointmentPage = () => {
  const { user } = useAuth(); // Usuario logueado (Cliente)
  const navigate = useNavigate();
  
  // Estados de datos para el catálogo
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [barbers, setBarbers] = useState([]);
  
  // Estados de selección
  const [selectedService, setSelectedService] = useState(null); // Objeto completo
  const [selectedProducts, setSelectedProducts] = useState([]); // Array de objetos
  const [selectedBarberId, setSelectedBarberId] = useState('');
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [availableTimes, setAvailableTimes] = useState([]); 
  const [selectedTime, setSelectedTime] = useState('');
  const [comments, setComments] = useState('');

  // Estados de carga
  const [loadingCatalogs, setLoadingCatalogs] = useState(true);
  const [loadingTimes, setLoadingTimes] = useState(false);

  // Carga inicial de catálogos
  useEffect(() => {
    const loadData = async () => {
        try {
            const [srv, prod, barbs] = await Promise.all([
                appointmentService.getAllServices(),
                catalogService.getAllProducts(),
                appointmentService.getAllBarbers()
            ]);
            setServices(srv);
            setProducts(prod);
            setBarbers(barbs);
        } catch (error) {
            console.error("Error cargando catálogos", error);
        } finally {
            setLoadingCatalogs(false);
        }
    };
    loadData();
  }, []);

  // Manejo de selección de servicio (solo 1 servicio)
  const handleServiceChange = (e) => {
      const serviceId = parseInt(e.target.value);
      const serviceObj = services.find(s => s.id === serviceId);
      setSelectedService(serviceObj);
      
      // Resetear barbero y horarios al cambiar servicio
      setSelectedBarberId('');
      setAvailableTimes([]);
      setSelectedTime('');
  };

  // Manejo de productos (múltiples)
  const handleProductAdd = (e) => {
      const prodId = parseInt(e.target.value);
      if (!prodId) return;
      
      const prodObj = products.find(p => p.id === prodId);
      // Evitar duplicados
      if (!selectedProducts.find(p => p.id === prodId)) {
          setSelectedProducts(prev => [...prev, { ...prodObj, quantity: 1 }]);
      }
  };

  const handleRemoveProduct = (id) => {
      setSelectedProducts(prev => prev.filter(p => p.id !== id));
  };

  // Carga horarios y filtra ocupados
  useEffect(() => {
      const fetchAvailability = async () => {
          if (!selectedBarberId || !selectedDate || !selectedService) return;
          
          // --- PASO 0: TRADUCCIÓN DE ID ---
          // Buscamos el objeto perfil completo usando el ID de Perfil seleccionado
          const selectedProfile = barbers.find(b => b.id === parseInt(selectedBarberId));
          
          if (!selectedProfile) {
              console.error("No se encontró el perfil del barbero en la lista local.");
              return;
          }

          // Extraemos el ID DE USUARIO (32) para el endpoint de citas
          const barberUserId = selectedProfile.usuario.id;

          // --------------------------------

          setLoadingTimes(true);
          setAvailableTimes([]); 
          
          try {
              const dateStr = formatDateForApi(selectedDate);
              console.group(`🔍 DIAGNÓSTICO PARA: ${dateStr}`);
              console.log(`Barbero Perfil ID: ${selectedBarberId} | Barbero Usuario ID: ${barberUserId}`);

              // PASO A: Horarios Base
              let potentialSlots = await appointmentService.getAvailability(selectedBarberId, dateStr);
              if (!potentialSlots || potentialSlots.length === 0) {
                 potentialSlots = ['Sin horarios disponibles'];
              }

              // PASO B: Citas Reales (Usa ID DE USUARIO - ¡CORREGIDO!)
              const allAppointments = await appointmentService.getAppointmentsByBarber(barberUserId);
              console.log("Total Citas obtenidas de API:", allAppointments.length);
              
              // PASO C: Filtrar por fecha (Manteniendo la lógica robusta que vimos antes)
              const dayAppointments = allAppointments.filter(appt => {
                  const apptDate = new Date(appt.fecha_hora);
                  const selected = new Date(selectedDate);
                  return apptDate.getFullYear() === selected.getFullYear() &&
                         apptDate.getMonth() === selected.getMonth() &&
                         apptDate.getDate() === selected.getDate();
              });

              console.log(`Citas filtradas para hoy: ${dayAppointments.length}`);

              // PASO D: Filtrar colisiones
              const finalSlots = potentialSlots.filter(slot => {
                    // Si es el mensaje de aviso, lo dejamos pasar sin verificar colisiones
                    if (slot === 'Sin horarios disponibles') return true;
                    
                    return isSlotFree(slot, selectedService.duracion_minutos, dayAppointments);
                });

              // Filtrar horas pasadas si la fecha es hoy
              // Pasamos los slots libres, la fecha seleccionada y 1 hora de buffer.
              let finalRealTimeSlots;
                // PROTECCIÓN: Si tenemos el mensaje de error, no filtramos por hora
                if (finalSlots.includes('Sin horarios disponibles')) {
                    finalRealTimeSlots = finalSlots;
                } else {
                    finalRealTimeSlots = filterPastTimes(finalSlots, selectedDate, 1);
                }

              console.log(`Horarios Libres (Sin Colisión): ${finalSlots.length}`);
              console.log(`Horarios Finales (Futuros): ${finalRealTimeSlots.length}`);
              console.groupEnd();

              console.log("Horarios Libres:", finalSlots.length);
              console.groupEnd();

              setAvailableTimes(finalRealTimeSlots);

          } catch (error) {
              console.error("Error calculando disponibilidad", error);
          } finally {
              setLoadingTimes(false);
          }
      };

      fetchAvailability();
  }, [selectedBarberId, selectedDate, selectedService, barbers]); // Agregamos 'barbers' a dependencias


  // Enviar cita
  const handleSubmit = async () => {
      if (!user) {
          alert("Debes iniciar sesión para agendar.");
          return;
      }

      if (!selectedTime || selectedTime === 'Sin horarios disponibles') {
        alert("Por favor selecciona un horario válido (hora y minutos) para continuar.");
        return;
      }
      
      // Construir fecha ISO: "2025-11-28T17:00:00"
      // Combinamos la fecha seleccionada con la hora seleccionada
      const dateTimeIso = combineDateAndTime(selectedDate, selectedTime);
      console.debug('CreateAppointmentPage: creating appointment at', dateTimeIso);

      const selectedBarberProfile = barbers.find(b => b.id === parseInt(selectedBarberId));

      if (!selectedBarberProfile) {
          alert("Error identificando al barbero.");
          return;
      }

      // Extraemos el ID de usuario para la creación de la cita
      const barberUserId = selectedBarberProfile.usuario.id;

      const payload = {
          cliente_id: user.id, // ID del usuario logueado
          barbero_id: barberUserId,
          servicio_id: selectedService.id,
          base_corte_id: null,
          fecha_hora: dateTimeIso,
          estado: 'PENDIENTE',
          es_corte_personalizado: false,
          notas_cliente: comments,
          notas_barbero: ""
      };

      try {
          await appointmentService.createAppointment(payload);
          alert("¡Cita agendada con éxito!");
          navigate('/clientes/mis-citas')
      } catch (error) {
          alert("Error al agendar: " + error.message);
      }
  };

  if (loadingCatalogs) return <div>Cargando servicios...</div>;

  return (
    <div className={styles['page-container']}>
      <main className={`${styles['main-content']} ${styles['create-appointment-content']}`}>
        
        {/* === IZQUIERDA: SERVICIOS Y BARBERO === */}
        <div className={styles['left-section']}>
          <h1>Programar una Cita</h1>
          
          {/* Selector de Servicio (Único) */}
          <div className={styles['form-group']}>
            <label>Seleccione un servicio</label>
            <select onChange={handleServiceChange} value={selectedService ? selectedService.id : ''}>
                <option value="">-- Elija un servicio --</option>
                {services.map(s => (
                    <option key={s.id} value={s.id}>
                        {s.nombre} - ${s.precio} ({s.duracion_minutos} min)
                    </option>
                ))}
            </select>
          </div>

          {/* Selector de Productos (Múltiples) */}
          <div className={styles['form-group']}>
            <label>Agregar productos (Opcional)</label>
            <select onChange={handleProductAdd} value="">
                <option value="">-- Elija un producto --</option>
                {products.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre} - ${p.precio}</option>
                ))}
            </select>
            {/* Lista de productos seleccionados */}
            {(selectedService || selectedProducts.length > 0) && (
                <div className={styles['items-table-container']}>
                    <table className={styles['items-table']}>
                        <thead>
                            <tr>
                                <th>Concepto</th>
                                <th>Precio</th>
                                <th style={{textAlign: 'center'}}>Cant.</th>
                                <th style={{textAlign: 'center'}}>Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Fila del Servicio (Si hay uno seleccionado) */}
                            {selectedService && (
                                <tr>
                                    <td>
                                        <strong>{selectedService.nombre}</strong>
                                        <br/>
                                        <small style={{color:'#666'}}>Servicio Principal ({selectedService.duracion_minutos} min)</small>
                                    </td>
                                    <td>${parseFloat(selectedService.precio).toFixed(2)}</td>
                                    <td style={{textAlign: 'center'}}>1</td>
                                    <td style={{textAlign: 'center'}}>
                                        <span style={{color: '#ccc'}}>-</span>
                                    </td>
                                </tr>
                            )}

                            {/* Filas de Productos (Mapeo dinámico) */}
                            {selectedProducts.map(product => (
                                <tr key={product.id}>
                                    <td>{product.nombre}</td>
                                    <td>${parseFloat(product.precio).toFixed(2)}</td>
                                    <td style={{textAlign: 'center'}}>
                                        {product.quantity || 1}
                                    </td>
                                    <td style={{textAlign: 'center'}}>
                                        <button 
                                            className={styles['delete-button']} 
                                            onClick={() => handleRemoveProduct(product.id)}
                                            title="Eliminar producto"
                                        >
                                            <i className="fa-solid fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        
                        {/* Fila de Total */}
                        <tfoot>
                            <tr style={{backgroundColor: '#f8f9fa', fontWeight: 'bold'}}>
                                <td style={{textAlign: 'right'}}>Total Estimado:</td>
                                <td>
                                    ${(
                                        (selectedService ? parseFloat(selectedService.precio) : 0) + 
                                        selectedProducts.reduce((acc, p) => acc + parseFloat(p.precio) * (p.quantity || 1), 0)
                                    ).toFixed(2)}
                                </td>
                                <td colspan="2"></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            )}
          </div>

          {/* Selector de Barbero (Solo si hay servicio) */}
          {selectedService && (
              <div className={styles['form-group']}>
                <label>Seleccione el barbero</label>
                <select 
                    value={selectedBarberId} 
                    onChange={(e) => setSelectedBarberId(e.target.value)}
                >
                    <option value="">-- Cualquiera disponible --</option>
                    {barbers.map(b => (
                        <option key={b.id} value={b.id}>
                            {b.usuario.nombres} {b.usuario.apellidos}
                        </option>
                    ))}
                </select>
              </div>
          )}
          
          <div className={styles['form-group']}>
            <label>Comentarios</label>
            <textarea 
                rows="3" 
                value={comments} 
                onChange={(e) => setComments(e.target.value)}
            />
          </div>
        </div>

        {/* === DERECHA: CALENDARIO Y HORAS === */}
        <div className={styles['right-section']}>
            {selectedService && selectedBarberId ? (
                <>
                    <h2>Selecciona Fecha y Hora</h2>
                    <div className={styles['create-appointment-calendar']}>
                        <Calendar 
                            onChange={setSelectedDate}
                            value={selectedDate}
                            minDate={new Date()} // Bloquea días pasados
                            locale="es-ES"
                        />
                    </div>

                    <div className={styles['time-slots-container']}>
                        {loadingTimes ? (
                            <p>Buscando horarios...</p>
                        ) : availableTimes.length > 0 ? (
                            availableTimes.map(time => {
                                // ¿Es este "horario" en realidad el mensaje de error?
                                const isInvalid = time === 'Sin horarios disponibles';

                                return (
                                    <button 
                                        key={time}
                                        // Deshabilitamos si es el mensaje inválido
                                        disabled={isInvalid}
                                        className={`${styles['time-slot']} ${selectedTime === time ? styles['selected'] : ''}`}
                                        onClick={() => {
                                            // Solo permitimos seleccionar si NO es el mensaje inválido
                                            if (!isInvalid) setSelectedTime(time);
                                        }}
                                        // Estilo visual opcional para que se vea gris/bloqueado
                                        style={isInvalid ? { 
                                            cursor: 'not-allowed', 
                                            opacity: 0.6, 
                                            backgroundColor: '#f0f0f0', 
                                            color: '#999',
                                            border: '1px solid #ddd'
                                        } : {}}
                                    >
                                        {time}
                                    </button>
                                );
                            })
                        ) : (
                            <p>No hay horarios disponibles para este día.</p>
                        )}
                    </div>

                    <div className={styles['form-actions']}>
                        <button 
                            className={styles['button-primary']} 
                            onClick={handleSubmit}
                            disabled={!selectedTime}
                        >
                            Confirmar Cita
                        </button>
                    </div>
                </>
            ) : (
                <div className={styles['right-section-placeholder']}>
                    <p>Por favor selecciona un servicio y un barbero para continuar.</p>
                </div>
            )}
        </div>

      </main>
    </div>
  );
};

export default CreateAppointmentPage;