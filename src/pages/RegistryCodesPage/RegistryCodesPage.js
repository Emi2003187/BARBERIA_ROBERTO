import React, { useState, useEffect } from 'react';
import { userService } from '../../services/userService';
import styles from './RegistryCodesPage.module.css';
import { ReactComponent as CopyIcon } from '../../assets/icons/file-edit.svg';
import { useNavigate } from 'react-router-dom';

const RegistryCodesPage = () => {
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Estado para el botón de generar (evitar doble click)
  const [isGenerating, setIsGenerating] = useState(false);
  const navigate = useNavigate();

  // Carga inicial
  const fetchCodes = async () => {
    try {
      setLoading(true);
      const data = await userService.getAllRegistrationCodes();
      
      // Ordenamos: Los más nuevos (ID más alto) primero
      const sortedData = data.sort((a, b) => b.id - a.id);
      
      setCodes(sortedData);
    } catch (err) {
      console.error("Error cargando códigos:", err);
      setError("No se pudieron cargar los códigos de registro.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCodes();
  }, []);

  // Generar código
  const handleGenerateCode = async () => {
    try {
      setIsGenerating(true);
      await userService.generateRegistrationCode();
      
      // Recargamos la lista para ver el nuevo código arriba
      await fetchCodes();
    } catch (err) {
      console.error("Error generando código:", err);
      alert("Error al generar el código. Intenta nuevamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Copiar al portapapeles
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert(`Código ${text} copiado al portapapeles.`);
  };

  // Helper para formato fecha
  const formatDate = (isoString) => {
    if (!isoString) return '-';
    return new Date(isoString).toLocaleString('es-MX', {
        day: '2-digit', month: 'short', year: 'numeric', 
        hour: '2-digit', minute:'2-digit'
    });
  };

  if (loading && codes.length === 0) return <div className={styles.loading}>Cargando códigos...</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles['page-container']}>
      <main className={styles['content-wrapper']}>
        
        <header className={styles['page-header']}>
          <div>
            <h1>Códigos de Registro</h1>
            <p className={styles.subtitle}>Gestiona los tokens de acceso para nuevos usuarios.</p>
          </div>
          <div className={styles['header-buttons-container']}>
            <button 
              className={styles['generate-button']} 
              onClick={handleGenerateCode}
              disabled={isGenerating}
            >
              {isGenerating ? 'Generando...' : '+ Generar Código'}
            </button>
            <button className={styles['generate-button']} onClick={() => navigate('/admin/usuarios')}>
              Volver
            </button>
          </div>
          
        </header>

        <div className={styles['table-container']}>
          <table className={styles['data-table']}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Código</th>
                <th>Estado</th>
                <th>Usado Por</th>
                <th>Creado En</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {codes.map((item) => (
                <tr key={item.id} className={item.usado ? styles.rowUsed : styles.rowActive}>
                  <td>{item.id}</td>
                  
                  {/* Celda del Código */}
                  <td>
                    <span className={styles.codeText}>{item.codigo}</span>
                  </td>

                  {/* Celda de Estado */}
                  <td>
                    {item.usado ? (
                        <span className={`${styles.badge} ${styles.badgeUsed}`}>USADO</span>
                    ) : (
                        <span className={`${styles.badge} ${styles.badgeActive}`}>DISPONIBLE</span>
                    )}
                  </td>

                  {/* Celda Usado Por */}
                  <td>
                    {item.usado_por ? (
                        <div className={styles.userInfo}>
                            <strong>{item.usado_por.username}</strong>
                            <br/>
                            <small>{item.usado_por.nombres} {item.usado_por.apellidos}</small>
                        </div>
                    ) : (
                        <span className={styles.placeholder}>-</span>
                    )}
                  </td>

                  <td>{formatDate(item.creado_en)}</td>

                  <td>
                    {/* Solo permitimos copiar si no ha sido usado (opcional) */}
                    {!item.usado && (
                        <button 
                            className={styles.actionBtn}
                            onClick={() => copyToClipboard(item.codigo)}
                            title="Copiar código"
                        >
                            Copiar
                        </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {codes.length === 0 && (
            <div className={styles.emptyState}>
                No hay códigos generados aún.
            </div>
          )}
        </div>

      </main>
    </div>
  );
};

export default RegistryCodesPage;