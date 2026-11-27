import { Client } from 'minio';

// 从环境变量读取配置
const endpoint = process.env.MINIO_ENDPOINT || 'localhost';
const port = parseInt(process.env.MINIO_PORT || '9000', 10);
const useSSL = process.env.MINIO_USE_SSL === 'true';
const accessKey = process.env.MINIO_ACCESS_KEY || '';
const secretKey = process.env.MINIO_SECRET_KEY || '';

export const BUCKET_NAME = process.env.MINIO_BUCKET || 'knowledge-base';

export const minioClient = new Client({
  endPoint: endpoint,
  port: port,
  useSSL: useSSL,
  accessKey: accessKey,
  secretKey: secretKey,
});

/**
 * 确保存储桶存在
 */
export async function ensureBucketExists() {
  try {
    const exists = await minioClient.bucketExists(BUCKET_NAME);
    if (!exists) {
      await minioClient.makeBucket(BUCKET_NAME, 'us-east-1');
      console.log(`Bucket '${BUCKET_NAME}' created successfully.`);
    }
  } catch (error) {
    console.error('Error ensuring bucket exists:', error);
  }
}

/**
 * 上传文件到 MinIO
 * @param fileBuffer 文件数据
 * @param fileName 文件名（包含扩展名）
 * @param mimeType 文件的 MIME 类型
 * @returns 文件的访问 URL
 */
export async function uploadFile(
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<string> {
  await ensureBucketExists();

  // 生成唯一文件名以防止冲突
  const uniqueFileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}-${fileName}`;

  try {
    await minioClient.putObject(
      BUCKET_NAME,
      uniqueFileName,
      fileBuffer,
      fileBuffer.length,
      { 'Content-Type': mimeType }
    );

    // 构建访问 URL。在开发环境中，我们假设通过 localhost:9000 访问
    // 实际生产环境应该配置 MINIO_PUBLIC_URL
    const baseUrl = process.env.MINIO_PUBLIC_URL || `http://${endpoint}:${port}`;
    return `${baseUrl}/${BUCKET_NAME}/${uniqueFileName}`;
  } catch (error) {
    console.error('Failed to upload to MinIO:', error);
    throw new Error('File upload failed');
  }
}
