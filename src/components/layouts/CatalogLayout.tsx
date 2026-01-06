import { Outlet } from 'react-router-dom';
import { AuthProvider } from 'barbershop-main/src/context/AuthContext.js';

export default function CatalogLayout() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}
