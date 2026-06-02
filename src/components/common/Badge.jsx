import React from 'react';

const Badge = ({ children, type }) => {
  // Configuración de colores basada en el tipo (estado o urgencia)
  const getBadgeStyle = () => {
    switch (type?.toLowerCase()) {
      // Urgencias
      case 'crítica':
      case 'critica':
        return { backgroundColor: '#FEE2E2', color: '#991B1B', border: '1px solid #F87171' };
      case 'alta':
        return { backgroundColor: '#FFEDD5', color: '#9A3412', border: '1px solid #FDBA74' };
      case 'media':
        return { backgroundColor: '#FEF3C7', color: '#92400E', border: '1px solid #FCD34D' };
      case 'baja':
        return { backgroundColor: '#E0F2FE', color: '#075985', border: '1px solid #7DD3FC' };
      
      // Estados
      case 'pendiente':
        return { backgroundColor: '#FEF3C7', color: '#92400E', border: '1px solid #FCD34D' };
      case 'en progreso':
        return { backgroundColor: '#DBEAFE', color: '#1E40AF', border: '1px solid #93C5FD' };
      case 'resuelto (por validar)':
        return { backgroundColor: '#E0E7FF', color: '#3730A3', border: '1px solid #A5B4FC' };
      case 'cerrado':
        return { backgroundColor: '#D1FAE5', color: '#065F46', border: '1px solid #6EE7B7' };
      case 'rechazado':
        return { backgroundColor: '#FEE2E2', color: '#991B1B', border: '1px solid #F87171' };
        
      default:
        return { backgroundColor: '#F3F4F6', color: '#374151', border: '1px solid #D1D5DB' };
    }
  };

  const style = {
    display: 'inline-block',
    padding: '0.25rem 0.75rem',
    borderRadius: '9999px',
    fontSize: '0.75rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.025em',
    ...getBadgeStyle()
  };

  return <span style={style}>{children}</span>;
};

export default Badge;
