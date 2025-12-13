import React, { useState, useEffect } from 'react';
import Navbar from '../../components/layout/Navbar/Navbar';
import MembershipCard from '../../components/common/MembershipCard/MembershipCard';
import { membershipService } from '../../services/membershipsService';
import styles from './MembershipsPage.module.css';

const MembershipsPage = () => {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // HELPER: Transforma datos de la API a formato de la Tarjeta
    const mapApiDataToCard = (apiPlan) => {
        // Formatea Precio
        const price = parseFloat(apiPlan.costo_mensual) === 0 
            ? 'Gratis' 
            : `$${apiPlan.costo_mensual} MX`;

        // Construye la lista de características
        const features = [];

        // Beneficios monetarios (Cashback y Descuentos)
        if (parseFloat(apiPlan.cashback_porcentaje) > 0) {
            features.push(`${parseFloat(apiPlan.cashback_porcentaje)}% en Cashback`);
        }
        if (parseFloat(apiPlan.descuento_servicios) > 0) {
            features.push(`${parseFloat(apiPlan.descuento_servicios)}% Descuento en Servicios`);
        }
        if (parseFloat(apiPlan.descuento_productos) > 0) {
            features.push(`${parseFloat(apiPlan.descuento_productos)}% Descuento en Productos`);
        }

        // Servicios Incluidos
        if (apiPlan.servicios_incluidos && apiPlan.servicios_incluidos.length > 0) {
            apiPlan.servicios_incluidos.forEach(item => {
                const nombreServicio = item.servicio.nombre;
                const etiqueta = item.es_cortesia ? '(Cortesía)' : '(Bonificado)';
                features.push(`${nombreServicio} ${etiqueta}`);
            });
        }

        // Productos Incluidos
        if (apiPlan.productos_incluidos && apiPlan.productos_incluidos.length > 0) {
            apiPlan.productos_incluidos.forEach(item => {
                const nombreProducto = item.producto.nombre;
                const etiqueta = item.es_cortesia ? '(Regalo)' : '(Descuento)';
                features.push(`${nombreProducto} ${etiqueta}`);
            });
        }

        // Generar texto "Ideal para" (La API no lo trae, lo inferimos o dejamos genérico)
        // Podríamos agregar este campo a la API en el futuro.
        let idealFor = 'Para clientes que buscan beneficios exclusivos.';
        if (apiPlan.costo_mensual == 0) idealFor = 'Para quienes inician su cuidado personal.';
        if (parseFloat(apiPlan.costo_mensual) > 500) idealFor = 'Para la experiencia de lujo definitiva.';

        return {
            id: apiPlan.id,
            title: apiPlan.nombre,
            price: price,
            description: apiPlan.descripcion,
            features: features,
            idealFor: idealFor, 
            // Logica para resaltar (ej. si es la más vendida o la de en medio)
            // Por ahora resaltamos si el precio está entre 300 y 600 (ejemplo)
            highlighted: parseFloat(apiPlan.costo_mensual) > 0 && parseFloat(apiPlan.costo_mensual) < 600
        };
    };

    // Efecto de carga
    useEffect(() => {
        const fetchMemberships = async () => {
            try {
                setLoading(true);
                // Llamada a la API
                const data = await membershipService.getAllMemberships();
                
                // Transforma los datos
                const rawList = Array.isArray(data) ? data : (data.results || [data]); 
                
                const formattedPlans = rawList.map(mapApiDataToCard);
                
                // Ordenar por precio (opcional, para que salgan en orden: Gratis -> Cara)
                formattedPlans.sort((a, b) => {
                    const priceA = a.price === 'Gratis' ? 0 : parseFloat(a.price.replace('$',''));
                    const priceB = b.price === 'Gratis' ? 0 : parseFloat(b.price.replace('$',''));
                    return priceA - priceB;
                });

                setPlans(formattedPlans);
            } catch (err) {
                console.error("Error cargando membresías:", err);
                setError("No se pudieron cargar los planes disponibles.");
            } finally {
                setLoading(false);
            }
        };

        fetchMemberships();
    }, []);

    if (loading) return <div className={styles['loading-container']}>Cargando planes...</div>;
    if (error) return <div className={styles['error-container']}>{error}</div>;

    return (
        <div className={styles['memberships-page']}>
            <Navbar />
            
            <main className={styles['memberships-content']}>
                <header className={styles['page-header']}>
                    <h1>Opciones de Membresías</h1>
                    <p>Elige el plan perfecto para tu estilo</p>
                </header>
                
                <section className={styles['memberships-grid']}>
                    {plans.map((plan) => (
                        <MembershipCard 
                            key={plan.id}
                            title={plan.title}
                            price={plan.price}
                            description={plan.description}
                            features={plan.features}
                            idealFor={plan.idealFor}
                            isHighlighted={plan.highlighted}
                        />
                    ))}
                </section>
            </main>
        </div>
    );
};

export default MembershipsPage;