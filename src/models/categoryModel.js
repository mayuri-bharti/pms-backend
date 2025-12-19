import db from '../db/dbConnection.js';
import { v4 as uuidv4 } from 'uuid';

export async function createCategory(name) {
  const uniqueId = uuidv4();
  const [result] = await db.query(
    'INSERT INTO Categories (unique_id, name, createdAt, updatedAt) VALUES (?,?, NOW(), NOW())',
    [uniqueId,name]
  );
  return result;
}

export async function getAllCategories() {
  const [rows] = await db.query('SELECT * FROM Categories');
  return rows;
}
export async function getCategoryById(id) {
  const [rows] = await db.query('SELECT * FROM Categories WHERE id = ?', [id]);
  return rows[0];
}

export async function updateCategory(id, name) {
  return db.query(
    'UPDATE Categories SET name = ?, updatedAt = NOW() WHERE id = ?',
    [name, id]
  );
}

export async function deleteCategory(id) {
  return db.query('DELETE FROM Categories WHERE id = ?', [id]);
}

