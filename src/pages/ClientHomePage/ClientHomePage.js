import React from 'react';
import styles from './ClientHomePage.module.css';

import imgCita from '../../assets/images/card-cita.jpg';
import imgCatalogo from '../../assets/images/card-catalogo.jpg';
import imgMembresia from '../../assets/images/card-membresia.jpg';

import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className={styles['home-page-container']}>

      <main className={styles['main-content']}>
        <header className={styles['welcome-header']}>
          <h1>¡Bienvenido, {user ? user.nombres : 'Cliente'}!</h1>
        </header>

        <section className={styles['features-grid']}>
          <div className={styles['feature-card']}>
            <img src={imgCita} alt="Hombre recibiendo un corte de barba" className={styles['card-image']} />
            <div className={styles['card-text']}>
              <Link to="/clientes/mis-citas">¡Agenda una cita con nosotros!</Link>
            </div>
          </div>

          <div className={styles['feature-card']}>
            <img src={imgCatalogo} alt="Productos de barbería" className={styles['card-image']} />
            <div className={styles['card-text']}>
              <p>Explora nuestro catálogo de productos</p>
            </div>
          </div>
          
          <div className={styles['feature-card']}>
            <img src={imgMembresia} alt="Cliente mostrando una app de membresía" className={styles['card-image']} />
            <div className={styles['card-text']}>
              <p>¿Deseas ser un cliente estrella? ¡Subscríbete a una membresía!</p>
            </div>
          </div>
        </section>

        <section className={styles['promo-banner']}>
          <h2>¡Visita nuestras instalaciones hoy mismo!</h2>
        </section>
      </main>
    </div>
  );
};

export default HomePage;