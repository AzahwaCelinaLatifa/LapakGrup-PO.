/**
 * Entrypoint Serverless Function untuk Vercel.
 * Vercel otomatis memetakan file api/index.js sebagai endpoint function,
 * dan vercel.json mengarahkan seluruh /api/* ke sini.
 */
const app = require('../server/src/index');

module.exports = app;
