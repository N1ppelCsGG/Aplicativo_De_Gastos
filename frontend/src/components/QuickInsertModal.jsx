import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function QuickInsertModal({ isOpen, onClose, membros, onSave }) {
  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState('Despesa'); // Default to Despesa
  const [categoria, setCategoria] = useState('Alimentação');
  const [membroId, setMembroId] = useState('');
  const [dataRegistro, setDataRegistro] = useState(new Date().toISOString().split('T')[0]);
  const [descricao, setDescricao] = useState('');

  // Garante que o membroId selecionado exista na lista atual de membros
  React.useEffect(() => {
    if (membros && membros.length > 0) {
      const exists = membros.some(m => m.id === parseInt(membroId));
      if (!exists) {
        setMembroId(membros[0].id);
      }
    }
  }, [membros, membroId]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!valor || !membroId || !categoria || !dataRegistro) {
      alert('Preencha os campos obrigatórios!');
      return;
    }
    onSave({
      membro_id: parseInt(membroId),
      valor: parseFloat(valor),
      tipo,
      categoria,
      data_registro: dataRegistro,
      descricao
    });
    // Reset form
    setValor('');
    setDescricao('');
    onClose();
  };

  const categories = tipo === 'Receita' 
    ? ['Salário', 'Investimentos', 'Outros']
    : ['Alimentação', 'Lazer', 'Saúde', 'Transporte', 'Moradia', 'Fixa', 'Outros'];

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(4px)'
    }}>
      <div className="card" style={{
        width: '100%',
        maxWidth: '450px',
        margin: '1rem',
        position: 'relative',
        backgroundColor: '#0f172a'
      }}>
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'none',
            border: 'none',
            color: '#94a3b8',
            cursor: 'pointer'
          }}
        >
          <X size={24} />
        </button>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: '#f8fafc' }}>
          Novo Lançamento
        </h3>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Tipo (Toggle Receita / Despesa) */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <button
              type="button"
              onClick={() => { setTipo('Despesa'); setCategoria('Alimentação'); }}
              style={{
                flex: 1,
                padding: '0.75rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: tipo === 'Despesa' ? '#f87171' : '#334155',
                color: '#ffffff',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Despesa
            </button>
            <button
              type="button"
              onClick={() => { setTipo('Receita'); setCategoria('Salário'); }}
              style={{
                flex: 1,
                padding: '0.75rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: tipo === 'Receita' ? '#34d399' : '#334155',
                color: '#ffffff',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Receita
            </button>
          </div>

          {/* Valor */}
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Valor *</label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="R$ 0,00"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid #334155',
                backgroundColor: '#1e293b',
                color: '#f8fafc',
                fontSize: '1rem'
              }}
            />
          </div>

          {/* Responsável */}
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Responsável *</label>
            <select
              value={membroId}
              onChange={(e) => setMembroId(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid #334155',
                backgroundColor: '#1e293b',
                color: '#f8fafc',
                fontSize: '1rem'
              }}
            >
              {membros.map(m => (
                <option key={m.id} value={m.id}>{m.nome} ({m.papel})</option>
              ))}
            </select>
          </div>

          {/* Categoria */}
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Categoria *</label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid #334155',
                backgroundColor: '#1e293b',
                color: '#f8fafc',
                fontSize: '1rem'
              }}
            >
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Data */}
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Data *</label>
            <input
              type="date"
              required
              value={dataRegistro}
              onChange={(e) => setDataRegistro(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid #334155',
                backgroundColor: '#1e293b',
                color: '#f8fafc',
                fontSize: '1rem'
              }}
            />
          </div>

          {/* Descrição */}
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Descrição</label>
            <input
              type="text"
              placeholder="Opcional"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid #334155',
                backgroundColor: '#1e293b',
                color: '#f8fafc',
                fontSize: '1rem'
              }}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            style={{
              padding: '0.75rem',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#38bdf8',
              color: '#0f172a',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: 'pointer',
              marginTop: '0.5rem'
            }}
          >
            Confirmar Lançamento
          </button>
        </form>
      </div>
    </div>
  );
}
