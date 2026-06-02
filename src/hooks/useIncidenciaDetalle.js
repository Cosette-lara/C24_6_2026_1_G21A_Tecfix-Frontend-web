import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';

export const useIncidenciaDetalle = (id) => {
  const [incidencia, setIncidencia] = useState(null);
  const [tecnicos, setTecnicos] = useState([]);
  const [estados, setEstados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDetalle = async () => {
    setLoading(true);
    try {
      // Necesitamos la incidencia específica, la lista de técnicos y los estados disponibles
      const [resInc, resTec, resEst] = await Promise.all([
        api.get(`/incidencias/${id}`),
        api.get('/usuarios?rol=Tecnico'), // Suponiendo este endpoint para obtener técnicos
        api.get('/estados')
      ]);

      setIncidencia(resInc.data);
      setTecnicos(resTec.data);
      setEstados(resEst.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching detail data', err);
      setError('Error al cargar la incidencia. Puede que no exista o haya un problema de conexión.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDetalle();
    }
  }, [id]);

  const updateAsignacion = async (idTecnico) => {
    try {
      await api.put(`/incidencias/${id}/asignar`, { id_tecnico_asignado: idTecnico });
      await fetchDetalle(); // Recargar datos para ver los cambios
      return { success: true };
    } catch (err) {
      console.error('Error asignando técnico', err);
      return { success: false, message: 'Error al asignar el técnico.' };
    }
  };

  const updateEstado = async (idEstado) => {
    try {
      await api.put(`/incidencias/${id}/estado`, { id_estado: idEstado });
      await fetchDetalle();
      return { success: true };
    } catch (err) {
      console.error('Error actualizando estado', err);
      return { success: false, message: 'Error al cambiar el estado.' };
    }
  };

  const validarCierre = async (aprobado, comentario) => {
    try {
      await api.put(`/supervisor/validar/${id}`, { aprobado, comentario });
      await fetchDetalle();
      return { success: true };
    } catch (err) {
      console.error('Error al validar cierre', err);
      return { success: false, message: err.response?.data?.msg || 'Error al validar el cierre.' };
    }
  };

  return { 
    incidencia, 
    tecnicos, 
    estados, 
    loading, 
    error, 
    updateAsignacion, 
    updateEstado,
    validarCierre,
    refetch: fetchDetalle 
  };
};
