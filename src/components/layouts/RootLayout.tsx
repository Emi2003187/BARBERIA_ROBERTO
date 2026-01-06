import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { CartProvider } from '../../context/CartContext';
import '../../styles/globals/main.css';

export default function RootLayout() {
  return (
    <CartProvider>
      <Suspense fallback={<div style={{ padding: 24 }}>Cargando...</div>}>
        <Outlet />
      </Suspense>
    </CartProvider>
  );
}
