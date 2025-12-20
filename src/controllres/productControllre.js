import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import { v4 as uuidv4 } from 'uuid';
import { getAllProductsForReport ,getProductsWithCount} from '../models/productModel.js';
import db from '../db/dbConnection.js';
import ExcelJS from 'exceljs';
import { Parser } from 'json2csv';
import { Readable } from "stream";







import { createProduct, getProducts,updateProduct,deleteProduct,bulkInsertProducts } from '../models/productModel.js';

export async function createProductController(req, res) {
  const { name, image, price, categoryId } = req.body;
  try {
    const result = await createProduct(name, image, price, categoryId);
    res.json({ message: 'Product created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}




export async function getProductsController(req, res) {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const sort = req.query.sort === 'DESC' ? 'DESC' : 'ASC';
  const search = req.query.search || '';
  const category = req.query.category || '';

  try {
    // data
    const products = await getProducts({
      page,
      limit,
      sort,
      search,
      category
    });

    // total count (NO LIMIT here – correct)
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total
       FROM Products p
       LEFT JOIN Categories c ON p.CategoryId = c.id
       WHERE p.name LIKE ? AND c.name LIKE ?`,
      [`%${search}%`, `%${category}%`]
    );

    res.json({
      data: products,
      total,                                // 🔥 ADD THIS
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}





export async function updateProductController(req, res) {
  await updateProduct(req.params.id, req.body);
  res.json({ message: 'Product updated' });
}

export async function deleteProductController(req, res) {
  await deleteProduct(req.params.id);
  res.json({ message: 'Product deleted' });
}










export const bulkUploadProductsController = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "CSV file is required" });
    }

    const products = [];

    // use buffer directly
    const stream = Readable.from(req.file.buffer);

    stream
      .pipe(csv())
      .on("data", (row) => {
        products.push({
          unique_id: uuidv4(),
          name: row.name,
          image: row.image || null,
          price: Number(row.price),
          CategoryId: Number(row.CategoryId)
        });
      })
      .on("end", async () => {
        for (const p of products) {
          await db.query(
            `INSERT INTO Products 
             (unique_id, name, image, price, CategoryId, createdAt, updatedAt)
             VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
            [p.unique_id, p.name, p.image, p.price, p.CategoryId]
          );
        }

        res.json({
          success: true,
          inserted: products.length
        });
      })
      .on("error", (err) => {
        console.error(err);
        res.status(500).json({ error: "CSV parsing failed" });
      });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};



  //csv download controller

export async function downloadProductCSV(req, res) {
  try {
    const  [products] = await getAllProductsForReport();

    const fields = ['name', 'price', 'categoryName'];
    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(products);

    res.header('Content-Type', 'text/csv');
    res.attachment('products_report.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
  //xlsx download controller

export async function downloadProductsXLSX(req, res) {
  try {
    const [products] = await getAllProductsForReport();

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Products');

    sheet.columns = [
      { header: 'Name', key: 'name', width: 30 },
      { header: 'Price', key: 'price', width: 15 },
      { header: 'Category', key: 'categoryName', width: 30 }
    ];

    products.forEach(p => sheet.addRow(p));

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=products_report.xlsx'
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}