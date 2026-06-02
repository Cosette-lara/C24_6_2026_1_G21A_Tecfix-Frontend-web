import React from 'react';
import { useNavigate } from 'react-router-dom';

const Table = ({ data, columns }) => {
  const navigate = useNavigate();

  if (!data || data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light)' }}>
        No se encontraron registros.
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
            {columns.map((col, index) => (
              <th key={index} style={{ padding: '1rem', color: 'var(--text-light)', fontWeight: '600', fontSize: '0.875rem' }}>
                {col.header}
              </th>
            ))}
            <th style={{ padding: '1rem', color: 'var(--text-light)', fontWeight: '600', fontSize: '0.875rem' }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr key={rowIndex} style={{ borderBottom: '1px solid #F1F5F9', transition: 'background-color 0.2s' }} className="hover:bg-gray-50">
              {columns.map((col, colIndex) => (
                <td key={colIndex} style={{ padding: '1rem', color: 'var(--text-dark)', fontSize: '0.875rem' }}>
                  {col.render ? col.render(row) : row[col.accessor]}
                </td>
              ))}
              <td style={{ padding: '1rem' }}>
                <button
                  onClick={() => navigate(`/detalle/${row.id_incidencia}`)}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: 'white',
                    color: 'var(--color-primary)',
                    border: '1px solid var(--color-primary)',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => { e.target.style.backgroundColor = 'var(--color-primary)'; e.target.style.color = 'white'; }}
                  onMouseOut={(e) => { e.target.style.backgroundColor = 'white'; e.target.style.color = 'var(--color-primary)'; }}
                >
                  Ver Detalle
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
