const pool = require('../db');

async function saveClient(campos) {
  const { NOME, CPF, EMAIL, TELEFONE, ...extras } = campos;

  const result = await pool.query(
    `INSERT INTO clients (nome, cpf, email, telefone, campos_extras)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [NOME || null, CPF || null, EMAIL || null, TELEFONE || null, JSON.stringify(extras)]
  );

  return result.rows[0];
}

module.exports = { saveClient };