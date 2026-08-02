import React from 'react';
import { ArrowUpCircle, ArrowDownCircle, Wallet } from 'lucide-react';

export default function DashboardCards({ resumo }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
      {/* Saldo Atual */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', padding: '0.75rem', borderRadius: '12px' }}>
          <Wallet size={32} color="#38bdf8" />
        </div>
        <div>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8', fontWeight: 500 }}>Saldo Disponível</p>
          <h3 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#38bdf8', marginTop: '0.25rem' }}>
            {formatCurrency(resumo.saldoAtual)}
          </h3>
        </div>
      </div>

      {/* Total Recebido */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ backgroundColor: 'rgba(52, 211, 153, 0.1)', padding: '0.75rem', borderRadius: '12px' }}>
          <ArrowUpCircle size={32} color="#34d399" />
        </div>
        <div>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8', fontWeight: 500 }}>Total Recebido</p>
          <h3 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#34d399', marginTop: '0.25rem' }}>
            {formatCurrency(resumo.totalRecebido)}
          </h3>
        </div>
      </div>

      {/* Total Gasto */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ backgroundColor: 'rgba(248, 113, 113, 0.1)', padding: '0.75rem', borderRadius: '12px' }}>
          <ArrowDownCircle size={32} color="#f87171" />
        </div>
        <div>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8', fontWeight: 500 }}>Total Gasto</p>
          <h3 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#f87171', marginTop: '0.25rem' }}>
            {formatCurrency(resumo.totalGasto)}
          </h3>
        </div>
      </div>
    </div>
  );
}
