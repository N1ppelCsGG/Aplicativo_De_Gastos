import React from 'react';
import { Trash2 } from 'lucide-react';

export default function TransactionList({ transacoes, onDelete }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const formatDate = (dateStr) => {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  if (!transacoes || transacoes.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
        <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>Nenhuma transação encontrada para este mês.</p>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: '1rem', overflowX: 'auto' }}>
      <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '1rem', color: '#f8fafc' }}>
        Histórico de Transações do Mês
      </h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '500px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <th style={{ padding: '0.75rem 0.5rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500 }}>Data</th>
            <th style={{ padding: '0.75rem 0.5rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500 }}>Descrição</th>
            <th style={{ padding: '0.75rem 0.5rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500 }}>Membro</th>
            <th style={{ padding: '0.75rem 0.5rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500 }}>Categoria</th>
            <th style={{ padding: '0.75rem 0.5rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500, textAlign: 'right' }}>Valor</th>
            <th style={{ padding: '0.75rem 0.5rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500, textAlign: 'center' }}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {transacoes.map((t) => {
            const isReceita = t.tipo === 'Receita';
            return (
              <tr key={t.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', transition: 'background 0.2s' }}>
                <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.875rem' }}>{formatDate(t.data_registro)}</td>
                <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>{t.descricao || '-'}</td>
                <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.875rem' }}>
                  {t.membro_nome ? `${t.membro_nome} (${t.membro_papel})` : 'Desconhecido'}
                </td>
                <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.875rem' }}>
                  <span style={{
                    backgroundColor: '#1e293b',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: '#cbd5e1'
                  }}>
                    {t.categoria}
                  </span>
                </td>
                <td style={{
                  padding: '0.75rem 0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: isReceita ? '#34d399' : '#f87171',
                  textAlign: 'right'
                }}>
                  {isReceita ? '+' : '-'} {formatCurrency(t.valor)}
                </td>
                <td style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>
                  <button
                    onClick={() => {
                      if (window.confirm('Tem certeza que deseja excluir esta transação?')) {
                        onDelete(t.id);
                      }
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#64748b',
                      cursor: 'pointer',
                      padding: '0.25rem'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#f87171'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
