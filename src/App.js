import React from 'react';
import { Routes, Route } from 'react-router-dom';
import '@fortawesome/fontawesome-free/css/all.min.css';

import ProtectedRoute from './components/auth/ProtectedRoute';

import AdminLayout from './components/layout/AdminLayout/AdminLayout'; 
import BarberLayout from './components/layout/BarberLayout/BarberLayout';
import ClientLayout from './components/layout/ClientLayout/ClientLayout';

// Páginas públicas
import HomePage from './pages/HomePage/HomePage';
import MembershipsPage from './pages/MembershipsPage/MembershipsPage';
import LoginPage from './pages/LoginPage/LoginPage';
import SignupFlow from './pages/SignUpFlow/SignupFlow';
import UnauthorizedPage from './pages/UnauthorizedPage/UnauthorizedPage';
import PassResetPage from './pages/PassResetPage/PassResetPage';
import PassRecoveryRequestPage from './pages/PassResetPage/PassRecoveryRequestPage';

// Páginas de barberos
import SchedulePage from './pages/SchedulePage/SchedulePage';
import AgendaPage from './pages/AgendaPage/AgendaPage';
import BarberAppointmentsPage from './pages/BarberAppointmentsPage/BarberAppointmentsPage';
import BarberProfilePage from './pages/BarberProfilePage/BarberProfilePage';
import BarberAppointmentHistoryPage from './pages/BarberAppointmentHistoryPage/BarberAppointmentHistoryPage';


// Páginas de admin
import ManageMembershipsPage from './pages/ManageMembershipsPage/ManageMembershipsPage';
import ManageUsersPage from './pages/ManageUsersPage/ManageUsersPage';
import AdminAppointmentsPage from './pages/AdminAppointmentsPage/AdminAppointmentsPage';
import AppointmentHistoryPage from './pages/AppointmentHistoryPage/AppointmentHistoryPage';
import AdminHomePage from './pages/AdminHomePage/AdminHomePage';
import RegistryCodesPage from './pages/RegistryCodesPage/RegistryCodesPage';

// Páginas de cliente
import ClientHomePage from './pages/ClientHomePage/ClientHomePage';
import CreateAppointmentPage from './pages/CreateAppointmentPage/CreateAppointmentPage';
import ClientAppointmentsPage from './pages/ClientAppointmentsPage/ClientAppointmentsPage';
import ClientProfilePage from './pages/ClientProfilePage/ClientProfilePage';
import ClientMembershipsPage from './pages/ClientMembershipsPage/ClientMembershipsPage';
import MyMembershipPage from './pages/MyMembershipPage/MyMembershipPage';

// Páginas de staff (admins y barberos)
import StaffCreateAppointmentPage from './pages/StaffCreateAppointmentPage/StaffCreateAppointmentPage';
import EditAppointmentPage from './pages/EditAppointmentPage/EditAppointmentPage';




import './App.css';

function App() {
  return (
    <div className="App">
      {/* El componente <Routes> actúa como un contenedor para todas las rutas */}
      <Routes>
        {/* Cada <Route> define una URL (path) y qué componente mostrar (element) */}

        {/* Rutas públicas */}
        <Route path="/" element={<HomePage />} />
        <Route path="/membresias" element={<MembershipsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<SignupFlow />} />
        <Route path="/solicitar-contrasena" element={<PassRecoveryRequestPage />} />
        <Route path="/reestablecer-contrasena" element={<PassResetPage />} />
        
        
        {/* Rutas para barberos */}
        <Route element={<ProtectedRoute allowedRoles={['BARBERO']} />}>
          <Route path="/barberos" element={<BarberLayout />}>
            <Route path="/barberos/horarios" element={<SchedulePage />} />
            <Route path="/barberos/agenda" element={<AgendaPage />} />
            <Route path="/barberos/citas" element={<BarberAppointmentsPage />} />
            <Route path="/barberos/citas/editar/:id" element={<EditAppointmentPage />} />
            <Route path="crear-cita" element={<StaffCreateAppointmentPage />} />
            <Route path="/barberos/citas/historial" element={<BarberAppointmentHistoryPage />} />
            <Route path="/barberos/perfil" element={<BarberProfilePage />} />
          </Route>
        </Route>

        {/* Rutas para admins */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="/admin/membresias" element={<ManageMembershipsPage />} />
            <Route path="/admin/usuarios" element={<ManageUsersPage />} />
            <Route path="/admin/citas" element={<AdminAppointmentsPage />} />
            <Route path="/admin/citas/historial" element={<AppointmentHistoryPage />} />
            <Route path="/admin/citas/editar/:id" element={<EditAppointmentPage />} />
            <Route path="crear-cita" element={<StaffCreateAppointmentPage />} />
            <Route path="/admin" element={<AdminHomePage />} />
            <Route path="/admin/perfil" element={<BarberProfilePage />} />
            <Route path="/admin/codigos-registro" element={<RegistryCodesPage />} />
          </Route>
        </Route>

        {/* Rutas para clientes */}
        <Route element={<ProtectedRoute allowedRoles={['CLIENTE']} />}>
          <Route path="/clientes" element={<ClientLayout />}>
          <Route path="/clientes" element={<ClientHomePage />} />
            <Route path="/clientes/mis-citas" element={<ClientAppointmentsPage />} />
            <Route path="/clientes/mis-citas/programar-cita" element={<CreateAppointmentPage />} />
            <Route path="/clientes/mis-citas/editar/:id" element={<EditAppointmentPage />} />
            <Route path="/clientes/perfil" element={<ClientProfilePage />} />
            <Route path="/clientes/membresias" element={<ClientMembershipsPage />} />
            <Route path="/clientes/mi-membresia" element={<MyMembershipPage />} />
          </Route>
        </Route>

        {/* --- RUTA 404 (Catch-all) --- */}
        {/* Si ninguna ruta coincide, muestra esto */}
        <Route path="*" element={
          <div>
            <h2>404 - Página no encontrada</h2>
            <p>La ruta que buscas no existe.</p>
          </div>
        } />

      </Routes>
    </div>
  );
}

export default App;


