const Membro = require('../models/Membro');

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
      if (!['Marido', 'Esposa'].includes(papel)) {
        return res.status(400).json({ error: "O papel deve ser 'Marido' ou 'Esposa'." });
      }

      const novoMembro = await Membro.create({ nome, papel });
      return res.status(201).json(novoMembro);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao criar membro da família.' });
    }
  }
}

module.exports = new FamiliaController();
