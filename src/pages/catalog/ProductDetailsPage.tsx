import { useNavigate } from 'react-router-dom';
import ProductDetails from '../../components/features/catalog/ProductDetails';

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { useAuth } from 'barbershop-main/src/context/AuthContext.js';
import GuestPromptModal from '../../components/common/GuestPromptModal';

export default function ProductDetailsPage() {
  const navigate = useNavigate();
  const auth = (useAuth as any)?.();
  const isAuthenticated = !!auth?.isAuthenticated;

  if (!isAuthenticated) {
    return (
      <GuestPromptModal
        open={true}
        message={'Inicie sesion o registrese para ver los detalles'}
        onAcknowledge={() => navigate('/login', { replace: true })}
      />
    );
  }

  return <ProductDetails />;
}
