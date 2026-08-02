// Serviço de Banco de Dados Local (localStorage)
// Substitui a API do backend para funcionamento 100% offline no dispositivo do usuário

const MEMBROS_KEY = 'smartbudget_membros';
const TRANSACOES_KEY = 'smartbudget_transacoes';

// Helpers para obter/salvar dados brutos
const getRawMembros = () => JSON.parse(localStorage.getItem(MEMBROS_KEY)) || [];
const saveRawMembros = (membros) => localStorage.setItem(MEMBROS_KEY, JSON.stringify(membros));

const getRawTransacoes = () => JSON.parse(localStorage.getItem(TRANSACOES_KEY)) || [];
const saveRawTransacoes = (transacoes) => localStorage.setItem(TRANSACOES_KEY, JSON.stringify(transacoes));

export const localDb = {
  // --- MEMBROS ---
  async getMembros() {
    return getRawMembros();
  },

  async addMembro({ nome, papel }) {
    const membros = getRawMembros();
    const novoMembro = {
      id: membros.length > 0 ? Math.max(...membros.map(m => m.id)) + 1 : 1,
      nome,
      papel
    };
    membros.push(novoMembro);
    saveRawMembros(membros);
    return novoMembro;
  },

  async deleteMembro(id) {
    const idNum = parseInt(id);
    // 1. Deletar membro
    let membros = getRawMembros();
    membros = membros.filter(m => m.id !== idNum);
    saveRawMembros(membros);

    // 2. Deletar transações associadas em cascata
    let transacoes = getRawTransacoes();
    transacoes = transacoes.filter(t => t.membro_id !== idNum);
    saveRawTransacoes(transacoes);

    return { changes: 1 };
  },

  // --- TRANSAÇÕES ---
  async getTransacoes(mes, ano) {
    const transacoes = getRawTransacoes();
    const membros = getRawMembros();

    // Filtra pelo mês e ano desejados
    const filtradas = transacoes.filter(t => {
      const date = new Date(t.data_registro + 'T00:00:00');
      return (date.getMonth() + 1) === parseInt(mes) && date.getFullYear() === parseInt(ano);
    });

    // Anexa dados do membro para exibição
    const resultado = filtradas.map(t => {
      const membro = membros.find(m => m.id === t.membro_id);
      return {
        ...t,
        membro_nome: membro ? membro.nome : 'Desconhecido',
        membro_papel: membro ? membro.papel : ''
      };
    });

    // Ordena por data decrescente
    return resultado.sort((a, b) => new Date(b.data_registro) - new Date(a.data_registro) || b.id - a.id);
  },

  async addTransacao(tx) {
    const transacoes = getRawTransacoes();
    const novaTransacao = {
      id: transacoes.length > 0 ? Math.max(...transacoes.map(t => t.id)) + 1 : 1,
      membro_id: parseInt(tx.membro_id),
      valor: parseFloat(tx.valor),
      tipo: tx.tipo,
      categoria: tx.categoria,
      data_registro: tx.data_registro,
      descricao: tx.descricao || ''
    };
    transacoes.push(novaTransacao);
    saveRawTransacoes(transacoes);
    return novaTransacao;
  },

  async deleteTransacao(id) {
    const idNum = parseInt(id);
    let transacoes = getRawTransacoes();
    const initialLength = transacoes.length;
    transacoes = transacoes.filter(t => t.id !== idNum);
    saveRawTransacoes(transacoes);
    return { changes: initialLength - transacoes.length };
  },

  // --- DASHBOARD RESUMO ---
  async getResumo(mes, ano) {
    const transacoes = getRawTransacoes();
    const m = parseInt(mes);
    const y = parseInt(ano);

    let totalRecebido = 0;
    let totalGasto = 0;
    const despesasPorCategoria = {};

    // Filtrar e calcular totais do mês selecionado
    transacoes.forEach(t => {
      const date = new Date(t.data_registro + 'T00:00:00');
      const val = parseFloat(t.valor);
      const isSelectedMonth = (date.getMonth() + 1) === m && date.getFullYear() === y;

      if (isSelectedMonth) {
        if (t.tipo === 'Receita') {
          totalRecebido += val;
        } else if (t.tipo === 'Despesa') {
          totalGasto += val;
          despesasPorCategoria[t.categoria] = (despesasPorCategoria[t.categoria] || 0) + val;
        }
      }
    });

    // Saldo atual acumulado histórico (todas as receitas - todas as despesas)
    let saldoAtual = 0;
    transacoes.forEach(t => {
      const val = parseFloat(t.valor);
      if (t.tipo === 'Receita') {
        saldoAtual += val;
      } else {
        saldoAtual -= val;
      }
    });

    // Formatar categorias para o gráfico de rosca
    const categorias = Object.keys(despesasPorCategoria).map(cat => ({
      name: cat,
      value: Math.round(despesasPorCategoria[cat] * 100) / 100
    }));

    return {
      totalRecebido: Math.round(totalRecebido * 100) / 100,
      totalGasto: Math.round(totalGasto * 100) / 100,
      saldoAtual: Math.round(saldoAtual * 100) / 100,
      categorias
    };
  },

  // --- MOTOR DE PREVISÃO DE SALDO ---
  async getPrevisao() {
    const transacoes = getRawTransacoes();

    // 1. Saldo atual disponível histórico
    let saldoAtual = 0;
    let countDespesas = 0;
    transacoes.forEach(t => {
      const val = parseFloat(t.valor);
      if (t.tipo === 'Receita') {
        saldoAtual += val;
      } else {
        saldoAtual -= val;
        countDespesas++;
      }
    });

    // 2. Calcular Ritmo Diário (R) das despesas dos últimos 30 dias
    const hoje = new Date();
    const trintaDiasAtras = new Date();
    trintaDiasAtras.setDate(hoje.getDate() - 30);

    let totalDespesas30Dias = 0;
    transacoes.forEach(t => {
      const tDate = new Date(t.data_registro + 'T00:00:00');
      if (t.tipo === 'Despesa' && tDate >= trintaDiasAtras && tDate <= hoje) {
        totalDespesas30Dias += parseFloat(t.valor);
      }
    });

    let R = totalDespesas30Dias / 30;
    if (countDespesas < 3 || R <= 0) {
      R = 50; // Fallback se houver poucos dados
    }

    // 3. Dias restantes no mês
    const anoAtual = hoje.getFullYear();
    const mesAtual = hoje.getMonth(); // 0-indexed
    const diaAtual = hoje.getDate();
    const ultimoDiaMes = new Date(anoAtual, mesAtual + 1, 0).getDate();
    const diasRestantes = ultimoDiaMes - diaAtual;

    // 4. Despesas fixas futuras (agendadas após o dia de hoje no mesmo mês)
    let F = 0;
    transacoes.forEach(t => {
      const tDate = new Date(t.data_registro + 'T00:00:00');
      if (
        t.tipo === 'Despesa' &&
        tDate.getFullYear() === anoAtual &&
        tDate.getMonth() === mesAtual &&
        tDate.getDate() > diaAtual
      ) {
        F += parseFloat(t.valor);
      }
    });

    // 5. Gerar projeções diárias até o fim do mês
    const projecoes = [];
    for (let d = diaAtual; d <= ultimoDiaMes; d++) {
      const daysDiff = d - diaAtual;
      
      // Proporcionaliza as despesas fixas futuras para suavizar a linha de projeção
      const currentF = diasRestantes > 0 ? (F * (daysDiff / diasRestantes)) : F;

      const cenEsperado = saldoAtual - (R * daysDiff) - currentF;
      const cenOtimista = saldoAtual - ((R * 0.8) * daysDiff) - currentF;
      const cenAlerta = saldoAtual - ((R * 1.2) * daysDiff) - currentF;

      projecoes.push({
        dia: d,
        diaFormatado: `${String(d).padStart(2, '0')}/${String(mesAtual + 1).padStart(2, '0')}`,
        esperado: Math.round(cenEsperado * 100) / 100,
        otimista: Math.round(cenOtimista * 100) / 100,
        alerta: Math.round(cenAlerta * 100) / 100
      });
    }

    return {
      ritmoDiario: Math.round(R * 100) / 100,
      diasRestantes,
      despesasFixasFuturas: F,
      projecoes
    };
  }
};
