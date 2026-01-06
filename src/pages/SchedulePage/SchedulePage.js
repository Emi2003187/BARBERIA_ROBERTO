import React, { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import { scheduleService } from '../../services/scheduleService';
import DayCard from '../../components/layout/DayCard/DayCard';
import AdditionalSettingsCard from '../../components/layout/AdditionalSettingsCard/AdditionalSettingsCard';
import styles from './SchedulePage.module.css';

// Estructura base limpia (por defecto todo inactivo)
const defaultSchedule = {
  lunes: { id: null, active: false, entry: '09:00', exit: '17:00', breakStart: '', breakEnd: '', capacity: 0 },
  martes: { id: null, active: false, entry: '09:00', exit: '17:00', breakStart: '', breakEnd: '', capacity: 0 },
  miercoles: { id: null, active: false, entry: '09:00', exit: '17:00', breakStart: '', breakEnd: '', capacity: 0 },
  jueves: { id: null, active: false, entry: '09:00', exit: '17:00', breakStart: '', breakEnd: '', capacity: 0 },
  viernes: { id: null, active: false, entry: '09:00', exit: '17:00', breakStart: '', breakEnd: '', capacity: 0 },
  sabado: { id: null, active: false, entry: '09:00', exit: '17:00', breakStart: '', breakEnd: '', capacity: 0 },
  domingo: { id: null, active: false, entry: '09:00', exit: '17:00', breakStart: '', breakEnd: '', capacity: 0 },
  cancellationPeriod: 24,
};

const dayNames = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

// Helper para formatear hora (API "09:00:00" -> Input "09:00")
const formatTime = (timeStr) => timeStr ? timeStr.substring(0, 5) : '';

// --- Helper para convertir horas a minutos
const timeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const [hours, minutes] = timeStr.split(':').map(Number);
    return (hours * 60) + minutes;
};

// --- Helper para calcular duración por cliente
const calculateClientDuration = (dayData) => {
    // Validaciones básicas
    if (!dayData.entry || !dayData.exit || !dayData.capacity || dayData.capacity <= 0) {
        return 60; // Valor por defecto si faltan datos
    }

    const start = timeToMinutes(dayData.entry);
    const end = timeToMinutes(dayData.exit);
    
    let totalMinutes = end - start;

    // Restar descanso si existe
    if (dayData.breakStart && dayData.breakEnd) {
        const breakS = timeToMinutes(dayData.breakStart);
        const breakE = timeToMinutes(dayData.breakEnd);
        const breakDuration = breakE - breakS;
        if (breakDuration > 0) {
            totalMinutes -= breakDuration;
        }
    }

    if (totalMinutes <= 0) return 60;

    // El cálculo final: Tiempo Total / Capacidad
    return Math.floor(totalMinutes / parseInt(dayData.capacity));
};

const SchedulePage = () => {
  const [barberoProfileId, setBarberoProfileId] = useState(null);
  const [schedule, setSchedule] = useState(defaultSchedule);
  const [loading, setLoading] = useState(true);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [generalSettings, setGeneralSettings] = useState({
      max_clientes_dia: 0,
      tiempo_maximo_cliente: 60
  });

  // Carga datos
  useEffect(() => {
    const initData = async () => {
      try {
        setLoading(true);

        // A. Obtener el ID del Barbero primero
        const userData = await authService.getCurrentUser();
        
        // Verificamos si tiene perfil de barbero
        if (!userData.perfil_barbero) {
            alert("Error: Tu usuario no tiene un perfil de barbero asociado.");
            setLoading(false);
            return;
        }
        
        // Guardamos el ID correcto (ej. 1)
        const profile = userData.perfil_barbero;
        setBarberoProfileId(profile.id);

        // Carga ajustes generales del perfil
        setGeneralSettings({
            max_clientes_dia: profile.max_clientes_dia,
            tiempo_maximo_cliente: profile.tiempo_maximo_cliente
        });

        // B. Cargamos el horario
        const apiData = await scheduleService.getMySchedule(profile.id);

        console.log("Datos recibidos de la API:", apiData);
        
        const newSchedule = { ...defaultSchedule };

        if (Array.isArray(apiData)) { // Aseguramos que sea un array
          apiData.forEach(dayRecord => {
            if (!dayRecord || !dayRecord.dia_semana) {
              return; // 'continue' en el contexto de forEach
            }
            const dayKey = dayRecord.dia_semana.toLowerCase();
            if (newSchedule[dayKey]) {
              newSchedule[dayKey] = {
                id: dayRecord.id,
                active: true,
                // Mapeo de horas
                entry: formatTime(dayRecord.hora_inicio),
                exit: formatTime(dayRecord.hora_fin),
                
                breakStart: formatTime(dayRecord.descanso_inicio), 
                breakEnd: formatTime(dayRecord.descanso_fin),
                
                capacity: dayRecord.max_clientes_dia || 0,
              };
            }
          });
        }
        setSchedule(newSchedule);

      } catch (error) {
        console.error("Error inicializando:", error);
        alert("No se pudieron cargar los datos.");
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, []);

  // Manejadores UI
  const handleDayChange = (day, field, value) => {
    setSchedule(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const toggleDayStatus = (day) => {
    setSchedule(prev => ({
      ...prev,
      [day]: { ...prev[day], active: !prev[day].active },
    }));
  };

  // Guarda cambios
  const handleSaveSchedule = async () => {
    if (!barberoProfileId) {
        alert("No se identificó el perfil de barbero.");
        return;
    }

    setSavingSchedule(true);
    try {
        const promises = [];

        for (const dayKey of dayNames) {
            const dayData = schedule[dayKey];
            const diaSemanaApi = dayKey.toUpperCase();

            if (dayData.active) {
              const dynamicDuration = calculateClientDuration(dayData);
                const payload = {
                  barbero_id: barberoProfileId,
                  dia_semana: diaSemanaApi,
                  hora_inicio: dayData.entry,
                  hora_fin: dayData.exit,
                  // --- ENVIAMOS LOS DESCANSOS (Si están vacíos, manda null o string vacío) ---
                  descanso_inicio: dayData.breakStart || null,
                  descanso_fin: dayData.breakEnd || null,
                    
                  max_clientes_dia: parseInt(dayData.capacity),
                  tiempo_maximo_cliente: dynamicDuration
                };

                if (dayData.id) {
                    promises.push(scheduleService.updateWorkDay(dayData.id, payload));
                } else {
                    promises.push(scheduleService.createWorkDay(payload));
                }
            } else {
                if (dayData.id) {
                    promises.push(scheduleService.deleteWorkDay(dayData.id));
                }
            }
        }

        await Promise.all(promises);
        alert("Horarios actualizados correctamente.");
        window.location.reload(); 

    } catch (error) {
        console.error("Error guardando:", error);
        alert("Error al guardar cambios.");
    } finally {
        setSavingSchedule(false);
    }
  };

  // Guarda ajustes generales
  const handleSaveSettings = async () => {
      if (!barberoProfileId) return;
      setSavingSettings(true);
      try {
          // PATCH a /api/perfiles-barberos/{id}/
          await scheduleService.updateBarberProfile(barberoProfileId, generalSettings);
          alert('Ajustes generales actualizados.');
      } catch (error) {
          console.error(error);
          // alert('Error al guardar ajustes generales.');
      } finally {
          setSavingSettings(false);
      }
  };

  if (loading) return <div className={styles.loading}>Cargando horarios...</div>;

  return (
    <div className={styles['page-container']}>
      <main className={styles['schedule-content']}>
        <header className={styles['schedule-header']}>
          <h1>Horarios de Atención</h1>
          <p>Configura tus días laborales y límites de citas.</p>
        </header>

        <div className={styles['schedule-grid']}>
          {dayNames.map(day => (
            <DayCard
              key={day}
              dayName={day}
              data={schedule[day]}
              onChange={handleDayChange}
              onToggle={toggleDayStatus}
            />
          ))}
          
          {/* Pasamos la función de guardar al componente de ajustes */}
          <AdditionalSettingsCard
            settings={generalSettings}
            onChange={setGeneralSettings}
            onSave={async () => {
                await Promise.all([handleSaveSchedule(), handleSaveSettings()]);
            }}
            isSaving={savingSchedule || savingSettings}
          />
        </div>
      </main>
    </div>
  );
};

export default SchedulePage;