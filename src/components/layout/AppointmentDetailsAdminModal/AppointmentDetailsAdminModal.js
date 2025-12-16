import React, { useState, useEffect } from 'react';
import { appointmentService } from '../../../services/appointmentService';
import './AppointmentDetailsAdminModal.css';

const AppointmentDetailsAdminModal = ({ selectedAppointmentId, onClose, onEdit, showEditButton = true }) => {
  const [appointmentDetails, setAppointmentDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAppointmentData = async () => {
      if (!selectedAppointmentId) return;

      try {
        setLoading(true);
        setError(null);
        
        // Obtenemos los datos reales de la API
        const data = await appointmentService.getAppointmentById(selectedAppointmentId);
        
        // Procesamos la lista de items (Servicio + Extras)
        const items = [];
        let totalCosto = 0;
        let totalDuracion = 0;
        let totalCant = 0;

        // A. Agregamos el Servicio Principal
        if (data.servicio) {
            const costoServicio = parseFloat(data.servicio.precio);
            const duracionServicio = data.servicio.duracion_minutos || 0;
            
            items.push({
                name: data.servicio.nombre,
                cost: costoServicio,
                duration: duracionServicio,
                quantity: 1
            });

            totalCosto += costoServicio;
            totalDuracion += duracionServicio;
            totalCant += 1;
        }

        // B. Agregamos Detalles/Productos Extra (si existen en la respuesta)
        if (data.detalles && Array.isArray(data.detalles)) {
            data.detalles.forEach(detalle => {
                const costo = parseFloat(detalle.precio_unitario || detalle.precio || 0);
                const cant = detalle.cantidad || 1;
                
                items.push({
                    name: detalle.concepto || detalle.producto?.nombre || 'Producto extra',
                    cost: costo,
                    duration: 'NA', // Productos usualmente no suman tiempo
                    quantity: cant
                });

                totalCosto += (costo * cant);
                totalCant += cant;
            });
        }

        // Construimos el objeto final para la vista
        const mappedDetails = {
            id: data.id,
            // Extraemos fecha y hora del ISO string
            date: data.fecha_hora.split('T')[0], 
            time: new Date(data.fecha_hora).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: true }),
            
            // Manejo seguro de nombres (API /citas/ devuelve propiedades directas)
            clientName: data.cliente 
                ? `${data.cliente.nombres} ${data.cliente.apellidos}` 
                : 'Cliente desconocido',
            
            barberName: data.barbero 
                ? `${data.barbero.nombres} ${data.barbero.apellidos}` 
                : 'Sin asignar',
            
            // Si la API no devuelve 'creado_en', usamos fallback
            creationDate: data.creado_en ? data.creado_en.split('T')[0] : null,
            creationTime: data.creado_en ? new Date(data.creado_en).toLocaleTimeString('es-MX') : null,
            
            notes: data.notas_cliente || 'Sin notas del cliente.',
            
            servicesAndProducts: items,
            
            totalCost: totalCosto,
            totalDuration: totalDuracion,
            totalQuantity: totalCant,
            
            // Guardamos el objeto original por si se necesita al editar
            originalData: data 
        };

        setAppointmentDetails(mappedDetails);

      } catch (err) {
        console.error("Error cargando detalles:", err);
        setError("No se pudo cargar la información de la cita.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointmentData();
  }, [selectedAppointmentId]);

  if (loading) return <div className="appointment-details-admin-modal-content">Cargando detalles...</div>;
  if (error) return <div className="appointment-details-admin-modal-content error-msg">{error}</div>;
  if (!appointmentDetails) return null;

  // Helpers de formato visual
  const formatDateTime = (date, time) => {
    if (!date) return 'Fecha no disponible';
    const d = new Date(`${date}T00:00:00`); // Truco para evitar desfase de zona horaria al solo mostrar fecha
    return d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) + ` a las ${time}`;
  };

  const formatCreationDateTime = (date, time) => {
    if (!date) return 'N/A';
    return new Date(`${date}T${time}`).toLocaleDateString('es-ES', { day: 'numeric', month: 'numeric', year: 'numeric' }) + ` ${time}`;
  };

  return (
    <div className="appointment-details-admin-modal-content">
      <h2 className="modal-title-admin">Detalles de la Cita #{appointmentDetails.id}</h2>
      
      <div className="info-grid">
        <div className="info-group">
          <label>Fecha y Hora Programada</label>
          <span>{formatDateTime(appointmentDetails.date, appointmentDetails.time)}</span>
        </div>
        <div className="info-group">
          <label>Cliente</label>
          <span>{appointmentDetails.clientName}</span>
        </div>
        <div className="info-group">
          <label>Barbero</label>
          <span>{appointmentDetails.barberName}</span>
        </div>
        
        {/* Solo mostramos creación si el dato existe */}
        {appointmentDetails.creationDate && (
            <div className="info-group">
            <label>Fecha de Creación</label>
            <span>{formatCreationDateTime(appointmentDetails.creationDate, appointmentDetails.creationTime)}</span>
            </div>
        )}
        
        <div className="info-group notes-group">
          <label>Notas de la Cita</label>
          <p>{appointmentDetails.notes}</p>
        </div>
      </div>

      <div className="products-table-container">
        <table className="products-table">
          <thead>
            <tr>
              <th>Producto/Servicio</th>
              <th>Costo (MX)</th>
              <th>Duración (mins)</th>
              <th>Cantidad</th>
            </tr>
          </thead>
          <tbody>
            {appointmentDetails.servicesAndProducts.map((item, index) => (
              <tr key={index}>
                <td>{item.name}</td>
                <td>${item.cost.toFixed(2)}</td>
                <td>{item.duration !== 'NA' ? `${item.duration} min` : '-'}</td>
                <td>{item.quantity}</td>
              </tr>
            ))}
            <tr className="table-summary-row">
              <td>Total</td>
              <td>${appointmentDetails.totalCost.toFixed(2)}</td>
              <td>{appointmentDetails.totalDuration} min</td>
              <td>{appointmentDetails.totalQuantity} items</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="modal-actions-details">
        {showEditButton && (
          // Al editar, pasamos el ID o el objeto original
          <button className="button-primary" onClick={() => onEdit(appointmentDetails.id)}>Editar</button>
        )}
        <button className="button-secondary" onClick={onClose}>Volver</button>
      </div>
    </div>
  );
};

export default AppointmentDetailsAdminModal;