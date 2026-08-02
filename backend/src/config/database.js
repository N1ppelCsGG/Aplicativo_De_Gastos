const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, '../../database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados SQLite:', err.message);
  } else {
    console.log('Conectado ao banco de dados SQLite local.');
  }
});

// Inicialização das tabelas
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS membros_familia (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      papel TEXT NOT NULL CHECK(papel IN ('Marido', 'Esposa'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS transacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      membro_id INTEGER,
      valor REAL NOT NULL,
      tipo TEXT CHECK(tipo IN ('Receita', 'Despesa')) NOT NULL,
      categoria TEXT NOT NULL,
      data_registro DATE NOT NULL,
      descricao TEXT,
      FOREIGN KEY(membro_id) REFERENCES membros_familia(id)
    )
  `);

  // Não inserir membros padrão para permitir cadastro dinâmico
});

module.exports = db;
