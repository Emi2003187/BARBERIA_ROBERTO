import React from 'react';
import styles from './MembershipCard.module.css';

// Recibimos los datos como "props"
const MembershipCard = ({ title, price, description, features, idealFor, isHighlighted }) => {
  
  // Agregamos la clase 'highlighted' dinámicamente
  const cardClassName = isHighlighted ? 'membership-card highlighted' : 'membership-card';

  return (
    <div className={styles['membership-card']}>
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
        <button className={styles['obtain-plan-button']}>Obtener Plan</button>
      </div>
    </div>
  );
};

export default MembershipCard;