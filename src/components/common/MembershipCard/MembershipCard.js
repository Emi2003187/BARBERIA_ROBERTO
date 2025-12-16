import React from 'react';
import styles from './MembershipCard.module.css';

const MembershipCard = ({ 
  title, 
  price, 
  description, 
  features, 
  idealFor, 
  isHighlighted, 
  onSubscribe,
  isLoading,
  buttonText = "Obtener Plan",
  isDisabled = false
}) => {
  
  // Lógica para combinar clases de CSS Modules
  const cardClassName = `${styles['membership-card']} ${isHighlighted ? styles['highlighted'] : ''}`;

  return (
    <div className={cardClassName}>
      <div className={styles['card-header']}>
        <h2>{title}</h2>
      </div>
      <div className={styles['card-price']}>
        {price} <span>/ mes</span>
      </div>
      <p className={styles['card-description']}>{description}</p>
      <ul className={styles['card-features']}>
        {features.map((feature, index) => (
          <li key={index}>{feature}</li>
        ))}
      </ul>
      <p className={styles['card-ideal-for']}>{idealFor}</p>
      
      <div className={styles['card-action']}>
        <button 
            className={styles['obtain-plan-button']}
            onClick={onSubscribe}      // <--- Conectamos el evento
            disabled={isLoading || isDisabled}       // <--- Deshabilitamos si carga
        >
            {isLoading ? 'Procesando...' : buttonText}
        </button>
      </div>
    </div>
  );
};

export default MembershipCard;