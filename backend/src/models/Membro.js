const db = require('../config/database');

class Membro {
  static getAll() {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM membros_familia', [], (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      });
    });
  }

  static getById(id) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM membros_familia WHERE id = ?', [id], (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  }

  static create({ nome, papel }) {
    return new Promise((resolve, reject) => {
      const sql = 'INSERT INTO membros_familia (nome, papel) VALUES (?, ?)';
      db.run(sql, [nome, papel], function(err) {
        if (err) return reject(err);
        resolve({ id: this.lastID, nome, papel });
      });
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM membros_familia WHERE id = ?', [id], function(err) {
        if (err) return reject(err);
        resolve({ changes: this.changes });
      });
    });
  }
}

module.exports = Membro;
