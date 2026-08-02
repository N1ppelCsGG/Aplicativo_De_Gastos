import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';

export default function MemberModal({ isOpen, onClose, onSave, onDelete, membros }) {
  const [nome, setNome] = useState('');
  const [papel, setPapel] = useState('Marido');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nome || !papel) return;
    onSave({ nome, papel });
    setNome('');
    onClose();
  };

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
      <div className="card" style={{ width: '100%', maxWidth: '400px', margin: '1rem', backgroundColor: '#0f172a' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem', color: '#f8fafc' }}>
          Gerenciar Membros
        </h3>

        {/* Existing Members List */}
        <div style={{ marginBottom: '1.5rem' }}>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.5rem', fontWeight: 600 }}>Membros Cadastrados:</p>
          {membros.length === 0 ? (
            <p style={{ fontSize: '0.875rem', color: '#64748b', fontStyle: 'italic' }}>Nenhum membro cadastrado.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {membros.map(m => (
                <div 
                  key={m.id} 
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#1e293b',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    border: '1px solid rgba(255,255,255,0.05)'
                  }}
                >
                  <span>{m.nome} ({m.papel})</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Tem certeza que deseja excluir ${m.nome}? Todas as transações associadas a ele também serão excluídas!`)) {
                        onDelete(m.id);
                      }
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#64748b',
                      cursor: 'pointer',
                      padding: '0.25rem',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#f87171'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Nome</label>
            <input
              type="text"
              required
              placeholder="Ex: João, Maria"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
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

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Papel</label>
            <select
              value={papel}
              onChange={(e) => setPapel(e.target.value)}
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
              <option value="Marido">Marido</option>
              <option value="Esposa">Esposa</option>
              <option value="Filho">Filho</option>
              <option value="Outro">Outro (Membro da casa)</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: '0.75rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#334155',
                color: '#f8fafc',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={{
                flex: 1,
                padding: '0.75rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#38bdf8',
                color: '#0f172a',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Adicionar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
