import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIncidencias } from '../../hooks/useIncidencias';
import api from '../../api/axiosConfig';
import Badge from '../../components/common/Badge';
import { User, Calendar, MapPin, AlertCircle, ArrowUpDown, Check, X, ShieldAlert, Sparkles } from 'lucide-react';

const Dashboard = () => {
  const { incidencias, pabellones, estados, loading, error, refetch } = useIncidencias();
  const navigate = useNavigate();

  // Estados para filtros
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroUrgencia, setFiltroUrgencia] = useState('');
  const [filtroPabellon, setFiltroPabellon] = useState('');
  const [buscarTexto, setBuscarTexto] = useState('');
  const [ordenFecha, setOrdenFecha] = useState('desc'); // 'asc' o 'desc'

  // Técnicos y modal de asignación
  const [tecnicos, setTecnicos] = useState([]);
  const [modalAsignacion, setModalAsignacion] = useState({ visible: false, incidencia: null });
  const [mensajeAlerta, setMensajeAlerta] = useState(null);

  useEffect(() => {
    // Cargar técnicos activos en el montaje
    api.get('/usuarios?rol=Tecnico')
      .then(res => setTecnicos(res.data))
      .catch(err => console.error("Error al obtener técnicos", err));
  }, []);

  // Lógica de filtrado y ordenación
  const incidenciasFiltradas = useMemo(() => {
    let result = incidencias.filter(inc => {
      const matchEstado = filtroEstado === '' || String(inc.id_estado) === String(filtroEstado);
      const matchUrgencia = filtroUrgencia === '' || inc.urgencia === filtroUrgencia;
      const matchPabellon = filtroPabellon === '' || String(inc.id_pabellon) === String(filtroPabellon);
      
      const searchLower = buscarTexto.toLowerCase();
      const matchTexto = buscarTexto === '' || 
        inc.descripcion.toLowerCase().includes(searchLower) ||
        (inc.nombre_salon && inc.nombre_salon.toLowerCase().includes(searchLower)) ||
        (inc.nombre_tipo && inc.nombre_tipo.toLowerCase().includes(searchLower));

      return matchEstado && matchUrgencia && matchPabellon && matchTexto;
    });

    // Ordenar por fecha
    return result.sort((a, b) => {
      const dateA = new Date(a.fecha_creacion);
      const dateB = new Date(b.fecha_creacion);
      return ordenFecha === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }, [incidencias, filtroEstado, filtroUrgencia, filtroPabellon, buscarTexto, ordenFecha]);

  // Métricas generales
  const metricas = useMemo(() => {
    return {
      total: incidencias.length,
      pendientes: incidencias.filter(i => String(i.id_estado) === '1').length,
      progreso: incidencias.filter(i => String(i.id_estado) === '2').length,
      porValidar: incidencias.filter(i => String(i.id_estado) === '3').length,
      cerradas: incidencias.filter(i => String(i.id_estado) === '4').length,
      criticas: incidencias.filter(i => i.urgencia === 'Crítica' || i.urgencia === 'Alta').length,
    };
  }, [incidencias]);

  // Datos para los gráficos SVG
  const chartData = useMemo(() => {
    // 1. Estados
    const estadosCount = {
      Pendiente: incidencias.filter(i => String(i.id_estado) === '1').length,
      Progreso: incidencias.filter(i => String(i.id_estado) === '2').length,
      Validar: incidencias.filter(i => String(i.id_estado) === '3').length,
      Cerrado: incidencias.filter(i => String(i.id_estado) === '4').length,
      Rechazado: incidencias.filter(i => String(i.id_estado) === '5').length,
    };

    // 2. Urgencia
    const urgenciaCount = {
      Crítica: incidencias.filter(i => i.urgencia === 'Crítica').length,
      Alta: incidencias.filter(i => i.urgencia === 'Alta').length,
      Media: incidencias.filter(i => i.urgencia === 'Media').length,
      Baja: incidencias.filter(i => i.urgencia === 'Baja').length,
    };

    return { estados: estadosCount, urgencia: urgenciaCount };
  }, [incidencias]);

  // Filtrar técnicos por especialidad relacionada a la incidencia
  const tecnicosFiltrados = useMemo(() => {
    if (!modalAsignacion.incidencia) return [];
    const cat = modalAsignacion.incidencia.categoria;
    if (!cat || cat === 'Ambiguo') return tecnicos;
    return tecnicos.filter(tec => tec.especialidad === cat);
  }, [tecnicos, modalAsignacion.incidencia]);

  // Manejo de asignación
  const abrirModalAsignacion = (incidencia) => {
    setModalAsignacion({ visible: true, incidencia });
  };

  const cerrarModalAsignacion = () => {
    setModalAsignacion({ visible: false, incidencia: null });
  };

  const ejecutarAsignacion = async (idTecnico) => {
    const idInc = modalAsignacion.incidencia.id_incidencia;
    try {
      const res = await api.put(`/supervisor/asignar/${idInc}`, { id_tecnico_asignado: idTecnico });
      setMensajeAlerta({ text: `Incidencia #${idInc} asignada exitosamente.`, type: 'success' });
      cerrarModalAsignacion();
      refetch();
      setTimeout(() => setMensajeAlerta(null), 3000);
    } catch (err) {
      console.error(err);
      setMensajeAlerta({ text: err.response?.data?.msg || 'Error al asignar incidencia.', type: 'error' });
      setTimeout(() => setMensajeAlerta(null), 4000);
    }
  };

  // Renderizador de gráfico Donut SVG
  const renderDonutChart = () => {
    const data = chartData.estados;
    const total = Object.values(data).reduce((a, b) => a + b, 0);
    if (total === 0) return <div style={{ color: 'var(--text-light)', padding: '2rem', textAlign: 'center' }}>Sin datos disponibles</div>;

    const colors = {
      Pendiente: 'var(--status-pending)',
      Progreso: 'var(--status-progress)',
      Validar: '#8B5CF6', // Purple
      Cerrado: 'var(--status-resolved)',
      Rechazado: 'var(--status-rejected)'
    };

    let accumulatedPercentage = 0;
    const slices = Object.entries(data).map(([key, val]) => {
      const percentage = (val / total) * 100;
      const dashArray = `${percentage} ${100 - percentage}`;
      const dashOffset = 100 - accumulatedPercentage + 25; // 25 to start at top (12 o'clock)
      accumulatedPercentage += percentage;

      return { key, val, percentage, dashArray, dashOffset, color: colors[key] };
    });

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <div style={{ position: 'relative', width: '160px', height: '160px' }}>
          <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
            {slices.map((slice, index) => slice.val > 0 && (
              <circle
                key={index}
                cx="18"
                cy="18"
                r="15.915"
                fill="transparent"
                stroke={slice.color}
                strokeWidth="4.2"
                strokeDasharray={slice.dashArray}
                strokeDashoffset={slice.dashOffset}
                style={{ transition: 'stroke-width 0.3s ease', cursor: 'pointer' }}
                onMouseEnter={(e) => e.target.setAttribute('stroke-width', '5.2')}
                onMouseLeave={(e) => e.target.setAttribute('stroke-width', '4.2')}
              />
            ))}
          </svg>
          <div style={{ 
            position: 'absolute', 
            top: '50%', 
            left: '50%', 
            transform: 'translate(-50%, -50%)',
            textAlign: 'center'
          }}>
            <p style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--color-primary)' }}>{total}</p>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-light)', fontWeight: 'bold', textTransform: 'uppercase' }}>Total</p>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {slices.map((slice, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: slice.color }}></span>
              <span style={{ fontWeight: '600', color: 'var(--text-dark)' }}>{slice.key}:</span>
              <span style={{ color: 'var(--text-light)' }}>{slice.val} ({Math.round(slice.percentage)}%)</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Renderizador de gráfico de Barras SVG
  const renderBarChart = () => {
    const data = chartData.urgencia;
    const maxVal = Math.max(...Object.values(data), 1);
    const colors = {
      Crítica: 'var(--status-rejected)',
      Alta: '#F97316', // Orange
      Media: 'var(--status-pending)',
      Baja: 'var(--status-resolved)'
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
        {Object.entries(data).map(([key, val], idx) => {
          const widthPercent = (val / maxVal) * 100;
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem' }}>
              <span style={{ width: '60px', fontWeight: '700', color: 'var(--text-dark)', textAlign: 'right' }}>{key}</span>
              <div style={{ flex: 1, height: '14px', backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: '10px', overflow: 'hidden', position: 'relative' }}>
                <div style={{ 
                  width: `${widthPercent}%`, 
                  height: '100%', 
                  backgroundColor: colors[key], 
                  borderRadius: '10px',
                  transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
                  backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.15) 25%, transparent 25%)'
                }}></div>
              </div>
              <span style={{ width: '25px', fontWeight: 'bold', color: 'var(--text-dark)' }}>{val}</span>
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', gap: '1rem' }}>
        <div style={{ border: '4px solid rgba(0, 59, 115, 0.1)', borderLeftColor: 'var(--color-primary)', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ fontWeight: '600', color: 'var(--text-light)' }}>Cargando Panel Operacional...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', border: '1px solid rgba(239, 68, 68, 0.2)', backgroundColor: 'rgba(239, 68, 68, 0.05)', color: 'var(--status-rejected)' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800' }}>
          <ShieldAlert /> Error al Cargar Datos
        </h3>
        <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>{error}</p>
        <button onClick={refetch} style={{ marginTop: '1rem', padding: '0.5rem 1rem', backgroundColor: 'var(--status-rejected)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>Reintentar Conexión</button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '3rem' }}>
      
      {/* Banner de Mensajes de Alerta */}
      {mensajeAlerta && (
        <div className="glass-panel" style={{ 
          padding: '1rem 1.5rem', 
          borderRadius: '12px',
          backgroundColor: mensajeAlerta.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          border: `1px solid ${mensajeAlerta.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          color: mensajeAlerta.type === 'success' ? '#065F46' : '#991B1B',
          fontWeight: '600',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <span>{mensajeAlerta.text}</span>
          <button onClick={() => setMensajeAlerta(null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}><X size={18} /></button>
        </div>
      )}

      {/* Grid de KPIs */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{ content: '""', position: 'absolute', top: '-10px', right: '-10px', width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(0, 59, 115, 0.03)' }}></div>
          <h3 style={{ color: 'var(--text-light)', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase' }}>Pendientes</h3>
          <p style={{ fontSize: '2.25rem', fontWeight: '800', color: 'var(--status-pending)', marginTop: '0.5rem' }}>{metricas.pendientes}</p>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>Esperando asignación manual</span>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
          <h3 style={{ color: 'var(--text-light)', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase' }}>En Progreso</h3>
          <p style={{ fontSize: '2.25rem', fontWeight: '800', color: 'var(--status-progress)', marginTop: '0.5rem' }}>{metricas.progreso}</p>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>Siendo atendidas por técnicos</span>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
          <h3 style={{ color: 'var(--text-light)', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase' }}>Por Validar</h3>
          <p style={{ fontSize: '2.25rem', fontWeight: '800', color: '#8B5CF6', marginTop: '0.5rem' }}>{metricas.porValidar}</p>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>Espera de aprobación (HU-09)</span>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
          <h3 style={{ color: 'var(--text-light)', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase' }}>Urgencia Crítica</h3>
          <p style={{ fontSize: '2.25rem', fontWeight: '800', color: 'var(--status-rejected)', marginTop: '0.5rem' }}>{metricas.criticas}</p>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>Incidencias de nivel crítico o alto</span>
        </div>
      </section>

      {/* Fila de Gráficos de Rendimiento (HU-07) */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ color: 'var(--color-primary)', fontSize: '1rem', fontWeight: '800', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.75rem' }}>
            Distribución por Estado Operacional
          </h3>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {renderDonutChart()}
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ color: 'var(--color-primary)', fontSize: '1rem', fontWeight: '800', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.75rem' }}>
            Volumen por Nivel de Urgencia
          </h3>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {renderBarChart()}
          </div>
        </div>
      </section>

      {/* Controles de Filtros Avanzados (HU-07) */}
      <section className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 style={{ color: 'var(--color-primary)', fontSize: '1rem', fontWeight: '800', marginBottom: '1.25rem' }}>Filtros Avanzados</h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          
          <input 
            type="text" 
            placeholder="Buscar por descripción o salón..." 
            value={buscarTexto}
            onChange={(e) => setBuscarTexto(e.target.value)}
            style={{ 
              flex: '1 1 250px', 
              padding: '0.75rem 1rem', 
              borderRadius: '10px', 
              border: '1px solid rgba(0,0,0,0.1)', 
              backgroundColor: 'white',
              fontSize: '0.9rem',
              outline: 'none'
            }}
          />

          <select 
            value={filtroEstado} 
            onChange={(e) => setFiltroEstado(e.target.value)}
            style={{ padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', minWidth: '160px', backgroundColor: 'white', fontSize: '0.9rem' }}
          >
            <option value="">Todos los Estados</option>
            {estados.map(est => (
              <option key={est.id_estado} value={est.id_estado}>{est.nombre_estado}</option>
            ))}
          </select>

          <select 
            value={filtroUrgencia} 
            onChange={(e) => setFiltroUrgencia(e.target.value)}
            style={{ padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', minWidth: '160px', backgroundColor: 'white', fontSize: '0.9rem' }}
          >
            <option value="">Todas las Urgencias</option>
            <option value="Baja">Baja</option>
            <option value="Media">Media</option>
            <option value="Alta">Alta</option>
            <option value="Crítica">Crítica</option>
          </select>

          <select 
            value={filtroPabellon} 
            onChange={(e) => setFiltroPabellon(e.target.value)}
            style={{ padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', minWidth: '180px', backgroundColor: 'white', fontSize: '0.9rem' }}
          >
            <option value="">Todos los Pabellones</option>
            {pabellones.map(pab => (
              <option key={pab.id_pabellon} value={pab.id_pabellon}>{pab.nombre_pabellon}</option>
            ))}
          </select>

          <button 
            onClick={() => setOrdenFecha(prev => prev === 'desc' ? 'asc' : 'desc')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              padding: '0.75rem 1.25rem', 
              borderRadius: '10px', 
              border: '1px solid rgba(0,39,68,0.15)',
              backgroundColor: 'rgba(0, 59, 115, 0.05)',
              color: 'var(--color-primary)',
              fontWeight: '700',
              fontSize: '0.9rem'
            }}
          >
            <ArrowUpDown size={16} />
            Fecha: {ordenFecha === 'desc' ? 'Recientes' : 'Antiguos'}
          </button>
        </div>
      </section>

      {/* Listado de Incidencias */}
      <section className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ color: 'var(--color-primary)', fontSize: '1.1rem', fontWeight: '800' }}>Ordenes de Trabajo</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Mostrando {incidenciasFiltradas.length} de {incidencias.length} incidencias</span>
          </div>
        </div>

        {incidenciasFiltradas.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-light)' }}>
            No se encontraron incidencias que coincidan con los filtros aplicados.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '850px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid rgba(0,0,0,0.05)', color: 'var(--text-light)', fontSize: '0.85rem', fontWeight: '700' }}>
                  <th style={{ padding: '1rem 0.5rem' }}>ID</th>
                  <th style={{ padding: '1rem' }}>Detalle / Categoría</th>
                  <th style={{ padding: '1rem' }}>Ubicación</th>
                  <th style={{ padding: '1rem' }}>Urgencia</th>
                  <th style={{ padding: '1rem' }}>Estado</th>
                  <th style={{ padding: '1rem' }}>Técnico Asignado</th>
                  <th style={{ padding: '1rem', textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {incidenciasFiltradas.map((inc) => (
                  <tr key={inc.id_incidencia} style={{ borderBottom: '1px solid rgba(0,0,0,0.03)', transition: 'background-color 0.2s', verticalAlign: 'middle' }} className="table-row">
                    <td style={{ padding: '1.25rem 0.5rem', fontWeight: '800', color: 'var(--color-primary)' }}>#{inc.id_incidencia}</td>
                    <td style={{ padding: '1.25rem 1rem' }}>
                      <p style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-dark)' }}>{inc.descripcion}</p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: '500' }}>{inc.nombre_tipo || 'General'}</span>
                    </td>
                    <td style={{ padding: '1.25rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', color: 'var(--text-dark)', fontWeight: '500' }}>
                        <MapPin size={14} color="var(--color-secondary)" />
                        {inc.nombre_pabellon} - {inc.nombre_salon}
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem 1rem' }}>
                      <Badge type={inc.urgencia}>{inc.urgencia}</Badge>
                    </td>
                    <td style={{ padding: '1.25rem 1rem' }}>
                      <Badge type={inc.nombre_estado}>{inc.nombre_estado}</Badge>
                    </td>
                    <td style={{ padding: '1.25rem 1rem' }}>
                      {inc.tecnico_asignado ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(0,163,224,0.1)', color: 'var(--color-secondary)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '0.75rem', fontWeight: '800' }}>
                            {inc.tecnico_asignado.charAt(0)}
                          </div>
                          <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-dark)' }}>{inc.tecnico_asignado}</span>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', fontStyle: 'italic' }}>Sin Asignar</span>
                      )}
                    </td>
                    <td style={{ padding: '1.25rem 1rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                        <button
                          onClick={() => navigate(`/detalle/${inc.id_incidencia}`)}
                          style={{
                            padding: '0.5rem 0.75rem',
                            backgroundColor: 'transparent',
                            color: 'var(--color-primary)',
                            border: '1px solid var(--color-primary)',
                            borderRadius: '8px',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => { e.target.style.backgroundColor = 'var(--color-primary)'; e.target.style.color = 'white'; }}
                          onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = 'var(--color-primary)'; }}
                        >
                          Ver Detalle
                        </button>
                        
                        {/* HU-08 & HU-10: Asignación Manual / Transferencia */}
                        <button
                          onClick={() => abrirModalAsignacion(inc)}
                          style={{
                            padding: '0.5rem 0.75rem',
                            backgroundColor: inc.id_tecnico_asignado ? 'rgba(0, 163, 224, 0.1)' : 'var(--color-secondary)',
                            color: inc.id_tecnico_asignado ? 'var(--color-secondary)' : 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => {
                            if (inc.id_tecnico_asignado) {
                              e.target.style.backgroundColor = 'var(--color-secondary)';
                              e.target.style.color = 'white';
                            } else {
                              e.target.style.filter = 'brightness(0.9)';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (inc.id_tecnico_asignado) {
                              e.target.style.backgroundColor = 'rgba(0, 163, 224, 0.1)';
                              e.target.style.color = 'var(--color-secondary)';
                            } else {
                              e.target.style.filter = 'none';
                            }
                          }}
                        >
                          {inc.id_tecnico_asignado ? 'Transferir' : 'Asignar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal de Asignación / Transferencia (HU-08 & HU-10) */}
      {modalAsignacion.visible && (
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
          zIndex: 1000,
          animation: 'fadeIn 0.2s ease'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '500px',
            padding: '2rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            borderRadius: '24px',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ color: 'var(--color-primary)', fontSize: '1.25rem', fontWeight: '800' }}>
                  {modalAsignacion.incidencia.id_tecnico_asignado ? 'Transferir Ticket' : 'Asignar Técnico'}
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Incidencia #{modalAsignacion.incidencia.id_incidencia} - {modalAsignacion.incidencia.urgencia}</span>
              </div>
              <button onClick={cerrarModalAsignacion} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)' }}><X size={20} /></button>
            </div>

            <div style={{ padding: '1rem', backgroundColor: 'rgba(0,0,0,0.02)', borderRadius: '12px', border: '1px dashed rgba(0,0,0,0.05)' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-dark)', fontWeight: '600' }}>Descripción de falla:</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginTop: '0.25rem' }}>{modalAsignacion.incidencia.descripcion}</p>
            </div>

            {/* Listado de Técnicos con Carga Activa */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '250px', overflowY: 'auto', paddingRight: '0.25rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-light)' }}>Técnicos Disponibles</label>
              {tecnicos.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', fontStyle: 'italic' }}>Cargando técnicos disponibles...</p>
              ) : tecnicosFiltrados.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', fontStyle: 'italic' }}>
                  No hay técnicos con la especialidad "{modalAsignacion.incidencia.categoria}" registrados.
                </p>
              ) : (
                tecnicosFiltrados.map((tec) => (
                  <div 
                    key={tec.id_usuario} 
                    onClick={() => ejecutarAsignacion(tec.id_usuario)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.75rem 1rem',
                      borderRadius: '12px',
                      backgroundColor: 'white',
                      border: '1px solid rgba(0,0,0,0.06)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    className="tech-item"
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0, 163, 224, 0.05)'; e.currentTarget.style.borderColor = 'var(--color-secondary)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'white'; e.currentTarget.style.borderColor = 'rgba(0,0,0,0.06)'; }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'rgba(0, 59, 115, 0.05)', color: 'var(--color-primary)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '0.8rem', fontWeight: '800' }}>
                        {tec.nombre_completo.charAt(0)}
                      </div>
                      <div>
                        <p style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-dark)' }}>{tec.nombre_completo}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                          {tec.email} {tec.especialidad && `• ${tec.especialidad}`}
                        </p>
                      </div>
                    </div>
                    {/* Carga Activa Mocked (Será reemplazada por carga real si el endpoint de usuarios la provee, por ahora usaremos datos de conteo o similar) */}
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ 
                        fontSize: '0.75rem', 
                        fontWeight: '700', 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '20px',
                        backgroundColor: 'rgba(0,0,0,0.05)',
                        color: 'var(--text-dark)'
                      }}>
                        Activas
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button 
                onClick={cerrarModalAsignacion}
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
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
