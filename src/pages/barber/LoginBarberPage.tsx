// Import JS component from Barbershop-main via alias
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import LoginPage from 'barbershop-main/src/pages/LoginPage/LoginPage.js';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { AuthProvider } from 'barbershop-main/src/context/AuthContext.js';

export default function LoginBarberPage() {
  return (
    <AuthProvider>
      <LoginPage />
    </AuthProvider>
  );
}
