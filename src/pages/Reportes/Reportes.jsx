import React, { useState, useEffect } from 'react';
import api from '../../api/axiosConfig';
import { 
  BarChart3, Download, Sparkles, AlertCircle, Clock, 
  CheckSquare, ShieldAlert, Cpu, ArrowRight, UserCheck 
} from 'lucide-react';
import Badge from '../../components/common/Badge';


const Reportes = () => {
  const [incidencias, setIncidencias] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [kpis, setKpis] = useState({ estados: [], horasHombreTotal: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para el motor de predicción IA
  const [predictTipo, setPredictTipo] = useState('');
  const [predictUrgencia, setPredictUrgencia] = useState('');
  const [predictResult, setPredictResult] = useState(null);
  const [predictLoading, setPredictLoading] = useState(false);
  const [predictError, setPredictError] = useState(null);

  const fetchReportesData = async () => {
    setLoading(true);
    try {
      const [resInc, resTipos, resKPIs] = await Promise.all([
        api.get('/supervisor/all-incidencias'),
        api.get('/tipos'),
        api.get('/supervisor/reportes-kpi')
      ]);

      setIncidencias(resInc.data);
      setTipos(resTipos.data);
      setKpis(resKPIs.data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Error al obtener la información analítica.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportesData();
  }, []);

  // HU-15: Exportación de Reportes a CSV
  const handleExportCSV = () => {
    if (incidencias.length === 0) return;
    
    // Encabezados
    const headers = ['ID Incidencia', 'Descripcion', 'Pabellon', 'Salon', 'Urgencia', 'Estado', 'Tecnico Asignado', 'Horas Hombre', 'Fecha Creacion'];
    
    // Filas formateadas
    const rows = incidencias.map(inc => [
      inc.id_incidencia,
      `"${inc.descripcion.replace(/"/g, '""')}"`,
      `"${(inc.nombre_pabellon || '').replace(/"/g, '""')}"`,
      `"${(inc.nombre_salon || '').replace(/"/g, '""')}"`,
      inc.urgencia,
      inc.nombre_estado,
      `"${(inc.tecnico_asignado || 'No Asignado').replace(/"/g, '""')}"`,
      inc.horas_hombre || 0,
      new Date(inc.fecha_creacion).toLocaleDateString()
    ]);
    
    // Contenido CSV con BOM para soporte de acentos en Excel
    const csvString = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Reporte_Eficiencia_Tecfix_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // HU-15: Consulta al Motor Predictivo de IA
  const handleCalcularPrediccion = async (e) => {
    e.preventDefault();
    if (!predictTipo || !predictUrgencia) {
      alert('Por favor seleccione la categoría y urgencia.');
      return;
    }

    setPredictLoading(true);
    setPredictError(null);
    setPredictResult(null);

    try {
      const res = await api.post('/supervisor/predict-carga', {
        id_tipo: predictTipo,
        urgencia: predictUrgencia
      });
      setPredictResult(res.data);
    } catch (err) {
      console.error(err);
      setPredictError(err.response?.data?.msg || 'Error en el motor predictivo.');
    } finally {
      setPredictLoading(false);
    }
  };

  // Cálculos dinámicos adicionales
  const estadisticas = React.useMemo(() => {
    if (incidencias.length === 0) return { promedio: 0, cerradasCount: 0 };
    const resueltasOCerradas = incidencias.filter(i => String(i.id_estado) === '3' || String(i.id_estado) === '4');
    const totalHoras = incidencias.reduce((sum, i) => sum + parseFloat(i.horas_hombre || 0), 0);
    const promedio = resueltasOCerradas.length > 0 
      ? Math.round((totalHoras / resueltasOCerradas.length) * 10) / 10 
      : 0;

    return {
      promedio,
      cerradasCount: incidencias.filter(i => String(i.id_estado) === '4').length
    };
  }, [incidencias]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', gap: '1rem' }}>
        <div style={{ border: '4px solid rgba(0, 59, 115, 0.1)', borderLeftColor: 'var(--color-primary)', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ fontWeight: '600', color: 'var(--text-light)' }}>Cargando analítica y reportes...</p>
      </div>
    );
  }

  if (error) return <div className="glass-panel" style={{ padding: '2rem', color: 'var(--status-rejected)' }}>{error}</div>;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '4rem' }}>
      
      {/* Botones de Cabecera */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ color: 'var(--color-primary)', fontSize: '1.5rem', fontWeight: '800' }}>Reportes de Eficiencia</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginTop: '0.15rem' }}>Análisis de horas-hombre y estimaciones basadas en IA</p>
        </div>
        
        <button 
          onClick={handleExportCSV}
          disabled={incidencias.length === 0}
          style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.5rem', 
            borderRadius: '12px', 
            border: 'none', 
            backgroundColor: 'var(--color-primary)', 
            color: 'white', 
            fontWeight: '700',
            fontSize: '0.9rem',
            cursor: incidencias.length === 0 ? 'not-allowed' : 'pointer',
            opacity: incidencias.length === 0 ? 0.6 : 1,
            boxShadow: '0 4px 15px rgba(0, 59, 115, 0.2)'
          }}
        >
          <Download size={18} />
          Exportar Reporte (CSV)
        </button>
      </div>

      {/* Grid de KPIs de Eficiencia */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'rgba(0, 59, 115, 0.05)', color: 'var(--color-primary)', borderRadius: '12px' }}>
            <Clock size={24} />
          </div>
          <div>
            <h4 style={{ color: 'var(--text-light)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Total Horas-Hombre</h4>
            <p style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--color-primary)', marginTop: '0.2rem' }}>
              {kpis.horasHombreTotal || 0} hrs
            </p>
          </div>
        </div>
        
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'rgba(0, 163, 224, 0.08)', color: 'var(--color-secondary)', borderRadius: '12px' }}>
            <Cpu size={24} />
          </div>
          <div>
            <h4 style={{ color: 'var(--text-light)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Promedio de Resolución</h4>
            <p style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--color-secondary)', marginTop: '0.2rem' }}>
              {estadisticas.promedio} hrs
            </p>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--status-resolved)', borderRadius: '12px' }}>
            <CheckSquare size={24} />
          </div>
          <div>
            <h4 style={{ color: 'var(--text-light)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>Tickets Cerrados</h4>
            <p style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--status-resolved)', marginTop: '0.2rem' }}>
              {estadisticas.cerradasCount}
            </p>
          </div>
        </div>
      </section>

      {/* Sección IA y Analítica Predictiva (HU-15) */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        
        {/* Formulario de Predicción IA */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={20} color="var(--color-secondary)" />
            <h3 style={{ color: 'var(--color-primary)', fontSize: '1.1rem', fontWeight: '800' }}>Estimador de Carga con IA</h3>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
            Nuestra IA predice las horas-hombre ideales basándose en métricas históricas de solución y recomienda al técnico óptimo según su carga actual de trabajo.
          </p>

          <form onSubmit={handleCalcularPrediccion} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-light)', marginBottom: '0.4rem', textTransform: 'uppercase' }}>Categoría de Falla</label>
              <select 
                value={predictTipo} 
                onChange={(e) => setPredictTipo(e.target.value)}
                required
                style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none', backgroundColor: 'white', fontSize: '0.9rem' }}
              >
                <option value="">-- Seleccionar Categoría --</option>
                {tipos.map(tipo => (
                  <option key={tipo.id_tipo} value={tipo.id_tipo}>{tipo.nombre_tipo}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-light)', marginBottom: '0.4rem', textTransform: 'uppercase' }}>Urgencia del Reporte</label>
              <select 
                value={predictUrgencia} 
                onChange={(e) => setPredictUrgencia(e.target.value)}
                required
                style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none', backgroundColor: 'white', fontSize: '0.9rem' }}
              >
                <option value="">-- Seleccionar Urgencia --</option>
                <option value="Baja">Baja</option>
                <option value="Media">Media</option>
                <option value="Alta">Alta</option>
                <option value="Crítica">Crítica</option>
              </select>
            </div>

            <button 
              type="submit" 
              disabled={predictLoading}
              style={{ 
                padding: '0.8rem', 
                borderRadius: '10px', 
                backgroundColor: 'rgba(0,163,224,0.1)', 
                color: 'var(--color-secondary)',
                fontWeight: '700',
                border: 'none',
                cursor: predictLoading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                marginTop: '0.5rem'
              }}
            >
              <Cpu size={18} />
              {predictLoading ? 'Consultando IA...' : 'Calcular Estimación'}
            </button>
          </form>
        </div>

        {/* Resultados de la Predicción IA */}
        <div className="glass-panel" style={{ 
          padding: '2rem', 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: predictResult || predictLoading || predictError ? 'flex-start' : 'center', 
          minHeight: '280px',
          background: predictResult ? 'linear-gradient(135deg, rgba(0, 163, 224, 0.05) 0%, rgba(255,255,255,0) 100%)' : 'var(--bg-card)'
        }}>
          {predictLoading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', alignSelf: 'center' }}>
              <div style={{ border: '3px solid rgba(0, 163, 224, 0.1)', borderLeftColor: 'var(--color-secondary)', borderRadius: '50%', width: '32px', height: '32px', animation: 'spin 1s linear infinite' }}></div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', fontWeight: '600' }}>Analizando patrones históricos...</p>
            </div>
          )}

          {predictError && (
            <div style={{ color: 'var(--status-rejected)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <AlertCircle />
              <p style={{ fontSize: '0.85rem', fontWeight: '600' }}>{predictError}</p>
            </div>
          )}

          {!predictLoading && !predictError && !predictResult && (
            <div style={{ textAlign: 'center', color: 'var(--text-light)' }}>
              <Sparkles size={32} color="var(--color-secondary)" style={{ margin: '0 auto 0.75rem', opacity: 0.5 }} />
              <p style={{ fontSize: '0.9rem', fontWeight: '600' }}>Complete el formulario para ver la estimación de la IA.</p>
            </div>
          )}

          {predictResult && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h4 style={{ color: 'var(--color-primary)', fontWeight: '800', fontSize: '1rem', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.5rem' }}>
                Resultado del Análisis IA
              </h4>
              
              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: '700', textTransform: 'uppercase' }}>Tiempo Estimado</span>
                  <p style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--color-primary)' }}>
                    {predictResult.horasEstimadas} <span style={{ fontSize: '1rem' }}>hrs</span>
                  </p>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: '700', textTransform: 'uppercase' }}>Complejidad</span>
                  <div style={{ marginTop: '0.35rem' }}>
                    <span style={{ 
                      padding: '0.3rem 0.75rem', 
                      borderRadius: '20px', 
                      fontSize: '0.75rem', 
                      fontWeight: '700',
                      backgroundColor: predictResult.complejidad === 'Alta' ? 'rgba(239, 68, 68, 0.1)' : predictResult.complejidad === 'Media' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                      color: predictResult.complejidad === 'Alta' ? 'var(--status-rejected)' : predictResult.complejidad === 'Media' ? 'var(--status-pending)' : 'var(--status-resolved)'
                    }}>
                      {predictResult.complejidad}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: '700', textTransform: 'uppercase', display: 'block', marginBottom: '0.4rem' }}>Técnico Recomendado (Menor Carga)</span>
                {predictResult.tecnicoRecomendado ? (
                  <div style={{ padding: '0.75rem 1rem', backgroundColor: 'white', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <UserCheck size={16} color="var(--status-resolved)" />
                      <div>
                        <p style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-dark)' }}>{predictResult.tecnicoRecomendado.nombre_completo}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{predictResult.tecnicoRecomendado.email}</p>
                      </div>
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', padding: '0.2rem 0.5rem', borderRadius: '20px', backgroundColor: 'rgba(0,163,224,0.08)', color: 'var(--color-secondary)' }}>
                      Carga: {predictResult.tecnicoRecomendado.carga_activa} tkt
                    </span>
                  </div>
                ) : (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', fontStyle: 'italic' }}>No hay técnicos disponibles para recomendación.</p>
                )}
              </div>

              <span style={{ fontSize: '0.7rem', color: 'var(--text-light)', fontStyle: 'italic' }}>
                {predictResult.esHistorico 
                  ? `* Basado en un promedio histórico de ${predictResult.muestraHistorica} tickets cerrados del mismo tipo.`
                  : '* Basado en estimaciones estándar heurísticas (sin muestras históricas suficientes).'
                }
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Tabla Tabular de Horas-Hombre */}
      <section className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h3 style={{ color: 'var(--color-primary)', fontSize: '1.1rem', fontWeight: '800' }}>Tabulación de Tickets y Eficiencia</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Registro histórico de horas invertidas en incidencias</span>
        </div>

        {incidencias.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light)' }}>
            No se registran tickets resueltos o cerrados.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid rgba(0,0,0,0.05)', color: 'var(--text-light)', fontSize: '0.85rem', fontWeight: '700' }}>
                  <th style={{ padding: '1rem 0.5rem' }}>ID</th>
                  <th style={{ padding: '1rem' }}>Incidencia</th>
                  <th style={{ padding: '1rem' }}>Categoría</th>
                  <th style={{ padding: '1rem' }}>Técnico</th>
                  <th style={{ padding: '1rem' }}>Horas-Hombre</th>
                  <th style={{ padding: '1rem' }}>Fecha</th>
                  <th style={{ padding: '1rem' }}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {incidencias.map((inc) => (
                  <tr key={inc.id_incidencia} style={{ borderBottom: '1px solid rgba(0,0,0,0.03)', fontSize: '0.85rem' }}>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: '800', color: 'var(--color-primary)' }}>#{inc.id_incidencia}</td>
                    <td style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-dark)' }}>{inc.descripcion}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-light)' }}>{inc.nombre_tipo}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-dark)', fontWeight: '500' }}>{inc.tecnico_asignado || 'N/A'}</td>
                    <td style={{ padding: '1rem', color: 'var(--color-primary)', fontWeight: '800' }}>{inc.horas_hombre || 0} hrs</td>
                    <td style={{ padding: '1rem', color: 'var(--text-light)' }}>{new Date(inc.fecha_creacion).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem' }}><Badge type={inc.nombre_estado}>{inc.nombre_estado}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Reportes;
