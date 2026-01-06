import React, { useState, useEffect, useMemo } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { useNavigate, useLocation } from 'react-router-dom';
import { userService } from '../../services/userService';
import { appointmentService } from '../../services/appointmentService';
import { catalogService } from '../../services/catalogService';
import styles from './StaffCreateAppointmentPage.module.css';
import Select from 'react-select';
import { filterPastTimes } from '../../utils/validations';

// Helper para formatear fecha para API (YYYY-MM-DD)
const formatDateForApi = (date) => {
    return date.toISOString().split('T')[0];
};

// Helper: Combina un objeto Date y un string "HH:MM" en hora LOCAL y lo devuelve en ISO
const combineDateAndTime = (dateObj, timeStr) => {
    const localDate = new Date(dateObj);
    const [hours, minutes] = timeStr.split(':').map(Number);
    localDate.setHours(hours);
    localDate.setMinutes(minutes);
    localDate.setSeconds(0);
    localDate.setMilliseconds(0);
    return localDate.toISOString();
};

// Helper para detectar colisiones de horarios
const isSlotFree = (slotTime, serviceDuration, dayAppointments) => {
    // Convertir hora del slot a minutos (ej. "14:00" -> 840)
    const [h, m] = slotTime.split(':').map(Number);
    const newStart = h * 60 + m;
    const newEnd = newStart + serviceDuration;

    for (let appt of dayAppointments) {
        if (appt.estado === 'CANCELADA') continue;

        const apptDate = new Date(appt.fecha_hora);
        // Usamos hora local del navegador
        const apptStart = apptDate.getHours() * 60 + apptDate.getMinutes();
        
        // Si el servicio de la cita guardada no trae duración, asumimos 30 min por seguridad
        const duration = appt.servicio?.duracion_minutos || 30; 
        const apptEnd = apptStart + duration;

        // Fórmula de Colisión: (InicioA < FinB) Y (FinA > InicioB)
        if (newStart < apptEnd && newEnd > apptStart) {
            return false; // ¡Choca!
        }
    }
    return true; // Libre
};

const StaffCreateAppointmentPage = () => {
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

    // Carga inicial de catálogos (servicios, productos, barberos y clientes)
    useEffect(() => {
        const loadData = async () => {
            try {
                console.debug('StaffCreateAppointmentPage: fetching catalogs...');
                const [srv, prod, barbs, clientProfiles] = await Promise.all([
                    appointmentService.getAllServices(),
                    catalogService.getAllProducts(),
                    appointmentService.getAllBarbers(),
                    userService.getAllUserProfiles(),
                ]);

                console.debug('StaffCreateAppointmentPage: catalogs fetched', {
                    services: Array.isArray(srv) ? srv.length : srv,
                    products: Array.isArray(prod) ? prod.length : prod,
                    barbers: Array.isArray(barbs) ? barbs.length : barbs,
                    clients: Array.isArray(clientProfiles) ? clientProfiles.length : clientProfiles,
                });

                setServices(srv || []);
                setProducts(prod || []);
                setBarbers(barbs || []);
                setClients(clientProfiles || []);
            } catch (error) {
                console.error('StaffCreateAppointmentPage: error cargando catálogos (staff):', error);
            } finally {
                console.debug('StaffCreateAppointmentPage: loadData complete; setting loadingCatalogs=false');
                setLoadingCatalogs(false);
            }
        };

        loadData();
    }, []);

  // Estados de clientes
  const [clients, setClients] = useState([]); // Lista de clientes
  const [selectedClientId, setSelectedClientId] = useState(''); // ID seleccionado

  // Usamos useMemo para que no se recalcule en cada render, solo cuando 'clients' cambie.
  const clientOptions = useMemo(() => {
    return clients.map(profile => ({
        // El valor real que necesitamos para la API (ID de Usuario)
        value: profile.usuario.id, 
        // Lo que se muestra en la lista y por lo que se puede buscar
        label: `${profile.usuario.nombres} ${profile.usuario.apellidos} (${profile.usuario.username})` 
    }));
  }, [clients]);

  // Carga horarios disponibles con filtro de colisiones
  useEffect(() => {
    
      const fetchAvailability = async () => {
          // Necesitamos Servicio, Barbero y Fecha para calcular
          if (!selectedBarberId || !selectedDate || !selectedService) return;
          
          setLoadingTimes(true);
          setAvailableTimes([]); 
          
          try {
              // Traducción de ID
              const barberProfile = barbers.find(b => b.id === parseInt(selectedBarberId));
              if (!barberProfile) return;
              const barberUserId = barberProfile.usuario.id;

              const dateStr = formatDateForApi(selectedDate);

              // Carga paralela
              const [potentialSlots, allAppointments] = await Promise.all([
                  appointmentService.getAvailability(selectedBarberId, dateStr), // Usa ID Perfil
                  appointmentService.getAppointmentsByBarber(barberUserId)       // Usa ID Usuario
              ]);

              // Fallback si no hay horarios base
              let baseSlots = potentialSlots;
              /*if (!baseSlots || baseSlots.length === 0) {
                   baseSlots = ['Sin disponibilidad'];
              }*/

              // Filtrar citas del día
              const dayAppointments = allAppointments.filter(appt => {
                  const apptDate = new Date(appt.fecha_hora);
                  const selected = new Date(selectedDate);
                  
                  // Comparación estricta de Año, Mes y Día local
                  return apptDate.getFullYear() === selected.getFullYear() &&
                         apptDate.getMonth() === selected.getMonth() &&
                         apptDate.getDate() === selected.getDate();
              });

              // Filtrar colisiones
              const finalSlots = baseSlots.filter(slot => {
                  return isSlotFree(slot, selectedService.duracion_minutos, dayAppointments);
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
              // En caso de error crítico, al menos mostramos lista vacía para no romper la UI
              setAvailableTimes([]);
          } finally {
              setLoadingTimes(false);
          }
      };

      fetchAvailability();
  }, [selectedBarberId, selectedDate, selectedService, barbers]); // Agregamos 'barbers' a dependencias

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

  // Carga horarios disponibles
  useEffect(() => {
      const fetchAvailability = async () => {
          if (!selectedBarberId || !selectedDate) return;
          
          setLoadingTimes(true);
          setAvailableTimes([]); // Limpiar anteriores
          
          try {
              const dateStr = formatDateForApi(selectedDate);
                      // Llamada al endpoint "Inteligente"
              const times = await appointmentService.getAvailability(selectedBarberId, dateStr);
              
              if (!times || times.length === 0) {
                  // Simulación temporal
                  //setAvailableTimes(['Sin disponibilidad']); 
              } else {
                  // Filtramos horas pasadas (caso de fecha = hoy)
                  const futureTimes = filterPastTimes(times, selectedDate, 1);
                  setAvailableTimes(futureTimes);
              }
          } catch (error) {
              console.error("Error obteniendo disponibilidad", error);
          } finally {
              setLoadingTimes(false);
          }
      };

      fetchAvailability();
  }, [selectedBarberId, selectedDate]);


  // Enviar cita
  const handleSubmit = async () => {
      if (!selectedClientId) {
          alert("Por favor selecciona un cliente para la cita.");
          return;
      }

      // Buscamos el perfil completo del barbero seleccionado
      const barberProfile = barbers.find(b => b.id === parseInt(selectedBarberId));
      
      if (!barberProfile) {
          alert("Error: No se ha identificado al barbero.");
          return;
      }

      // Extraemos el ID REAL del usuario para la cita
      const realBarberUserId = barberProfile.usuario.id;
      
      // Construir fecha ISO usando zona local para evitar desfases
      const dateTimeIso = combineDateAndTime(selectedDate, selectedTime);
      console.debug('StaffCreateAppointmentPage: creating appointment at', dateTimeIso);

      const payload = {
          cliente_id: selectedClientId,
          barbero_id: realBarberUserId,
          servicio_id: selectedService.id,
          base_corte_id: null,
          fecha_hora: dateTimeIso,
          estado: 'PENDIENTE',
          es_corte_personalizado: false,
          notas_cliente: comments,
          notas_barbero: "Cita creada por staff administrativo.",
      };

      try {
          await appointmentService.createAppointment(payload);
          alert("¡Cita agendada exitosamente para el cliente!");
          handleRedirect();
      } catch (error) {
          alert("Error al agendar: " + error.message);
      }
  };

    if (loadingCatalogs) {
        console.debug('StaffCreateAppointmentPage: still loading catalogs (rendering loading placeholder)');
        return <div>Cargando servicios...</div>;
    }

    const customSelectStyles = {
        control: (provided, state) => ({
        ...provided,
        borderColor: state.isFocused ? '#1B76FC' : '#ccc',
        boxShadow: state.isFocused ? '0 0 0 1px #1B76FC' : null,
        padding: '2px',
        borderRadius: '4px',
        }),
        option: (provided, state) => ({
        ...provided,
        backgroundColor: state.isSelected ? '#1B76FC' : state.isFocused ? '#e6f0ff' : null,
        color: state.isSelected ? 'white' : '#333',
        })
    };

  return (
    <div className={styles['page-container']}>
      <main className={`${styles['main-content']} ${styles['create-appointment-content']}`}>
        
        {/* === IZQUIERDA: SERVICIOS Y BARBERO === */}
        <div className={styles['left-section']}>
          <h1>Agendar cita (staff)</h1>

            {/* Selector de usuario (cliente) */}
            <div className={styles['form-group']} style={{backgroundColor: '#f0f8ff', padding: '10px', borderRadius: '8px'}}>
                <label style={{color: '#1B76FC', fontWeight: 'bold'}}>1. Buscar Cliente</label>
                <Select
                    // Opciones transformadas
                    options={clientOptions} 
                    
                    // Manejador de cambios
                    // 'selectedOption' es el objeto { value: 1, label: 'Juan' } o null
                    onChange={(selectedOption) => setSelectedClientId(selectedOption ? selectedOption.value : '')}
                    
                    // Valor actual (Controlado)
                    // Tenemos el ID (selectedClientId), pero el componente necesita el objeto completo.
                    // Lo buscamos en las opciones.
                    value={clientOptions.find(option => option.value === selectedClientId)}
                    
                    // Props adicionales de UX
                    placeholder="Escribe para buscar..."
                    isClearable // Permite borrar la selección con una 'x'
                    isSearchable // Habilita la búsqueda por texto
                    noOptionsMessage={() => "No se encontraron clientes"}
                    
                    // Estilos
                    styles={customSelectStyles}
                />
            </div>
          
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
                    <option value="">-- Seleccione un barbero --</option>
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
                        <button className={styles['button-secondary']} onClick={() => handleRedirect()}>
                            Cancelar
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

export default StaffCreateAppointmentPage;