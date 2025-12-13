import React from 'react';
import Navbar from '../../components/layout/Navbar/Navbar';
import styles from './HomePage.module.css';

import imgCita from '../../assets/images/card-cita.jpg';
import imgCatalogo from '../../assets/images/card-catalogo.jpg';
import imgMembresia from '../../assets/images/card-membresia.jpg';

const HomePage = () => {
  return (
    <div className={styles['home-page-container']}>
      <Navbar />

      <main className={styles['main-content']}>
        <header className={styles['welcome-header']}>
          {/* Texto de bienvenida */}
          <h1>¡Bienvenido a la BarberShop App!</h1>
        </header>

        <section className={styles['features-grid']}>
          <div className={styles['feature-card']}>
            <img src={imgCita} alt="Hombre recibiendo un corte de barba" className={styles['card-image']} />
            <div className={styles['card-text']}>
              <p>Agenda una cita con nosotros</p>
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