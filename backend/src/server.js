const express = require('express');
const cors = require('cors');
const path = require('path');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// Habilitar CORS para permitir que o frontend acesse o backend
app.use(cors());

// Parser para JSON
app.use(express.json());

// Registrar rotas prefixadas por /api
app.use('/api', apiRoutes);

// Servir arquivos estáticos do frontend em produção se necessário
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../frontend/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'));
  });
}

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

module.exports = app;