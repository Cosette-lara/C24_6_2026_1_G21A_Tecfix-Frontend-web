import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';

export const useIncidencias = () => {
  const [incidencias, setIncidencias] = useState([]);
  const [pabellones, setPabellones] = useState([]);
  const [estados, setEstados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDatos = async () => {
    setLoading(true);
    try {
      // Realizar las llamadas a la API
      // Asumimos que los endpoints son /incidencias, /pabellones, /estados
      const [resIncidencias, resPabellones, resEstados] = await Promise.all([
        api.get('/supervisor/all-incidencias'),
        api.get('/ubicacion/pabellones'),
        api.get('/estados')
      ]);

      setIncidencias(resIncidencias.data);
      setPabellones(resPabellones.data);
      setEstados(resEstados.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching data', err);
      setError('Error al cargar la información. Verifique su conexión al servidor.');
      // Fallback a arreglos vacíos para que la UI no rompa
      setIncidencias([]);
      setPabellones([]);
      setEstados([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatos();
  }, []);

  return { incidencias, pabellones, estados, loading, error, refetch: fetchDatos };
};
