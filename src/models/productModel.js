import db from '../db/dbConnection.js';
import { v4 as uuidv4 } from 'uuid';

export async function createProduct(name, image, price, categoryId) {
  const uniqueId = uuidv4();

  const [result] = await db.query(
    'INSERT INTO Products (unique_id, name, image, price, CategoryId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
    [uniqueId, name, image, price, categoryId]
  );
  return result;
}

export async function getProducts({ page = 1, limit = 10, sort = 'ASC', search = '', category = '' }) {
  let query = `SELECT p.*, c.name as categoryName 
               FROM Products p 
               LEFT JOIN Categories c ON p.CategoryId = c.id 
               WHERE p.name LIKE ? AND c.name LIKE ? 
               ORDER BY p.price ${sort} 
               LIMIT ? OFFSET ?`;
  const offset = (page - 1) * limit;
  const [rows] = await db.query(query, [`%${search}%`, `%${category}%`, parseInt(limit), offset]);
  return rows;
}

export async function getProductsWithCount({
  page = 1,
  limit = 10,
  sort = 'ASC',
  search = '',
  category = ''
}) {
  const offset = (page - 1) * limit;

  const [data] = await db.query(
    `SELECT p.*, c.name AS categoryName
     FROM Products p
     LEFT JOIN Categories c ON p.CategoryId = c.id
     WHERE p.name LIKE ? AND c.name LIKE ?
     ORDER BY p.price ${sort}
     LIMIT ? OFFSET ?`,
    [`%${search}%`, `%${category}%`, Number(limit), offset]
  );

  const [[count]] = await db.query(
    `SELECT COUNT(*) AS total
     FROM Products p
     LEFT JOIN Categories c ON p.CategoryId = c.id
     WHERE p.name LIKE ? AND c.name LIKE ?`,
    [`%${search}%`, `%${category}%`]
  );

  return { data, total: count.total };
}


export async function updateProduct(id, data) {
  const { name, image, price, categoryId } = data;
  return db.query(
    `UPDATE Products 
     SET name=?, image=?, price=?, CategoryId=?, updatedAt=NOW() 
     WHERE id=?`,
    [name, image, price, categoryId, id]
  );
}

export async function deleteProduct(id) {
  return db.query('DELETE FROM Products WHERE id = ?', [id]);
}


export async function bulkInsertProducts(products) {
  const now = new Date();
  if (!products.length) return;

  const values = products.map(p => [
    p.unique_id,
    p.name,
    p.image || null,
    p.price,
    p.CategoryId,
    now,
    now
  ]);

  const query = `
    INSERT INTO Products 
    (unique_id, name, image, price, CategoryId, createdAt, updatedAt)
    VALUES ?
  `;

  await db.query(query, [values]);
  
}


export async function getAllProductsForReport() {
  return db.query(`
    SELECT p.name, p.price, c.name AS categoryName
    FROM Products p
    JOIN Categories c ON p.CategoryId = c.id
  `);
}



