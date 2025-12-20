import express from 'express';
import upload from '../utils/upload.js';




import { createProductController, getProductsController,updateProductController, deleteProductController,bulkUploadProductsController,
 downloadProductCSV,downloadProductsXLSX} from '../controllres/productControllre.js';

const router = express.Router();

router.post('/', createProductController);
router.get('/', getProductsController);
router.put('/:id', updateProductController);
router.delete('/:id', deleteProductController);
router.post('/bulk-upload', upload.single('file'), bulkUploadProductsController);

router.get('/report/csv', downloadProductCSV);
router.get('/report/xlsx', downloadProductsXLSX);



export default router;


// import express from "express";
// import upload from "../utils/upload.js";

// import {
//   createProductController,
//   getProductsController,
//   updateProductController,
//   deleteProductController,
//   bulkUploadProductsController,
//   downloadProductCSV,
//   downloadProductsXLSX
// } from "../controllres/productControllre.js";

// const router = express.Router();

// /* ---------------- Products CRUD ---------------- */
// router.post("/", createProductController);
// router.get("/", getProductsController);
// router.put("/:id", updateProductController);
// router.delete("/:id", deleteProductController);

// /* ---------------- Bulk Upload (CSV) ---------------- */
// router.post(
//   "/bulk-upload",
//   upload.single("file"),
//   bulkUploadProductsController
// );

// /* ---------------- Reports ---------------- */
// router.get("/report/csv", downloadProductCSV);
// router.get("/report/xlsx", downloadProductsXLSX);

// /* ---------------- Test Upload (optional) ---------------- */
// router.post("/upload", upload.single("file"), (req, res) => {
//   if (!req.file) {
//     return res.status(400).json({ message: "No file uploaded" });
//   }

//   console.log("File name:", req.file.originalname);
//   console.log("File size:", req.file.size);

//   // memoryStorage मुळे buffer इथे मिळतो
//   // req.file.buffer

//   res.json({
//     message: "File received successfully",
//     fileName: req.file.originalname,
//     size: req.file.size
//   });
// });

// export default router;
