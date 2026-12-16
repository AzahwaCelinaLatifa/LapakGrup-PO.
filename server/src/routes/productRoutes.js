const express = require('express');
const {
  getAllProducts,
  getProductById,
  getAllCategories,
  trackWaClick,
  getMyProducts,
  createProduct,
  updateProduct,
  updateProductStock,
  deleteProduct,
} = require('../controllers/productController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { upload } = require('../middlewares/uploadMiddleware');

const router = express.Router();

/* Publik (tanpa login) */
router.get('/', getAllProducts);
router.get('/categories', getAllCategories);
router.post('/:id/wa-click', trackWaClick);
router.post('/:id/track-wa', trackWaClick);

/* Pelapak (wajib JWT) — dideklarasi sebelum route dinamis /:id */
router.get('/mine', requireAuth, getMyProducts);
router.post('/', requireAuth, upload.single('image'), createProduct);
router.patch('/:id/stock', requireAuth, updateProductStock);

/* Route dinamis :id selalu paling akhir */
router.get('/:id', getProductById);
router.put('/:id', requireAuth, upload.single('image'), updateProduct);
router.delete('/:id', requireAuth, deleteProduct);

module.exports = router;
