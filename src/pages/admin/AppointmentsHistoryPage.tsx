import { AuthProvider } from 'barbershop-main/src/context/AuthContext.js';
import AppointmentHistoryPageMain from 'barbershop-main/src/pages/AppointmentHistoryPage/AppointmentHistoryPage.js';

export default function AppointmentsHistoryPage() {
  return (
    <AuthProvider>
      <AppointmentHistoryPageMain />
    </AuthProvider>
  );
}
