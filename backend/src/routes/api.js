const express = require('express');
const router = express.Router();

const FamiliaController = require('../controllers/FamiliaController');
const TransacaoController = require('../controllers/TransacaoController');
const PrevisaoController = require('../controllers/PrevisaoController');

// Membros da Família
router.get('/membros', FamiliaController.index);
router.post('/membros', FamiliaController.store);
router.delete('/membros/:id', FamiliaController.destroy);

// Transações
router.get('/transacoes', TransacaoController.index);
router.post('/transacoes', TransacaoController.store);
router.delete('/transacoes/:id', TransacaoController.destroy);

// Estatísticas e Dashboard
router.get('/dashboard/resumo', TransacaoController.resumo);
router.get('/dashboard/previsao', PrevisaoController.getProjecao);

module.exports = router;
