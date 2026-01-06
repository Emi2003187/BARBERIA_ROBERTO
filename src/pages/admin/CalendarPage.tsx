import { AuthProvider } from 'barbershop-main/src/context/AuthContext.js';
import AdminAgendaPage from './AdminAgendaPage';

export default function CalendarPage() {
  return (
    <AuthProvider>
      <AdminAgendaPage />
    </AuthProvider>
  );
}
