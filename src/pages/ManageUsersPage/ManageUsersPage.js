import React, { useState, useEffect } from 'react';
import Modal from '../../components/common/Modal/Modal';
import UserForm from '../../components/layout/UserForm/UserForm'; 
import { userService } from '../../services/userService'; 
import { useNavigate } from 'react-router-dom';
import styles from './ManageUsersPage.module.css';
import UserDetails from '../../components/layout/UserDetails/UserDetails';

import { ReactComponent as EditIcon } from '../../assets/icons/file-edit.svg';
import { ReactComponent as DeleteIcon } from '../../assets/icons/trash-xmark.svg';
import { ReactComponent as DetailsIcon } from '../../assets/icons/attention-detail.svg';
import { ReactComponent as SearchIcon } from '../../assets/icons/search-eye.svg';

const ManageUsersPage = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');

    const [users, setUsers] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [editingUserId, setEditingUserId] = useState(null);
    const [viewingUserId, setViewingUserId] = useState(null);

    // Lógica de Filtrado (Busca por nombre, apellido, username o email)
    const filteredUsers = users.filter(user => {
        // Unimos todo en un solo string para buscar más fácil
        const searchText = searchTerm.toLowerCase();
        
        // Verificamos si alguna propiedad coincide
        return (
            (user.nombres && user.nombres.toLowerCase().includes(searchText)) ||
            (user.apellidos && user.apellidos.toLowerCase().includes(searchText)) ||
            (user.username && user.username.toLowerCase().includes(searchText)) ||
            (user.correo && user.correo.toLowerCase().includes(searchText))
        );
    });

    useEffect(() => {
        const fetchUsers = async () => {
        try {
            setLoading(true);
            setError(null);
            
            // Obtenemos los datos
            const data = await userService.getAllUsers();
            
            // Ordenamos los datos por ID (Ascendente: Menor a Mayor)
            const sortedData = data.sort((a, b) => a.id - b.id); 

            // Guardamos los datos ya ordenados
            setUsers(sortedData); 
        } catch (err) {
            setError(err.message);
            console.error("Error al cargar usuarios:", err);
        } finally {
            setLoading(false);
        }
    };

        fetchUsers();
    }, []);

    const handleDeleteUser = async (user) => {
        const coreUserId = user.id; 
        const username = user.username;

        const isConfirmed = window.confirm(
            `¿Estás seguro que deseas eliminar al usuario "${username}"?\n\nEsta acción es permanente.`
        );

        if (!isConfirmed) return;

        try {
            await userService.deleteUser(coreUserId);

            setUsers(prevUsers => prevUsers.filter(u => u.id !== coreUserId));

            alert('Usuario eliminado correctamente.');

        } catch (err) {
            console.error("Error al eliminar:", err);
            alert(err.message || "Ocurrió un error al intentar eliminar el usuario.");
        }
    };

    const handleOpenCreateModal = () => setEditingUserId(0);
    // Pasamos el ID directo del usuario
    const handleOpenEditModal = (user) => setEditingUserId(user.id);
    const handleCloseModal = () => setEditingUserId(null);

    const handleOpenViewModal = (user) => setViewingUserId(user.id);
    const handleCloseViewModal = () => setViewingUserId(null);

    if (loading) return <div className={styles['page-container']}>Cargando usuarios...</div>;
    if (error) return <div className={styles['page-container']}>Error al cargar: {error}</div>;

    return (
        <div className={styles['page-container']}>
            <main className={`${styles['main-content']} ${styles['manage-users-content']}`}>
                <header className={styles['page-header']}>
                    <h1>Manejo de Usuarios</h1>
                    <p>Administra las cuentas del sistema.</p>
                    <div className={styles['header-actions']}>
                        <button className={styles['add-button']} onClick={handleOpenCreateModal}>
                            Nuevo Usuario
                        </button>
                        <button className={styles['add-button']} onClick={() => navigate('/admin/codigos-registro')}>
                            Códigos de Registro
                        </button>                        
                    </div>
                    <div className={styles['search-wrapper']}>
                            <input 
                                type="text" 
                                placeholder="Buscar usuario..." 
                                className={styles['search-input']}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <SearchIcon className={styles['search-icon']}/>
                    </div>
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
                            {/* Mapeamos usuarios planos */}
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{textAlign: 'center'}}>
                                        {searchTerm ? 'No se encontraron coincidencias.' : 'No hay usuarios registrados.'}
                                    </td>
                                </tr>
                            ) : (
                            filteredUsers.map((user) => (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td>{user.username}</td>
                                    <td>{user.correo || user.email}</td>
                                    <td>
                                        {user.fecha_registro 
                                            ? new Date(user.fecha_registro).toLocaleDateString('es-ES')
                                            : 'N/A'
                                        }
                                    </td>
                                    <td>
                                        <span style={{fontWeight: 'bold', fontSize: '0.9em'}}>
                                            {user.rol}
                                        </span>
                                    </td>
                                    <td>
                                        <div className={styles['actions-cell']}>
                                            <DetailsIcon 
                                                className={styles['action-icon']}
                                                onClick={() => handleOpenViewModal(user)}
                                                title="Ver detalles"
                                            />
                                            <EditIcon 
                                                className={styles['action-icon']} 
                                                onClick={() => handleOpenEditModal(user)}
                                                title="Editar Usuario"
                                            />
                                            <DeleteIcon 
                                                className={styles['action-icon']}
                                                onClick={() => handleDeleteUser(user)}
                                                title="Eliminar Usuario"
                                            />
                                        </div>
                                    </td>
                                </tr>
                            )))}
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