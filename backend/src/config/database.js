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
  // Migração automática para atualizar CHECK constraint de membros_familia
  db.get("SELECT sql FROM sqlite_master WHERE type='table' AND name='membros_familia'", [], (err, row) => {
    if (row && row.sql && !row.sql.includes('Filho')) {
      console.log('Migrando tabela membros_familia para incluir novos papéis (Filho e Outro)...');
      db.serialize(() => {
        db.run('ALTER TABLE membros_familia RENAME TO membros_familia_old');
        db.run(`
          CREATE TABLE membros_familia (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            papel TEXT NOT NULL CHECK(papel IN ('Marido', 'Esposa', 'Filho', 'Outro'))
          )
        `);
        db.run('INSERT INTO membros_familia (id, nome, papel) SELECT id, nome, papel FROM membros_familia_old');
        db.run('DROP TABLE membros_familia_old');
        console.log('Tabela membros_familia migrada com sucesso!');
      });
    } else {
      db.run(`
        CREATE TABLE IF NOT EXISTS membros_familia (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nome TEXT NOT NULL,
          papel TEXT NOT NULL CHECK(papel IN ('Marido', 'Esposa', 'Filho', 'Outro'))
        )
      `);
    }
  });

  // Correção de chave estrangeira na tabela transacoes caso aponte para a tabela antiga renomeada
  db.get("SELECT sql FROM sqlite_master WHERE type='table' AND name='transacoes'", [], (err, row) => {
    if (row && row.sql && row.sql.includes('membros_familia_old')) {
      console.log('Corrigindo chave estrangeira da tabela transacoes para apontar para a nova tabela membros_familia...');
      db.serialize(() => {
        db.run('ALTER TABLE transacoes RENAME TO transacoes_old');
        db.run(`
          CREATE TABLE transacoes (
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
        db.run('INSERT INTO transacoes (id, membro_id, valor, tipo, categoria, data_registro, descricao) SELECT id, membro_id, valor, tipo, categoria, data_registro, descricao FROM transacoes_old');
        db.run('DROP TABLE transacoes_old');
        console.log('Tabela transacoes corrigida com sucesso!');
      });
    } else {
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
    }
  });

  // Não inserir membros padrão para permitir cadastro dinâmico
});

module.exports = db;
