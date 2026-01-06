import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import RootLayout from './components/layouts/RootLayout';
const CatalogLayout = lazy(() => import('./components/layouts/CatalogLayout'));

// Home page
import HomePage from './pages/HomePage';
const MembershipsMainPage = lazy(() => import('./pages/MembershipsMainPage'));

// Catalog pages
const CatalogPage = lazy(() => import('./pages/catalog/CatalogPage'));
const ProductDetailsPage = lazy(() => import('./pages/catalog/ProductDetailsPage'));
const BookingPage = lazy(() => import('./pages/catalog/BookingPage'));
const CartPage = lazy(() => import('./pages/catalog/CartPage'));
const CheckoutPage = lazy(() => import('./pages/catalog/CheckoutPage'));
const ClientSettingsPage = lazy(() => import('./pages/catalog/ClientSettingsPage'));
// Barber panel pages (from Barbershop-main)
const LoginBarberPage = lazy(() => import('./pages/barber/LoginBarberPage'));
const ScheduleBarberPage = lazy(() => import('./pages/barber/ScheduleBarberPage'));
const AppointmentsBarberPage = lazy(() => import('./pages/barber/AppointmentsBarberPage'));
const AgendaBarberPage = lazy(() => import('./pages/barber/AgendaBarberPage'));
const BarberLayout = lazy(() => import('./components/layouts/BarberLayout'));
const ManageCatalogPage = lazy(() => import('./pages/catalog/ManageCatalogPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const PassResetPage = lazy(() => import('./pages/auth/PassResetPage'));

// Admin pages
const AdminLayout = lazy(() => import('./components/layouts/AdminLayout'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const CalendarPage = lazy(() => import('./pages/admin/CalendarPage'));
const AppointmentsPage = lazy(() => import('./pages/admin/AppointmentsPage'));
const CreateAppointmentPage = lazy(() => import('./pages/admin/CreateAppointmentPage'));
const AppointmentsHistoryPage = lazy(() => import('./pages/admin/AppointmentsHistoryPage'));
const MessagesPage = lazy(() => import('./pages/admin/MessagesPage'));
const ServicesPage = lazy(() => import('./pages/admin/ServicesPage'));
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage'));
const HelpPage = lazy(() => import('./pages/admin/HelpPage'));
const ManageMembershipsMainPage = lazy(() => import('./pages/admin/ManageMembershipsMainPage'));
const ManageUsersMainPage = lazy(() => import('./pages/admin/ManageUsersMainPage'));
const RegistryCodesMainPage = lazy(() => import('./pages/admin/RegistryCodesMainPage'));

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        path: 'login',
        element: <LoginBarberPage />,
      },
      {
        // Compatibilidad: Barbershop-main redirigía clientes a /clientes
        path: 'clientes',
        element: <Navigate to="/catalog" replace />,
      },
      {
        // Compatibilidad: rutas antiguas de barbero (/barberos/*)
        path: 'barberos/*',
        element: <Navigate to="/barber/agenda" replace />,
      },
      {
        path: 'membresias',
        element: <MembershipsMainPage />,
      },
      {
        path: 'registro',
        element: <RegisterPage />,
      },
      {
        path: 'reestablecer-contrasena',
        element: <PassResetPage />,
      },
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'catalog',
        element: <CatalogLayout />,
        children: [
          {
            index: true,
            element: <CatalogPage />,
          },
          {
            path: 'product',
            element: <ProductDetailsPage />,
          },
          {
            path: 'booking',
            element: <BookingPage />,
          },
          {
            path: 'cart',
            element: <CartPage />,
          },
          {
            path: 'checkout',
            element: <CheckoutPage />,
          },
          {
            path: 'manage',
            element: <ManageCatalogPage />,
          },
          {
            path: 'settings',
            element: <ClientSettingsPage />,
          },
        ],
      },
      {
        path: 'admin',
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <DashboardPage />,
          },
          {
            path: 'calendar',
            element: <CalendarPage />,
          },
          {
            path: 'appointments',
            element: <AppointmentsPage />,
          },
          {
            path: 'citas',
            element: <AppointmentsPage />,
          },
          {
            path: 'crear-cita',
            element: <CreateAppointmentPage />,
          },
          {
            path: 'citas/historial',
            element: <AppointmentsHistoryPage />,
          },
          {
            path: 'messages',
            element: <MessagesPage />,
          },
          {
            path: 'services',
            element: <ServicesPage />,
          },
          {
            path: 'settings',
            element: <SettingsPage />,
          },
          {
            path: 'help',
            element: <HelpPage />,
          },
          {
            path: 'membresias',
            element: <ManageMembershipsMainPage />,
          },
          {
            path: 'usuarios',
            element: <ManageUsersMainPage />,
          },
          {
            path: 'codigos-registro',
            element: <RegistryCodesMainPage />,
          },
        ],
      },
      {
        path: 'barber',
        element: <BarberLayout />,
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: 'login', element: <Navigate to="/login" replace /> },

          // Same items as admin (barber-prefixed routes)
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'messages', element: <MessagesPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'help', element: <HelpPage /> },

          // BarbershopReact barber panel routes
          { path: 'calendar', element: <AgendaBarberPage /> },
          { path: 'citas', element: <AppointmentsBarberPage /> },

          // Admin-only pages (barbers should not access these)
          { path: 'membresias', element: <Navigate to="/barber/dashboard" replace /> },
          { path: 'usuarios', element: <Navigate to="/barber/dashboard" replace /> },

          // Alias: Barbershop-main naming
          { path: 'agenda', element: <Navigate to="/barber/calendar" replace /> },

          // Backwards-compatible routes
          { path: 'schedule', element: <Navigate to="/barber/agenda" replace /> },
          { path: 'appointments', element: <Navigate to="/barber/citas" replace /> },

          // Keep Horarios accessible (Barbershop-main: /barberos/horarios)
          { path: 'horarios', element: <ScheduleBarberPage /> },
        ]
      }
    ],
  },
]);
