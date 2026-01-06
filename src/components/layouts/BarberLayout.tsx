import { Outlet } from 'react-router-dom';

import AdminLayoutComponent from '../layout/AdminLayout';

// Barbershop-main header (shows logged-in user)
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import MainHeader from 'barbershop-main/src/components/layout/Header/Header.js';

export default function BarberLayout() {
  const menuItems = [
    { href: '/barber/dashboard', label: 'Dashboard', icon: 'fas fa-home' },
    { href: '/barber/calendar', label: 'Calendario', icon: 'fa-solid fa-calendar' },
    { href: '/barber/citas', label: 'Citas', icon: 'fa-solid fa-bookmark' },
    { href: '/barber/messages', label: 'Mensajes', icon: 'fa-solid fa-comments' },
    { href: '/barber/settings', label: 'Ajustes', icon: 'fas fa-cog' },
    { href: '/barber/help', label: 'Ayuda', icon: 'fas fa-question-circle' },
  ];

  return (
    <AdminLayoutComponent
      header={<MainHeader />}
      menuItems={menuItems}
      exactActiveRoutes={['/barber/dashboard']}
    >
      <Outlet />
    </AdminLayoutComponent>
  );
}
