const cloudinary = require('cloudinary').v2;
const { AppError } = require('../utils/appError');

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || '';
const API_KEY = process.env.CLOUDINARY_API_KEY || '';
const API_SECRET = process.env.CLOUDINARY_API_SECRET || '';

const isCloudinaryEnabled = Boolean(CLOUD_NAME && API_KEY && API_SECRET);

if (isCloudinaryEnabled) {
  cloudinary.config({
    cloud_name: CLOUD_NAME,
    api_key: API_KEY,
    api_secret: API_SECRET,
    secure: true,
  });
}

function uploadBufferToCloudinary(buffer, folder = 'lapakgrup-po') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

/**
 * Resolusi gambar produk dengan fallback development:
 * - Jika kredensial Cloudinary tersedia dan ada file upload -> upload buffer -> URL Cloudinary.
 * - Jika kredensial kosong (lokal) -> gunakan imageUrl string dari body request apa adanya,
 *   sehingga developer tetap bisa testing tanpa akun Cloudinary.
 */
async function resolveProductImage({ file = null, imageUrl = null }) {
  if (file && isCloudinaryEnabled) {
    return uploadBufferToCloudinary(file.buffer);
  }
  if (typeof imageUrl === 'string' && imageUrl.trim() !== '') {
    return imageUrl.trim();
  }
  if (file && !isCloudinaryEnabled) {
    throw new AppError(
      'Upload file membutuhkan kredensial Cloudinary. Untuk testing lokal, kirim field "imageUrl" berupa URL string.',
      400
    );
  }
  return null;
}

module.exports = { cloudinary, isCloudinaryEnabled, resolveProductImage };
