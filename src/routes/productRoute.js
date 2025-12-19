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
