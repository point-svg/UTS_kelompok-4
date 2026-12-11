import React from 'react';

/**
 * Responsive DataTable:
 * - Desktop (>=769px): clean HTML table
 * - Mobile (<769px): readable stacked card list (no forced horizontal table)
 */
const DataTable = ({ columns = [], data = [], keyField = '_id', renderMobileCard }) => {
  return (
    <>
      <div className="table-desktop-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} style={col.thStyle}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row[keyField]}>
                {columns.map((col) => (
                  <td key={col.key} style={col.tdStyle}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-mobile-cards">
        {data.map((row) =>
          renderMobileCard ? (
            <div key={row[keyField]} className="mobile-data-card">
              {renderMobileCard(row)}
            </div>
          ) : (
            <div key={row[keyField]} className="mobile-data-card">
              {columns.map((col) => (
                <div key={col.key} className="mobile-data-row">
                  <span className="mobile-data-label">{col.label}</span>
                  <div>{col.render ? col.render(row) : row[col.key]}</div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </>
  );
};

export default DataTable;
