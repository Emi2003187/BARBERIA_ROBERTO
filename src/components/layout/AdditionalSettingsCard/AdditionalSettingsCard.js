import React from 'react';
import styles from './AdditionalSettingsCard.module.css'; // O .module.css

// Recibe 'onSave' y 'isSaving'
const AdditionalSettingsCard = ({ settings, onChange, onSave, isSaving }) => {

  // Helper para manejar cambios en los inputs
  const handleInputChange = (field, value) => {
    onChange({ ...settings, [field]: value });
  };
  
  return (
    <div className={styles['day-card settings-card']}>
      <h3 className={styles['day-card-title']}>AJUSTES GENERALES</h3>
      <p style={{fontSize: '0.85em', color: '#666', marginBottom: '15px'}}>
        Estos valores se usarán por defecto si no se especifican en un día particular.
      </p>
      
      <div className={styles['settings-content']}>
        
        {/* Max Clientes */}
        <div className={styles['settings-row']}>
            <label>Límite General de Citas por Día</label>
            <div className={styles['settings-input-wrapper']}>
            <input
                type="number"
                className={styles['settings-input']}
                value={settings.max_clientes_dia || ''}
                onChange={(e) => handleInputChange('max_clientes_dia', e.target.value)}
            />
            </div>
        </div>

        {/* Tiempo Máximo */}
        <div className={styles['settings-row']}>
            <label>Tiempo Base por Cita (minutos)</label>
            <div className={styles['settings-input-wrapper']}>
            <input
                type="number"
                className={styles['settings-input']}
                value={settings.tiempo_maximo_cliente || ''}
                onChange={(e) => handleInputChange('tiempo_maximo_cliente', e.target.value)}
            />
            </div>
        </div>

      </div>

      <button 
        className={styles['save-schedule-button']}
        onClick={onSave}
        disabled={isSaving}
        style={{ opacity: isSaving ? 0.7 : 1 }}
      >
        {isSaving ? 'Guardando...' : 'Guardar Ajustes Generales'}
      </button>
    </div>
  );
};

export default AdditionalSettingsCard;