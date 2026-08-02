const Membro = require('../models/Membro');
const Transacao = require('../models/Transacao');

class FamiliaController {
  async index(req, res) {
    try {
      const membros = await Membro.getAll();
      return res.json(membros);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao listar membros da família.' });
    }
  }

  async store(req, res) {
    try {
      const { nome, papel } = req.body;
      if (!nome || !papel) {
        return res.status(400).json({ error: 'Nome e papel são obrigatórios.' });
      }
      if (!['Marido', 'Esposa', 'Filho', 'Outro'].includes(papel)) {
        return res.status(400).json({ error: "O papel deve ser 'Marido', 'Esposa', 'Filho' ou 'Outro'." });
      }

      const novoMembro = await Membro.create({ nome, papel });
      return res.status(201).json(novoMembro);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao criar membro da família.' });
    }
  }

  async destroy(req, res) {
    try {
      const { id } = req.params;
      
      // 1. Delete all transactions associated with this member to avoid foreign key violations
      await Transacao.deleteByMembroId(id);

      // 2. Delete the member
      const result = await Membro.delete(id);
      if (result.changes === 0) {
        return res.status(404).json({ error: 'Membro não encontrado.' });
      }

      return res.json({ message: 'Membro e suas transações associadas foram removidos com sucesso.' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao remover membro da família.' });
    }
  }
}

module.exports = new FamiliaController();
