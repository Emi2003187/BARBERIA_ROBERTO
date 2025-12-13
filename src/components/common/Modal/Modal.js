import React from 'react';
import styles from './Modal.module.css';
import { ReactComponent as CloseIcon } from '../../../assets/icons/cross.svg';

const Modal = ({ isOpen, onClose, children }) => {
  // Si el modal no está abierto, no renderiza nada.
  if (!isOpen) {
    return null;
  }

  return (
    <div className={styles['modal-overlay']} onClick={onClose}>
      {/* El contenedor del modal. Se usa e.stopPropagation() para evitar que se cierre al hacer clic dentro de él. */}
      <div className={styles['modal-content']} onClick={(e) => e.stopPropagation()}>
        <button className={styles['modal-close-button']} onClick={onClose}>
          <CloseIcon />
        </button>
        {/* Aquí se renderizará el contenido que le pasemos */}
        {children}
      </div>
    </div>
  );
};

export default Modal;