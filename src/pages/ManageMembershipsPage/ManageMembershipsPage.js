import React, { useState, useEffect } from 'react';
import Modal from '../../components/common/Modal/Modal';
import MembershipModal from '../../components/common/Modal/MembershipDetailsModal';
import MembershipForm from '../../components/layout/MembershipForm/MembershipForm';
import { membershipService } from '../../services/membershipsService'; 
import styles from './ManageMembershipsPage.module.css';

import { ReactComponent as ViewIcon } from '../../assets/icons/search-alt.svg';
import { ReactComponent as EditIcon } from '../../assets/icons/file-edit.svg';
import { ReactComponent as DeleteIcon } from '../../assets/icons/trash-xmark.svg';
import MembershipDetails from '../../components/layout/MembershipDetails/MembershipDetails';

const ManageMembershipsPage = () => {
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Estado del modal: null (cerrado), {} (crear), {data} (editar)
  const [editingMembership, setEditingMembership] = useState(null);

  // CARGA DE DATOS
  const fetchMemberships = async () => {
    try {
      setLoading(true);
      const data = await membershipService.getAllMemberships();
      const list = Array.isArray(data) ? data : (data.results || []);
      setMemberships(list);
    } catch (err) {
      console.error("Error cargando membresías:", err);
      setError("No se pudieron cargar las membresías.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemberships();
  }, []);

  // MANEJADORES DEL MODAL
  const handleOpenCreateModal = () => {
    setEditingMembership({}); // Objeto vacío para indicar creación
  };

  const handleOpenEditModal = (membership) => {
    setEditingMembership(membership); // Pasamos el objeto completo (con ID)
  };

  const [viewingMembershipId, setViewingMembershipId] = useState(null);
  const handleOpenViewModal = (membership) => setViewingMembershipId(membership.id);
  const handleCloseViewModal = () => setViewingMembershipId(null);
  
  const handleCloseModal = (shouldRefresh = false) => {
    setEditingMembership(null);
    if (shouldRefresh) {
      fetchMemberships(); // Recargar la tabla si hubo cambios
    }
  };

  // MANEJADOR DE ELIMINACIÓN
  const handleDelete = async (id, name) => {
    if (window.confirm(`¿Estás seguro de eliminar la membresía "${name}"?`)) {
      try {
        await membershipService.deleteMembership(id);
        // Actualización optimista de la UI
        setMemberships(prev => prev.filter(m => m.id !== id));
        alert("Membresía eliminada correctamente.");
      } catch (err) {
        alert("Error al eliminar: " + err.message);
      }
    }
  };
  
  // RENDERIZADO
  if (loading && memberships.length === 0) return <div className={styles['loading']}>Cargando...</div>;
  if (error) return <div className={styles['error']}>{error}</div>;

  return (
    <div className={styles['page-container']}>
      <main className={`${styles['main-content']} ${styles['manage-memberships-content']}`}>
        <header className={styles['page-header']}>
          <h1>Manejo de Membresías</h1>
          <button className={styles['add-button']} onClick={handleOpenCreateModal}>
            Nueva Membresía
          </button>
        </header>

        <div className={styles['table-container']}>
          <table className={styles['memberships-table']}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Membresía</th>
                <th>Descripción</th>
                <th>Cashback</th>
                <th>Mensualidad</th>
                <th style={{textAlign: 'center'}}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {memberships.map((membership) => (
                <tr key={membership.id}>
                  <td>{membership.id}</td>
                  <td><strong>{membership.nombre}</strong></td>
                  <td>
                    {/* Truncamos la descripción si es muy larga */}
                    {membership.descripcion.length > 50 
                        ? membership.descripcion.substring(0, 50) + '...' 
                        : membership.descripcion}
                  </td>
                  <td>
                    {parseFloat(membership.cashback_porcentaje) > 0 
                        ? `${membership.cashback_porcentaje}%` 
                        : 'No'}
                  </td>
                  <td>
                    {parseFloat(membership.costo_mensual) === 0 
                        ? 'Gratis' 
                        : `$${membership.costo_mensual} MX`}
                  </td>
                  <td>
                    <div className={styles['actions-cell']}>
                      {/* Podríamos usar ViewIcon para ver detalles sin editar, similar a usuarios */}
                      <ViewIcon 
                        className={styles['action-icon']} 
                        title="Ver detalles"
                        onClick={() => handleOpenViewModal(membership)}
                      />
                      <EditIcon 
                        className={styles['action-icon']} 
                        title="Editar y Asignar Servicios"
                        onClick={() => handleOpenEditModal(membership)} 
                      />
                      <DeleteIcon 
                        className={styles['action-icon']} 
                        title="Eliminar"
                        onClick={() => handleDelete(membership.id, membership.nombre)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* MODAL PRINCIPAL */}
      <Modal isOpen={editingMembership !== null} onClose={() => handleCloseModal(false)}>
        {/* Renderizamos el formulario solo si hay datos (aunque sea objeto vacío) */}
        {editingMembership && (
            <MembershipForm 
                onClose={handleCloseModal}
                initialData={editingMembership}
            />
        )}
      </Modal>

      {/* MODAL PARA VER DETALLES */}
      <MembershipModal isOpen={viewingMembershipId !== null} onClose={handleCloseViewModal}>
        {viewingMembershipId && (
          <MembershipDetails membershipId={viewingMembershipId} onClose={handleCloseViewModal} />
        )}
      </MembershipModal>
    </div>
  );
};

export default ManageMembershipsPage;