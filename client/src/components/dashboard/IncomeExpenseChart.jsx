import React from 'react';
import { formatCurrencyIDR } from '../../utils/formatters';

const IncomeExpenseChart = ({ data = [] }) => {
  const maxVal = Math.max(
    1,
    ...data.flatMap((item) => [Number(item.income) || 0, Number(item.expense) || 0])
  );

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Grafik Pemasukan &amp; Pengeluaran (6 Bulan)</h2>
          <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: 2 }}>
            Dihitung langsung dari transaksi pembayaran lunas dan catatan pengeluaran
          </p>
        </div>
      </div>

      <div className="chart-bars" role="img" aria-label="Grafik batang pemasukan dan pengeluaran 6 bulan terakhir">
        {data.map((item) => {
          const incomePct = Math.round(((item.income || 0) / maxVal) * 100);
          const expensePct = Math.round(((item.expense || 0) / maxVal) * 100);

          return (
            <div key={item.monthKey} className="chart-col">
              <div className="chart-pair">
                <div
                  className="chart-bar chart-bar-income"
                  style={{ height: `${Math.max(4, incomePct)}%` }}
                  title={`Pemasukan ${item.label}: ${formatCurrencyIDR(item.income)}`}
                />
                <div
                  className="chart-bar chart-bar-expense"
                  style={{ height: `${Math.max(4, expensePct)}%` }}
                  title={`Pengeluaran ${item.label}: ${formatCurrencyIDR(item.expense)}`}
                />
              </div>
              <span className="chart-label">{item.label}</span>
            </div>
          );
        })}
      </div>

      <div className="chart-legend">
        <span>
          <span className="legend-dot" style={{ backgroundColor: 'var(--color-primary)' }} />
          Pemasukan (Lunas)
        </span>
        <span>
          <span className="legend-dot" style={{ backgroundColor: '#f59e0b' }} />
          Pengeluaran Operasional
        </span>
      </div>
    </section>
  );
};

export default IncomeExpenseChart;
