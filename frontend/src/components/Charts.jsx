import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

const COLORS = ['#38bdf8', '#f87171', '#34d399', '#fbbf24', '#a78bfa', '#ec4899', '#64748b'];

export default function Charts({ resumo, previsao }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);
  };

  const hasPieData = resumo.categorias && resumo.categorias.length > 0;
  const hasLineData = previsao.projecoes && previsao.projecoes.length > 0;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
      
      {/* Gráfico de Rosca de Categorias */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '360px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '1rem', color: '#f8fafc' }}>
          Despesas por Categoria
        </h3>
        
        {hasPieData ? (
          <div style={{ width: '100%', height: '100%', minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="95%">
              <PieChart>
                <Pie
                  data={resumo.categorias}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {resumo.categorias.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '8px' }}
                />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: '#64748b', fontStyle: 'italic', fontSize: '0.875rem' }}>Sem despesas este mês.</p>
          </div>
        )}
      </div>

      {/* Gráfico de Linha de Previsão de Saldo */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '360px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#f8fafc' }}>
              Previsão de Saldo Futuro
            </h3>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.1rem' }}>
              Ritmo: {formatCurrency(previsao.ritmoDiario)}/dia | Dias restantes: {previsao.diasRestantes}
            </p>
          </div>
          {previsao.despesasFixasFuturas > 0 && (
            <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(248, 113, 113, 0.1)', color: '#f87171', padding: '0.25rem 0.5rem', borderRadius: '6px', fontWeight: 600 }}>
              Fixas a Vencer: {formatCurrency(previsao.despesasFixasFuturas)}
            </span>
          )}
        </div>

        {hasLineData ? (
          <div style={{ width: '100%', height: '100%', minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="95%">
              <LineChart data={previsao.projecoes} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="diaFormatado" stroke="#64748b" style={{ fontSize: '0.75rem' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '0.75rem' }} />
                <Tooltip 
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '8px' }}
                />
                <Legend iconType="plainline" />
                <Line 
                  type="monotone" 
                  dataKey="otimista" 
                  name="Otimista" 
                  stroke="#34d399" 
                  strokeDasharray="5 5" 
                  dot={false} 
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="esperado" 
                  name="Esperado" 
                  stroke="#38bdf8" 
                  dot={false} 
                  strokeWidth={3}
                />
                <Line 
                  type="monotone" 
                  dataKey="alerta" 
                  name="Alerta" 
                  stroke="#f87171" 
                  strokeDasharray="3 3" 
                  dot={false} 
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: '#64748b', fontStyle: 'italic', fontSize: '0.875rem' }}>Carregando dados da projeção...</p>
          </div>
        )}
      </div>

    </div>
  );
}
