import db from '../db/dbConnection.js';

export async function createUser(email, password) {
  const [result] = await db.query(
    'INSERT INTO Users (email, password, createdAt, updatedAt) VALUES (?, ?, NOW(), NOW())',
    [email, password]
  );
  return result;
}

export async function getAllUsers() {
  const [rows] = await db.query('SELECT * FROM Users');
  return rows;
}


export async function updateUser(id, email, password) {
  let query = 'UPDATE Users SET email = ?, updatedAt = NOW()';
  let params = [email];

  if (password) {
    query = 'UPDATE Users SET email = ?, password = ?, updatedAt = NOW()';
    params = [email, password];
  }

  query += ' WHERE id = ?';
  params.push(id);

  const [result] = await db.query(query, params);
  return result;
}


