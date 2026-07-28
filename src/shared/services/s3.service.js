const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

let rawBucketName = process.env.S3_BUCKET_NAME || '';
const BUCKET_NAME = rawBucketName.includes('arn:aws:s3:::') 
  ? rawBucketName.replace('arn:aws:s3:::', '') 
  : rawBucketName;

/**
 * Genera una Presigned URL (valida por 15 minutos) para que el frontend suba un archivo
 * @param {string} fileName Nombre original del archivo (ej: 'foto.jpg')
 * @param {string} contentType Tipo MIME del archivo (ej: 'image/jpeg')
 * @param {string} folderPath Carpeta en S3 (ej: 'merchants/1/store/')
 * @returns {Promise<{ uploadUrl: string, publicUrl: string }>}
 */
async function generatePresignedUploadUrl(fileName, contentType, folderPath) {
  if (!BUCKET_NAME) {
    throw new Error('S3_BUCKET_NAME is not configured in .env');
  }

  // Sanitize file name and create a unique object key
  const safeFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const uniqueKey = `${Date.now()}-${safeFileName}`;
  const fullKey = `${folderPath}${uniqueKey}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: fullKey,
    ContentType: contentType,
  });

  // El frontend tiene 15 minutos para subir la foto
  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 900 });

  // URL pública que quedará tras subir el archivo
  const publicUrl = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${fullKey}`;

  return {
    uploadUrl,
    publicUrl
  };
}

/**
 * Sube un buffer (archivo en memoria) directamente a S3
 * @param {Buffer} buffer Contenido del archivo
 * @param {string} fileName Nombre del archivo (ej: 'factura.pdf')
 * @param {string} contentType Tipo MIME (ej: 'application/pdf')
 * @param {string} folderPath Carpeta en S3 (ej: 'invoices/')
 * @returns {Promise<string>} URL pública del archivo subido
 */
async function uploadBufferToS3(buffer, fileName, contentType, folderPath) {
  if (!BUCKET_NAME) {
    throw new Error('S3_BUCKET_NAME is not configured in .env');
  }

  const safeFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const uniqueKey = `${Date.now()}-${safeFileName}`;
  const fullKey = `${folderPath}${uniqueKey}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: fullKey,
    Body: buffer,
    ContentType: contentType,
  });

  await s3Client.send(command);

  return `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${fullKey}`;
}

/**
 * Elimina un objeto de S3 a partir de su URL pública
 * @param {string} fileUrl La URL completa del archivo en S3
 */
async function deleteFileFromS3(fileUrl) {
  if (!fileUrl || !BUCKET_NAME) return;

  try {
    const bucketDomain = `${BUCKET_NAME}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/`;
    if (fileUrl.includes(bucketDomain)) {
      const key = fileUrl.split(bucketDomain)[1];
      
      if (key) {
        const command = new DeleteObjectCommand({
          Bucket: BUCKET_NAME,
          Key: key
        });
        await s3Client.send(command);
      }
    }
  } catch (error) {
    console.error('Error al borrar archivo de S3:', error);
  }
}

module.exports = {
  generatePresignedUploadUrl,
  uploadBufferToS3,
  deleteFileFromS3
};
