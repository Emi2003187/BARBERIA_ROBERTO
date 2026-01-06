import { Outlet } from 'react-router-dom';
import AdminLayoutComponent from '../layout/AdminLayout';

export default function AdminLayout() {
  return (
    <AdminLayoutComponent>
      <Outlet />
    </AdminLayoutComponent>
  );
}
