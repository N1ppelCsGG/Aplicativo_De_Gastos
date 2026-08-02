import React, { useState, useEffect } from 'react';
import { Plus, Users, Calendar, ArrowLeft, ArrowRight } from 'lucide-react';
import api from './services/api';
import DashboardCards from './components/DashboardCards';
import Charts from './components/Charts';
import TransactionList from './components/TransactionList';
import QuickInsertModal from './components/QuickInsertModal';
import MemberModal from './components/MemberModal';

export default function App() {
  const [membros, setMembros] = useState([]);
  const [transacoes, setTransacoes] = useState([]);
  const [resumo, setResumo] = useState({ totalRecebido: 0, totalGasto: 0, saldoAtual: 0, categorias: [] });
  const [previsao, setPrevisao] = useState({ ritmoDiario: 0, diasRestantes: 0, despesasFixasFuturas: 0, projecoes: [] });
  
  // Date states
  const now = new Date();
  const [mes, setMes] = useState(now.getMonth() + 1);
  const [ano, setAno] = useState(now.getFullYear());

  // Modal open states
  const [isQuickInsertOpen, setIsQuickInsertOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);

  const fetchMembros = async () => {
    try {
      const response = await api.get('/membros');
      setMembros(response.data);
      // Auto open member modal if empty
      if (response.data.length === 0) {
        setIsMemberModalOpen(true);
      }
    } catch (err) {
      console.error('Erro ao buscar membros:', err);
    }
  };

  const fetchDadosFinanceiros = async () => {
    try {
      // Get transactions for selected month/year
      const txRes = await api.get(`/transacoes?mes=${mes}&ano=${ano}`);
      setTransacoes(txRes.data);

      // Get dashboard summary
      const sumRes = await api.get(`/dashboard/resumo?mes=${mes}&ano=${ano}`);
      setResumo(sumRes.data);

      // Get projections
      const prevRes = await api.get('/dashboard/previsao');
      setPrevisao(prevRes.data);
    } catch (err) {
      console.error('Erro ao buscar dados financeiros:', err);
    }
  };

  useEffect(() => {
    fetchMembros();
  }, []);

  useEffect(() => {
    fetchDadosFinanceiros();
  }, [mes, ano]);

  const handleAddMembro = async (membroData) => {
    try {
      await api.post('/membros', membroData);
      fetchMembros();
    } catch (err) {
      console.error('Erro ao adicionar membro:', err);
      alert('Erro ao cadastrar membro.');
    }
  };

  const handleAddTransacao = async (txData) => {
    try {
      await api.post('/transacoes', txData);
      fetchDadosFinanceiros();
    } catch (err) {
      console.error('Erro ao adicionar transação:', err);
      alert('Erro ao registrar transação.');
    }
  };

  const handleDeleteTransacao = async (id) => {
    try {
      await api.delete(`/transacoes/${id}`);
      fetchDadosFinanceiros();
    } catch (err) {
      console.error('Erro ao deletar transação:', err);
      alert('Erro ao remover transação.');
    }
  };

  const handleDeleteMembro = async (id) => {
    try {
      await api.delete(`/membros/${id}`);
      fetchMembros();
      fetchDadosFinanceiros();
    } catch (err) {
      console.error('Erro ao deletar membro:', err);
      alert('Erro ao remover membro.');
    }
  };

  const changeMonth = (diff) => {
    let newMes = mes + diff;
    let newAno = ano;
    if (newMes > 12) {
      newMes = 1;
      newAno += 1;
    } else if (newMes < 1) {
      newMes = 12;
      newAno -= 1;
    }
    setMes(newMes);
    setAno(newAno);
  };

  const mesesNome = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem 1rem' }}>
      
      {/* Header */}
      <header style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        marginBottom: '2rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        paddingBottom: '1.5rem'
      }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#f8fafc', letterSpacing: '-0.025em' }}>
            Smart Budget <span style={{ color: '#38bdf8' }}>Familiar</span>
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.25rem' }}>
            Controle de gastos inteligente e previsões de saldo para o casal
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {/* Controle do Mês */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#0f172a',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px',
            padding: '0.25rem 0.5rem'
          }}>
            <button
              onClick={() => changeMonth(-1)}
              style={{ background: 'none', border: 'none', color: '#38bdf8', padding: '0.5rem', cursor: 'pointer' }}
            >
              <ArrowLeft size={18} />
            </button>
            <span style={{ minWidth: '130px', textAlign: 'center', fontWeight: 600, fontSize: '0.925rem' }}>
              {mesesNome[mes - 1]} / {ano}
            </span>
            <button
              onClick={() => changeMonth(1)}
              style={{ background: 'none', border: 'none', color: '#38bdf8', padding: '0.5rem', cursor: 'pointer' }}
            >
              <ArrowRight size={18} />
            </button>
          </div>

          {/* Gerenciar Membros Button */}
          <button
            onClick={() => setIsMemberModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: '#1e293b',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: '#f8fafc',
              padding: '0.625rem 1rem',
              borderRadius: '12px',
              fontWeight: 500,
              fontSize: '0.875rem',
              cursor: 'pointer'
            }}
          >
            <Users size={16} />
            Membros
          </button>

          {/* Lançamento Rápido Button */}
          <button
            onClick={() => {
              if (membros.length === 0) {
                alert('Cadastre um membro da família antes de fazer lançamentos!');
                setIsMemberModalOpen(true);
              } else {
                setIsQuickInsertOpen(true);
              }
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: '#38bdf8',
              border: 'none',
              color: '#0f172a',
              padding: '0.625rem 1.25rem',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.875rem',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(56, 189, 248, 0.3)'
            }}
          >
            <Plus size={18} />
            Lançamento Rápido
          </button>
        </div>
      </header>

      {/* Se nenhum membro estiver cadastrado */}
      {membros.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#f8fafc', marginBottom: '0.5rem' }}>
            Bem-vindo ao Smart Budget!
          </h3>
          <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>
            Para começar a controlar suas finanças, cadastre os membros da família (ex: Marido e Esposa).
          </p>
          <button
            onClick={() => setIsMemberModalOpen(true)}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#38bdf8',
              color: '#0f172a',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Cadastrar Primeiro Membro
          </button>
        </div>
      )}

      {/* Main Content */}
      {membros.length > 0 && (
        <>
          {/* Dashboard Summary Cards */}
          <DashboardCards resumo={resumo} />

          {/* Charts (Distribution & Forecast) */}
          <Charts resumo={resumo} previsao={previsao} />

          {/* Transaction List */}
          <TransactionList transacoes={transacoes} onDelete={handleDeleteTransacao} />
        </>
      )}

      {/* Modals */}
      <QuickInsertModal
        isOpen={isQuickInsertOpen}
        onClose={() => setIsQuickInsertOpen(false)}
        membros={membros}
        onSave={handleAddTransacao}
      />

      <MemberModal
        isOpen={isMemberModalOpen}
        onClose={() => setIsMemberModalOpen(false)}
        onSave={handleAddMembro}
        onDelete={handleDeleteMembro}
        membros={membros}
      />

    </div>
  );
}
