import React, { useState, useEffect } from 'react';
import Modal from '../../components/common/Modal/Modal';
import UserForm from '../../components/layout/UserForm/UserForm'; 
import { userService } from '../../services/userService'; 
import styles from './ManageUsersPage.module.css';
import UserDetails from '../../components/layout/UserDetails/UserDetails';

import { ReactComponent as EditIcon } from '../../assets/icons/file-edit.svg';
import { ReactComponent as DeleteIcon } from '../../assets/icons/trash-xmark.svg';
import { ReactComponent as DetailsIcon } from '../../assets/icons/attention-detail.svg';

const ManageUsersPage = () => {
    // Estados para manejar los datos de la API
    const [profiles, setProfiles] = useState([]); // Almacenará los usuarios de la API
    const [loading, setLoading] = useState(true); // Para mostrar un spinner o texto
    const [error, setError] = useState(null); // Para mostrar mensajes de error

    // Estado para el modal
    // Guardamos el ID del usuario
    // const [editingUser, setEditingUser] = useState(null); // null = cerrado
    const [editingUserId, setEditingUserId] = useState(null);

    // useEffect para cargar los datos cuando el componente se monta
    useEffect(() => {
        // Definimos una función async dentro del effect para cargar los datos
        const fetchUsers = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await userService.getAllUsers();
                setProfiles(data); // Guardamos los datos en el estado
            } catch (err) {
                setError(err.message);
                console.error("Error al cargar usuarios:", err);
            } finally {
                setLoading(false); // Dejamos de cargar, ya sea éxito o error
            }
        };

        fetchUsers(); // Llamamos a la función
    }, []);

    // Borrar usuario
    const handleDeleteUser = async (profile) => {
        // Extraemos los datos clave
        const coreUserId = profile.usuario.id;
        const username = profile.usuario.username;

        // Confirmación de seguridad
        const isConfirmed = window.confirm(
            `¿Estás seguro que deseas eliminar al usuario "${username}"?\n\nEsta acción es permanente y borrará también su perfil.`
        );

        if (!isConfirmed) return;

        // Procedemos a eliminar
        try {
            // Llamamos al servicio
            await userService.deleteUser(coreUserId);

            // Actualizamos la tabla localmente
            // Filtramos la lista actual para quitar el elemento borrado.
            // Comparamos p.usuario.id porque eso es lo que borramos.
            setProfiles(prevUsers => prevUsers.filter(p => p.usuario.id !== coreUserId));

            alert('Usuario eliminado correctamente.');

        } catch (err) {
            console.error("Error al eliminar:", err);
            // Mostramos el mensaje de error de la API o uno genérico
            alert(err.message || "Ocurrió un error al intentar eliminar el usuario.");
        }
    };

    // Lógica del modal
    const handleOpenCreateModal = () => setEditingUserId(0); // 0 significa "Crear"
    const handleOpenEditModal = (user) => setEditingUserId(user.id); // Pasa solo el ID
    const handleCloseModal = () => setEditingUserId(null);

    // Estado y manejadores para el modal de detalles de usuario
    const [viewingUserId, setViewingUserId] = useState(null);
    const handleOpenViewModal = (profile) => setViewingUserId(profile.id);
    const handleCloseViewModal = () => setViewingUserId(null);

    // JSX para manejar los estados de carga y error
    if (loading) {
        return <div className={styles['page-container']}>Cargando usuarios...</div>;
    }

    if (error) {
        return <div className={styles['page-container']}>Error al cargar: {error}</div>;
    }

    // JSX principal
    return (
        <div className={styles['page-container']}>
            <main className={`${styles['main-content']} ${styles['manage-users-content']}`}>
                <header className={styles['page-header']}>
                    <h1>Manejo de Usuarios</h1>
                    <button className={styles['add-button']} onClick={handleOpenCreateModal}>
                        Nuevo Usuario
                    </button>
                </header>

                <div className={styles['table-container']}>
                    <table className={styles['data-table']}>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Usuario</th>
                                <th>Correo</th>
                                <th>Fecha de alta</th>
                                <th>Tipo</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Mapeamos sobre la lista de perfiles */}
                            {profiles.map((profile) => (
                                <tr key={profile.id}>
                                    <td>{profile.id}</td>
                                    <td>{profile.usuario.username}</td>
                                    <td>{profile.usuario.correo}</td>
                                    {/* Formateamos la fecha para que sea legible */}
                                    <td>{new Date(profile.usuario.fecha_registro).toLocaleDateString('es-ES')}</td>
                                    <td>{profile.usuario.rol}</td>
                                    <td>
                                        <div className={styles['actions-cell']}>
                                            <DetailsIcon 
                                                className={styles['action-icon']} // Define esta clase si no existe
                                                onClick={() => handleOpenViewModal(profile)}
                                                title="Ver detalles"
                                            />
                                            <EditIcon 
                                                className={styles['action-icon']} 
                                                onClick={() => handleOpenEditModal(profile)}
                                                title="Editar Usuario"
                                            />
                                            <DeleteIcon 
                                                className={styles['action-icon']}
                                                onClick={() => handleDeleteUser(profile)}
                                                title="Eliminar Usuario"
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>

            <Modal isOpen={viewingUserId !== null} onClose={handleCloseViewModal}>
                <UserDetails 
                    userId={viewingUserId} 
                    onClose={handleCloseViewModal} 
                />
            </Modal>

            <Modal isOpen={editingUserId !== null} onClose={handleCloseModal}>
                <UserForm 
                    onClose={handleCloseModal} 
                    userId={editingUserId} 
                />
            </Modal>
        </div>
    );
};

export default ManageUsersPage;