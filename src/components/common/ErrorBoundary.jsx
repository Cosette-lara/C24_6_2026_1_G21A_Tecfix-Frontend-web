import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', fontFamily: 'sans-serif', backgroundColor: '#FFF5F5', color: '#C53030', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ fontWeight: 'bold', fontSize: '1.5rem' }}>Algo salió mal en la aplicación (Error de Renderizado)</h2>
          <p style={{ fontWeight: 'bold' }}>Detalle: {this.state.error?.toString()}</p>
          <pre style={{ backgroundColor: '#FFF', padding: '1rem', borderRadius: '8px', border: '1px solid #FEB2B2', overflowX: 'auto', fontSize: '0.85rem', whiteSpace: 'pre-wrap' }}>
            {this.state.error?.stack || this.state.errorInfo?.componentStack}
          </pre>
          <div>
            <button 
              onClick={() => { localStorage.clear(); window.location.href = '/login'; }} 
              style={{ padding: '0.75rem 1.5rem', backgroundColor: '#C53030', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              Cerrar Sesión y Limpiar Datos
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
