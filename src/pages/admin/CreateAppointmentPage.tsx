import { AuthProvider } from 'barbershop-main/src/context/AuthContext.js';
import CreateAppointmentPageMain from 'barbershop-main/src/pages/CreateAppointmentPage/CreateAppointmentPage.js';

export default function CreateAppointmentPage() {
  return (
    <AuthProvider>
      <CreateAppointmentPageMain />
    </AuthProvider>
  );
}
