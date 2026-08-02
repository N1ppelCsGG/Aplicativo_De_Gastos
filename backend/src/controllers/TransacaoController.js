const Transacao = require('../models/Transacao');
const Membro = require('../models/Membro');

class TransacaoController {
  async index(req, res) {
    try {
      const now = new Date();
      const mes = req.query.mes || (now.getMonth() + 1);
      const ano = req.query.ano || now.getFullYear();

      const transacoes = await Transacao.getAll({ mes, ano });
      return res.json(transacoes);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao obter transações.' });
    }
  }

  async store(req, res) {
    try {
      const { membro_id, valor, tipo, categoria, data_registro, descricao } = req.body;

      if (!membro_id || !valor || !tipo || !categoria || !data_registro) {
        return res.status(400).json({ error: 'Campos obrigatórios ausentes.' });
      }

      if (parseFloat(valor) <= 0) {
        return res.status(400).json({ error: 'O valor deve ser maior que zero.' });
      }

      if (!['Receita', 'Despesa'].includes(tipo)) {
        return res.status(400).json({ error: "Tipo inválido. Deve ser 'Receita' ou 'Despesa'." });
      }

      // Check if member exists
      const membro = await Membro.getById(membro_id);
      if (!membro) {
        return res.status(400).json({ error: 'Membro da família não encontrado.' });
      }

      const novaTransacao = await Transacao.create({
        membro_id,
        valor: parseFloat(valor),
        tipo,
        categoria,
        data_registro,
        descricao: descricao || ''
      });

      return res.status(201).json(novaTransacao);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao registrar transação.' });
    }
  }

  async destroy(req, res) {
    try {
      const { id } = req.params;
      const result = await Transacao.delete(id);
      if (result.changes === 0) {
        return res.status(404).json({ error: 'Transação não encontrada.' });
      }
      return res.json({ message: 'Transação removida com sucesso.' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao remover transação.' });
    }
  }

  async resumo(req, res) {
    try {
      const now = new Date();
      const mes = req.query.mes || (now.getMonth() + 1);
      const ano = req.query.ano || now.getFullYear();

      // Get all transactions for the selected month/year
      const transacoes = await Transacao.getAll({ mes, ano });

      let totalReceita = 0;
      let totalDespesa = 0;
      const despesasPorCategoria = {};

      transacoes.forEach(t => {
        const val = parseFloat(t.valor);
        if (t.tipo === 'Receita') {
          totalReceita += val;
        } else if (t.tipo === 'Despesa') {
          totalDespesa += val;
          despesasPorCategoria[t.categoria] = (despesasPorCategoria[t.categoria] || 0) + val;
        }
      });

      // Also calculate overall current balance (all time) to know actual available balance
      const todasTransacoes = await Transacao.getAll();
      let saldoAtual = 0;
      todasTransacoes.forEach(t => {
        const val = parseFloat(t.valor);
        if (t.tipo === 'Receita') {
          saldoAtual += val;
        } else {
          saldoAtual -= val;
        }
      });

      // Format category data for the pie chart
      const categoriasGrafico = Object.keys(despesasPorCategoria).map(cat => ({
        name: cat,
        value: despesasPorCategoria[cat]
      }));

      return res.json({
        totalRecebido: totalReceita,
        totalGasto: totalDespesa,
        saldoAtual: saldoAtual,
        categorias: categoriasGrafico
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao gerar resumo do dashboard.' });
    }
  }
}

module.exports = new TransacaoController();
