const s3Service = require('../../shared/services/s3.service');

async function getPresignedUrl(req, res, next) {
  try {
    const { fileName, fileType, uploadType } = req.query;

    if (!fileName || !fileType || !uploadType) {
      return res.status(400).json({ message: 'fileName, fileType y uploadType son requeridos' });
    }

    const validImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validImageTypes.includes(fileType)) {
      return res.status(400).json({ message: 'Tipo de archivo no permitido. Solo jpg, png o webp' });
    }

    let folderPath = '';

    // Validar y construir la ruta segura en S3 basado en el rol del usuario y el tipo de subida
    if (req.user.role === 'admin') {
      if (uploadType === 'banner') {
        folderPath = 'admin/banners/';
      } else if (uploadType === 'master-catalog') {
        folderPath = 'admin/master-catalog/';
      } else {
        return res.status(400).json({ message: 'uploadType inválido para administradores' });
      }
    } else if (req.user.role === 'merchant') {
      const merchantId = req.user.id;
      if (uploadType === 'store') {
        folderPath = `merchants/${merchantId}/store/`;
      } else if (uploadType === 'product') {
        folderPath = `merchants/${merchantId}/products/`;
      } else if (uploadType === 'banner') {
        folderPath = `merchants/${merchantId}/banners/`;
      } else {
        return res.status(400).json({ message: 'uploadType inválido para tenderos' });
      }
    } else {
      return res.status(403).json({ message: 'No autorizado para subir archivos' });
    }

    const { uploadUrl, publicUrl } = await s3Service.generatePresignedUploadUrl(fileName, fileType, folderPath);

    res.json({
      uploadUrl,
      publicUrl
    });

  } catch (error) {
    next(error);
  }
}

module.exports = {
  getPresignedUrl
};
