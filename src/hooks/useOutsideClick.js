import { useEffect } from 'react';

// Este es un "hook" personalizado.
function useOutsideClick(ref, callback) {
  useEffect(() => {
    function handleClickOutside(event) {
      // Si el 'ref' existe y el clic NO fue dentro del elemento 'ref'
      if (ref.current && !ref.current.contains(event.target)) {
        callback(); // Ejecuta la función (por ejemplo, cerrar el panel)
      }
    }
    // Agrega el listener al documento
    document.addEventListener('mousedown', handleClickOutside);
    // Limpia el listener cuando el componente se desmonta
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [ref, callback]);
}

export default useOutsideClick;