import { AuthProvider } from 'barbershop-main/src/context/AuthContext.js';
import AdminAppointmentsPage from 'barbershop-main/src/pages/AdminAppointmentsPage/AdminAppointmentsPage.js';

export default function AppointmentsPage() {
  return (
    <AuthProvider>
      <AdminAppointmentsPage />
    </AuthProvider>
  );
}
