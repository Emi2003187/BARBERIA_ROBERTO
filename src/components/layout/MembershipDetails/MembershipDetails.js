import React, { useState, useEffect } from 'react';
import { membershipService } from '../../../services/membershipsService';
import styles from './MembershipDetails.module.css';

const MembershipDetails = ({ membershipId, onClose }) => {
  const [membership, setMembership] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      if (!membershipId) return;
      try {
        setLoading(true);
        setError(null);
        const data = await membershipService.getMembershipById(membershipId);
        setMembership(data);
      } catch (err) {
        console.error('Error cargando membresía:', err);
        setError('No se pudo cargar la membresía.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [membershipId]);

  if (loading) return <div className={styles.loading}>Cargando información...</div>;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!membership) return null;

  const isFree = parseFloat(membership.costo_mensual) === 0;

  return (
        <div className={styles.container}>
        
        {/* HEADER TIPO TARJETA */}
        <div className={styles.header}>
            <button className={styles.closeButton} onClick={onClose} title="Cerrar">
                <i className="fa-solid fa-times"></i>
            </button>
            
            <h2 className={styles.title}>{membership.nombre}</h2>
            
            <div className={styles.priceTag}>
                {isFree ? 'GRATUITA' : `$${membership.costo_mensual} MX / mes`}
            </div>
            
            <p className={styles.description}>
                {membership.descripcion || 'Beneficios exclusivos para nuestros clientes.'}
            </p>
        </div>

        <div className={styles.content}>
            
            {/* GRID DE ESTADÍSTICAS RÁPIDAS */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <span className={styles.statLabel}>Cashback</span>
                    <span className={styles.statValue} style={{color: '#fbbf24'}}>
                        {parseFloat(membership.cashback_porcentaje)}%
                    </span>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statLabel}>Desc. Servicios</span>
                    <span className={styles.statValue}>
                        {membership.descuento_servicios}%
                    </span>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statLabel}>Desc. Productos</span>
                    <span className={styles.statValue}>
                        {membership.descuento_productos}%
                    </span>
                </div>
            </div>

            {/* LISTAS DE BENEFICIOS */}
            <div className={styles.fullWidth}>
            <div className={styles.sectionTitle}>
                <i className="fa-solid fa-scissors"></i> Servicios Incluidos
            </div>
            {membership.servicios_incluidos && membership.servicios_incluidos.length > 0 ? (
                <ul className={styles.list}>
                {membership.servicios_incluidos.map(s => (
                    <li key={s.id} className={styles.listItem}>
                        <i className={`fa-solid fa-check ${styles.checkIcon}`}></i>
                        {s.servicio?.nombre || s.servicio}
                    </li>
                ))}
                </ul>
            ) : (
                <p style={{color: '#64748b', fontStyle:'italic', fontSize:'0.9rem'}}>Ninguno incluido.</p>
            )}
            </div>

            <div className={styles.fullWidth}>
            <div className={styles.sectionTitle}>
                <i className="fa-solid fa-bottle-droplet"></i> Productos Incluidos
            </div>
            {membership.productos_incluidos && membership.productos_incluidos.length > 0 ? (
                <ul className={styles.list}>
                {membership.productos_incluidos.map(p => (
                    <li key={p.id} className={styles.listItem}>
                        <i className={`fa-solid fa-check ${styles.checkIcon}`}></i>
                        {p.producto?.nombre || p.producto}
                    </li>
                ))}
                </ul>
            ) : (
                <p style={{color: '#64748b', fontStyle:'italic', fontSize:'0.9rem'}}>Ninguno incluido.</p>
            )}
            </div>
            
            {/* Dato Extra: Horas de atención */}
            <div style={{marginTop: '20px', borderTop: '1px solid #ffffff10', paddingTop: '10px'}}>
                <span className={styles.statLabel}>Horas de atención preferencial: </span>
                <span style={{color: '#fff'}}>{membership.horas_atencion_dia || 0} hrs</span>
            </div>

        </div>
        </div>
  );
};

export default MembershipDetails;