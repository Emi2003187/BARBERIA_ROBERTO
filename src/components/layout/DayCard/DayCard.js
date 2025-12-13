import React, { useMemo } from 'react';
import styles from './DayCard.module.css';
import { ReactComponent as RestIcon } from '../../../assets/icons/cross.svg';

const DayCard = ({ dayName, data, onChange, onToggle }) => {
  // Capitaliza la primera letra del día
  const displayName = dayName.charAt(0).toUpperCase() + dayName.slice(1);

  // Ayudante para convertir horas a minutos totales
  const timeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const [hours, minutes] = timeStr.split(':').map(Number);
    return (hours * 60) + minutes;
  };

  // Lógica de cálculo
  const calculatedDuration = useMemo(() => {
    if (!data.active || !data.entry || !data.exit || !data.capacity || data.capacity <= 0) {
      return null; // No hay datos suficientes
    }

    const start = timeToMinutes(data.entry);
    const end = timeToMinutes(data.exit);
    
    // Calcular duración bruta
    let totalMinutes = end - start;

    // Restar descanso si está configurado
    if (data.breakStart && data.breakEnd) {
      const breakS = timeToMinutes(data.breakStart);
      const breakE = timeToMinutes(data.breakEnd);
      const breakDuration = breakE - breakS;
      if (breakDuration > 0) {
        totalMinutes -= breakDuration;
      }
    }

    if (totalMinutes <= 0) return 0;

    // Dividir entre capacidad
    const minsPerClient = Math.floor(totalMinutes / data.capacity);
    return minsPerClient;

  }, [data.entry, data.exit, data.breakStart, data.breakEnd, data.capacity, data.active]);


  // Definir color de advertencia si es menos de 30 mins
  const durationStyle = (calculatedDuration && calculatedDuration < 30) ? { color: 'red', fontWeight: 'bold' } : {};

  return (
    <div className={`${styles['day-card']} ${!data.active ? styles['is-inactive'] : ''}`}>
      {/*<button className={`${styles['time-slot']} ${selectedTime === time ? styles['selected'] : ''}`}> */}
      <h3 className={styles['day-card-title']}>{displayName}</h3>
      {data.active ? (
        <>
          <div className={styles['time-slots']}>
            <div className={styles['time-slot']}>
              <div className={styles['entry']}>
                <label>Entrada</label>
                  <input 
                  type="time" 
                  className={styles['time-input']}
                  value={data.entry} 
                  onChange={(e) => onChange(dayName, 'entry', e.target.value)} 
                  />
              </div>
            </div>
            <div className={styles['time-slot']}>
              <div className={styles['break']}>
                <label>Descanso</label>
                <div className={styles['break-inputs']}>
                  <input 
                    type="time" 
                    className={styles['time-input']}
                    value={data.breakStart} 
                    onChange={(e) => onChange(dayName, 'breakStart', e.target.value)} 
                  />
                  <span>-</span>
                  <input 
                    type="time" 
                    className={styles['time-input']}
                    value={data.breakEnd} 
                    onChange={(e) => onChange(dayName, 'breakEnd', e.target.value)} 
                  />
                </div>
              </div>
            </div>
            <div className={styles['time-slot']}>
              <div className={styles['exit']}>
                <label>Salida</label>
                <input 
                  type="time" 
                  className={styles['time-input']}
                  value={data.exit} 
                  onChange={(e) => onChange(dayName, 'exit', e.target.value)} 
                />
              </div>
            </div>
          </div>

          <div className={styles['capacity-info']}>
            <label>Cantidad de citas que puede atender en su jornada</label>
            <div className={styles['capacity-details']}>
              <input 
                type="number" 
                className={styles['capacity-box']}
                value={data.capacity}
                onChange={(e) => onChange(dayName, 'capacity', e.target.value)}
              />
              <div className={styles['duration-info']}>
                <span style={durationStyle}>
                  {calculatedDuration ? `${calculatedDuration} min` : '--'}
                </span>
                <small>Duración estimada por cita</small>
              </div>
            </div>
          </div>
          <button className={styles['day-toggle-button']} onClick={() => onToggle(dayName)}>
            Marcar como día inhábil
          </button>
        </>
      ) : (
        <div className={styles['inactive-content']}>
          <RestIcon className={styles['rest-icon']} />
          <p>Descanso</p>
          <button className={styles['day-toggle-button']} onClick={() => onToggle(dayName)}>
            Habilitar día
          </button>
        </div>
      )}
    </div>
  );
};

export default DayCard;