import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useIncidenciaDetalle } from '../../hooks/useIncidenciaDetalle';
import Badge from '../../components/common/Badge';
import { 
  Calendar, MapPin, User, CheckCircle, XCircle, Clock, 
  ArrowRight, Camera, History, ChevronLeft, AlertCircle, FileText 
} from 'lucide-react';

const Detalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    incidencia, 
    tecnicos, 
    estados, 
    loading, 
    error, 
    updateAsignacion, 
    updateEstado,
    validarCierre
  } = useIncidenciaDetalle(id);

  const tecnicosFiltrados = React.useMemo(() => {
    if (!incidencia) return [];
    const cat = incidencia.categoria;
    if (!cat || cat === 'Ambiguo') return tecnicos;
    return tecnicos.filter(tec => tec.especialidad === cat);
  }, [tecnicos, incidencia]);

  const [selectedTecnico, setSelectedTecnico] = useState('');
  const [selectedEstado, setSelectedEstado] = useState('');
  const [motivoRechazo, setMotivoRechazo] = useState('');
  const [mostrarModalRechazo, setMostrarModalRechazo] = useState(false);
  const [actionMessage, setActionMessage] = useState({ text: '', type: '' });

  const getImageUrl = (filename) => {
    if (!filename) return null;
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
    const serverUrl = baseUrl.replace('/api', '');
    return `${serverUrl}/uploads/${filename}`;
  };

  const handleAsignar = async () => {
    if (!selectedTecnico) return;
    const res = await updateAsignacion(selectedTecnico);
    setActionMessage({
      text: res.success ? 'Técnico asignado correctamente.' : res.message,
      type: res.success ? 'success' : 'error'
    });
    setTimeout(() => setActionMessage({ text: '', type: '' }), 3000);
  };

  const handleCambiarEstado = async () => {
    if (!selectedEstado) return;
    const res = await updateEstado(selectedEstado);
    setActionMessage({
      text: res.success ? 'Estado actualizado correctamente.' : res.message,
      type: res.success ? 'success' : 'error'
    });
    setTimeout(() => setActionMessage({ text: '', type: '' }), 3000);
  };

  // HU-09: Aprobación y Rechazo de Cierre
  const handleAprobarCierre = async () => {
    if (window.confirm('¿Está seguro de aprobar el cierre definitivo de esta incidencia?')) {
      const res = await validarCierre(true, 'Cierre aprobado');
      setActionMessage({
        text: res.success ? 'Cierre de incidencia aprobado correctamente.' : res.message,
        type: res.success ? 'success' : 'error'
      });
      setTimeout(() => setActionMessage({ text: '', type: '' }), 3000);
    }
  };

  const handleRechazarCierre = async () => {
    if (!motivoRechazo.trim()) {
      alert('Debe ingresar un motivo para rechazar el cierre.');
      return;
    }
    const res = await validarCierre(false, motivoRechazo);
    setActionMessage({
      text: res.success ? 'Cierre rechazado. El ticket ha sido reabierto a En Progreso.' : res.message,
      type: res.success ? 'success' : 'error'
    });
    setMostrarModalRechazo(false);
    setMotivoRechazo('');
    setTimeout(() => setActionMessage({ text: '', type: '' }), 4000);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', gap: '1rem' }}>
        <div style={{ border: '4px solid rgba(0, 59, 115, 0.1)', borderLeftColor: 'var(--color-primary)', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ fontWeight: '600', color: 'var(--text-light)' }}>Cargando información del ticket...</p>
      </div>
    );
  }

  if (error) return <div className="glass-panel" style={{ padding: '2rem', color: 'var(--status-rejected)' }}>{error}</div>;
  if (!incidencia) return <div className="glass-panel" style={{ padding: '2rem' }}>No se encontró la incidencia seleccionada.</div>;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingBottom: '4rem' }}>
      
      {/* Botón Volver y Título */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <button 
          onClick={() => navigate('/dashboard')}
          style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.6rem 1.25rem', 
            borderRadius: '10px', 
            border: '1px solid rgba(0, 39, 68, 0.15)', 
            background: 'white', 
            color: 'var(--color-primary)', 
            fontWeight: '700',
            fontSize: '0.85rem',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <ChevronLeft size={16} />
          Volver al Dashboard
        </button>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-light)', fontWeight: '600' }}>Estado:</span>
          <Badge type={incidencia.nombre_estado || incidencia.estado}>{incidencia.nombre_estado}</Badge>
        </div>
      </div>

      {/* Banner de Mensajes */}
      {actionMessage.text && (
        <div className="glass-panel" style={{ 
          padding: '1rem 1.5rem', 
          borderRadius: '12px', 
          backgroundColor: actionMessage.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          border: `1px solid ${actionMessage.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          color: actionMessage.type === 'success' ? '#065F46' : '#991B1B',
          fontWeight: '600'
        }}>
          {actionMessage.text}
        </div>
      )}

      {/* HU-09: BANNER INTERACTIVO DE CONTROL DE CALIDAD */}
      {String(incidencia.id_estado) === '3' && (
        <div className="glass-panel" style={{ 
          padding: '2rem', 
          borderRadius: '20px', 
          border: '1px solid rgba(139, 92, 246, 0.3)',
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(0, 59, 115, 0.03) 100%)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
          boxShadow: 'var(--shadow-md)'
        }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flex: '1 1 400px' }}>
            <div style={{ padding: '0.75rem', backgroundColor: 'rgba(139, 92, 246, 0.15)', borderRadius: '12px', color: '#8B5CF6' }}>
              <CheckCircle size={28} />
            </div>
            <div>
              <h3 style={{ color: 'var(--color-primary)', fontWeight: '800', fontSize: '1.2rem' }}>Control de Calidad: Validación de Cierre</h3>
              <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                El técnico ha marcado esta incidencia como **Resuelta** y reportó **{incidencia.horas_hombre || 0} horas-hombre**. Como supervisor, debe validar y auditar el trabajo realizado.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button 
              onClick={handleAprobarCierre}
              style={{ 
                padding: '0.75rem 1.5rem', 
                backgroundColor: 'var(--status-resolved)', 
                color: 'white', 
                border: 'none', 
                borderRadius: '10px', 
                fontWeight: '700', 
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <CheckCircle size={18} />
              Aprobar y Cerrar
            </button>
            <button 
              onClick={() => setMostrarModalRechazo(true)}
              style={{ 
                padding: '0.75rem 1.5rem', 
                backgroundColor: 'var(--status-rejected)', 
                color: 'white', 
                border: 'none', 
                borderRadius: '10px', 
                fontWeight: '700', 
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <XCircle size={18} />
              Rechazar Solución
            </button>
          </div>
        </div>
      )}

      {/* Grid Principal */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        
        {/* Columna Izquierda: Información Detallada y Evidencias */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Ficha General */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.75rem', marginBottom: '1.25rem', color: 'var(--color-primary)', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={18} /> Detalles de Incidencia #{id}
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <span style={{ color: 'var(--text-light)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Descripción Falla</span>
                <p style={{ fontWeight: '500', color: 'var(--text-dark)', fontSize: '0.95rem', marginTop: '0.25rem', lineHeight: '1.5' }}>{incidencia.descripcion}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <span style={{ color: 'var(--text-light)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Urgencia</span>
                  <div style={{ marginTop: '0.25rem' }}><Badge type={incidencia.urgencia}>{incidencia.urgencia}</Badge></div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-light)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Categoría</span>
                  <p style={{ fontWeight: '600', color: 'var(--text-dark)', fontSize: '0.9rem', marginTop: '0.25rem' }}>{incidencia.nombre_tipo || 'Sin Clasificar'}</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <span style={{ color: 'var(--text-light)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Ubicación</span>
                  <p style={{ fontWeight: '600', color: 'var(--text-dark)', fontSize: '0.9rem', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <MapPin size={14} color="var(--color-secondary)" />
                    {incidencia.nombre_pabellon} - {incidencia.nombre_salon}
                  </p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-light)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Reportado por</span>
                  <p style={{ fontWeight: '600', color: 'var(--text-dark)', fontSize: '0.9rem', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <User size={14} color="var(--text-light)" />
                    {incidencia.usuario_reporta || `ID #${incidencia.id_usuario_reporta}`}
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <span style={{ color: 'var(--text-light)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Fecha Registro</span>
                  <p style={{ fontWeight: '600', color: 'var(--text-dark)', fontSize: '0.85rem', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Calendar size={14} color="var(--text-light)" />
                    {new Date(incidencia.fecha_creacion).toLocaleString()}
                  </p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-light)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Horas Invertidas</span>
                  <p style={{ fontWeight: '700', color: 'var(--color-primary)', fontSize: '0.9rem', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={14} />
                    {incidencia.horas_hombre || '0.0'} hrs-hombre
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Galería de Evidencias */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.75rem', marginBottom: '1.25rem', color: 'var(--color-primary)', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Camera size={18} /> Evidencias Visuales
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-light)', textTransform: 'uppercase' }}>Foto del Código</span>
                {incidencia.foto_codigo ? (
                  <div style={{ width: '100%', height: '140px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: '#F1F5F9' }}>
                    <img 
                      src={getImageUrl(incidencia.foto_codigo)} 
                      alt="Código Patrimonial" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }}
                      onClick={() => window.open(getImageUrl(incidencia.foto_codigo), '_blank')}
                    />
                  </div>
                ) : (
                  <div style={{ width: '100%', height: '140px', borderRadius: '12px', border: '1px dashed rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--text-light)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                    Sin foto de código
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-light)', textTransform: 'uppercase' }}>Foto de la Avería</span>
                {incidencia.foto_averia ? (
                  <div style={{ width: '100%', height: '140px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: '#F1F5F9' }}>
                    <img 
                      src={getImageUrl(incidencia.foto_averia)} 
                      alt="Avería Reportada" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }}
                      onClick={() => window.open(getImageUrl(incidencia.foto_averia), '_blank')}
                    />
                  </div>
                ) : (
                  <div style={{ width: '100%', height: '140px', borderRadius: '12px', border: '1px dashed rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--text-light)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                    Sin foto de avería
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Asignación, Estados y Auditoría */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Gestión del Supervisor */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.75rem', marginBottom: '1.25rem', color: 'var(--color-primary)', fontWeight: '800' }}>
              Gestión Administrativa
            </h3>
            
            {/* Asignar/Transferir Técnico */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', color: 'var(--text-light)', marginBottom: '0.5rem', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>
                Asignar/Transferir Técnico
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <select 
                  value={selectedTecnico} 
                  onChange={(e) => setSelectedTecnico(e.target.value)}
                  style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none', backgroundColor: 'white', fontSize: '0.9rem' }}
                >
                  <option value="">-- Seleccionar Técnico --</option>
                  {tecnicosFiltrados.map(tec => (
                    <option key={tec.id_usuario} value={tec.id_usuario}>
                      {tec.nombre_completo} {tec.especialidad ? `(${tec.especialidad})` : ''}
                    </option>
                  ))}
                </select>
                <button 
                  onClick={handleAsignar}
                  style={{ padding: '0.75rem 1.25rem', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '700', fontSize: '0.85rem' }}
                >
                  {incidencia.id_tecnico_asignado ? 'Reasignar' : 'Asignar'}
                </button>
              </div>
              {incidencia.tecnico_asignado && (
                <p style={{ fontSize: '0.8rem', color: 'var(--status-progress)', marginTop: '0.5rem', fontWeight: '600' }}>
                  Técnico actual: {incidencia.tecnico_asignado}
                </p>
              )}
            </div>

            {/* Forzar Cambio Estado */}
            <div>
              <label style={{ display: 'block', color: 'var(--text-light)', marginBottom: '0.5rem', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>
                Forzar Cambio de Estado (Sobrescribir)
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <select 
                  value={selectedEstado} 
                  onChange={(e) => setSelectedEstado(e.target.value)}
                  style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none', backgroundColor: 'white', fontSize: '0.9rem' }}
                >
                  <option value="">-- Forzar a... --</option>
                  {estados.map(est => (
                    <option key={est.id_estado} value={est.id_estado}>{est.nombre_estado}</option>
                  ))}
                </select>
                <button 
                  onClick={handleCambiarEstado}
                  style={{ padding: '0.75rem 1.25rem', backgroundColor: 'rgba(0,163,224,0.1)', color: 'var(--color-secondary)', border: 'none', borderRadius: '10px', fontWeight: '700', fontSize: '0.85rem' }}
                >
                  Actualizar
                </button>
              </div>
            </div>
          </div>

          {/* Historial de Cambios / Auditoría */}
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
            <h3 style={{ borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.75rem', color: 'var(--color-primary)', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <History size={18} /> Historial y Auditoría
            </h3>

            {/* Timeline */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1, overflowY: 'auto', maxHeight: '300px', paddingLeft: '0.5rem' }}>
              {!incidencia.historial || incidencia.historial.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-light)', fontSize: '0.85rem', fontStyle: 'italic', padding: '1.5rem 0' }}>
                  No se registran auditorías para este ticket.
                </div>
              ) : (
                incidencia.historial.map((hist, index) => (
                  <div key={hist.id_historial} style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
                    
                    {/* Línea vertical conectora */}
                    {index !== incidencia.historial.length - 1 && (
                      <div style={{ 
                        position: 'absolute', 
                        left: '11px', 
                        top: '24px', 
                        bottom: '-20px', 
                        width: '2px', 
                        backgroundColor: 'rgba(0, 59, 115, 0.08)' 
                      }}></div>
                    )}
                    
                    {/* Punto indicador */}
                    <div style={{ 
                      width: '24px', 
                      height: '24px', 
                      borderRadius: '50%', 
                      backgroundColor: 'rgba(0, 59, 115, 0.05)', 
                      color: 'var(--color-primary)',
                      border: '2px solid white',
                      display: 'flex', 
                      justifyContent: 'center', 
                      alignItems: 'center',
                      flexShrink: 0,
                      zIndex: 1
                    }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary)' }}></div>
                    </div>

                    {/* Contenido */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-dark)', fontWeight: '700' }}>
                        {hist.descripcion_cambio}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: '500' }}>
                        <span>Actor: {hist.actor}</span>
                        <span>•</span>
                        <span>{new Date(hist.fecha_cambio).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Rechazo de Cierre (HU-09) */}
      {mostrarModalRechazo && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0, 34, 68, 0.4)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '500px',
            padding: '2rem',
            borderRadius: '24px',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ color: 'var(--color-primary)', fontSize: '1.25rem', fontWeight: '800' }}>
                Rechazar Cierre de Falla
              </h3>
              <button onClick={() => setMostrarModalRechazo(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)' }}><XCircle size={20} /></button>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
              Al rechazar el cierre, el ticket volverá automáticamente al estado **En Progreso** y se le notificará al técnico asignado. Por favor, indique las razones técnicas o de calidad del rechazo:
            </p>

            <textarea 
              rows={4}
              placeholder="Ej: La avería en el equipo aún persiste, la pantalla sigue parpadeando y se requiere revisión adicional..."
              value={motivoRechazo}
              onChange={(e) => setMotivoRechazo(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '12px',
                border: '1px solid rgba(0,0,0,0.1)',
                outline: 'none',
                resize: 'none',
                fontSize: '0.85rem',
                fontFamily: 'inherit'
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button 
                onClick={() => setMostrarModalRechazo(false)}
                style={{
                  padding: '0.75rem 1.25rem',
                  backgroundColor: 'rgba(0,0,0,0.05)',
                  color: 'var(--text-dark)',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '700',
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                Cancelar
              </button>
              <button 
                onClick={handleRechazarCierre}
                style={{
                  padding: '0.75rem 1.25rem',
                  backgroundColor: 'var(--status-rejected)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '700',
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                Rechazar y Reabrir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Detalle;
