import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import { v4 as uuidv4 } from 'uuid';
import { getAllProductsForReport ,getProductsWithCount} from '../models/productModel.js';
import db from '../db/dbConnection.js';
import ExcelJS from 'exceljs';
import { Parser } from 'json2csv';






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

    // total count
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total
       FROM Products p
       LEFT JOIN Categories c ON p.CategoryId = c.id
       WHERE p.name LIKE ? AND c.name LIKE ?`,
      [`%${search}%`, `%${category}%`]
    );

    res.json({
      data: products,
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





export async function bulkUploadProductsController(req, res) {
  const filePath = req.file.path;
  const products = [];
  const BATCH_SIZE = 100;

  try {
    // ✅ Load all categories once (name → id map)
    const [categories] = await db.query(
      'SELECT id, name FROM Categories'
    );

    const categoryMap = {};
    categories.forEach(c => {
      categoryMap[c.name.toLowerCase()] = c.id;
    });

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        const categoryName = row.category?.toLowerCase();

        // ❌ Invalid category name
        if (!categoryMap[categoryName]) {
          throw new Error(`Invalid category: ${row.category}`);
        }

        products.push({
          unique_id: uuidv4(),
          name: row.name,
          image: row.image || null,
          price: Number(row.price),
          CategoryId: categoryMap[categoryName]
        });
      })
      .on('end', async () => {
        try {
          for (let i = 0; i < products.length; i += BATCH_SIZE) {
            const batch = products.slice(i, i + BATCH_SIZE);
            await bulkInsertProducts(batch);
          }

          fs.unlinkSync(filePath);

          res.json({
            message: 'Bulk upload successful',
            inserted: products.length
          });

        } catch (err) {
          fs.unlinkSync(filePath);
          res.status(400).json({
            error: 'Bulk upload failed',
            reason: err.message
          });
        }
      })
      .on('error', (err) => {
        fs.unlinkSync(filePath);
        res.status(500).json({ error: err.message });
      });

  } catch (err) {
    fs.unlinkSync(filePath);
    res.status(400).json({ error: err.message });
  }
}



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