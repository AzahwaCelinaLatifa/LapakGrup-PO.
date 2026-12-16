const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (/^image\//.test(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error('Tipe file harus gambar (image/*).'));
  },
});

module.exports = { upload };
