const db = require('../config/database');

class Transacao {
  static create({ membro_id, valor, tipo, categoria, data_registro, descricao }) {
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO transacoes (membro_id, valor, tipo, categoria, data_registro, descricao) 
                   VALUES (?, ?, ?, ?, ?, ?)`;
      db.run(sql, [membro_id, valor, tipo, categoria, data_registro, descricao], function(err) {
        if (err) return reject(err);
        resolve({ id: this.lastID });
      });
    });
  }

  static getAll({ mes, ano } = {}) {
    return new Promise((resolve, reject) => {
      let sql = `
        SELECT t.*, m.nome as membro_nome, m.papel as membro_papel 
        FROM transacoes t
        LEFT JOIN membros_familia m ON t.membro_id = m.id
      `;
      const params = [];

      if (mes && ano) {
        // format expected: data_registro like 'YYYY-MM-%'
        sql += " WHERE strftime('%m', t.data_registro) = ? AND strftime('%Y', t.data_registro) = ?";
        params.push(String(mes).padStart(2, '0'));
        params.push(String(ano));
      }

      sql += ' ORDER BY t.data_registro DESC, t.id DESC';

      db.all(sql, params, (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      });
    });
  }

  static getRecentExpenses(daysLimit) {
    return new Promise((resolve, reject) => {
      // Get all despesas in the last X days relative to the max date or today
      // Let's use date('now', '-X days') or relative to standard date.
      // SQLite date('now') works, but since we mock dates or input current dates, let's use date('now', '-30 days') as standard.
      const sql = `
        SELECT SUM(valor) as total 
        FROM transacoes 
        WHERE tipo = 'Despesa' 
        AND data_registro >= date('now', ?)
      `;
      const param = `-${daysLimit} days`;
      db.get(sql, [param], (err, row) => {
        if (err) return reject(err);
        resolve(row ? row.total : 0);
      });
    });
  }

  static getFixedFutureExpensesForMonth(mes, ano, diaAtual) {
    return new Promise((resolve, reject) => {
      // Find expenses in the current month/year that have a date_registro > current date (scheduled/fixed future payments)
      // Or we can query expenses where category = 'Fixa' and the day of registration is > diaAtual
      const sql = `
        SELECT SUM(valor) as total 
        FROM transacoes 
        WHERE tipo = 'Despesa' 
        AND strftime('%m', data_registro) = ? 
        AND strftime('%Y', data_registro) = ?
        AND strftime('%d', data_registro) > ?
      `;
      db.get(sql, [
        String(mes).padStart(2, '0'),
        String(ano),
        String(diaAtual).padStart(2, '0')
      ], (err, row) => {
        if (err) return reject(err);
        resolve(row ? row.total : 0);
      });
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM transacoes WHERE id = ?', [id], function(err) {
        if (err) return reject(err);
        resolve({ changes: this.changes });
      });
    });
  }

  static deleteByMembroId(membroId) {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM transacoes WHERE membro_id = ?', [membroId], function(err) {
        if (err) return reject(err);
        resolve({ changes: this.changes });
      });
    });
  }
}

module.exports = Transacao;
