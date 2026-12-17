import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

// Foto su Cloudflare R2 (compatibile S3). Attivo solo se R2_BUCKET è impostato.
export const r2Attivo = () => Boolean(process.env.R2_BUCKET)
let client: S3Client | undefined
export async function caricaSuR2(nome: string, corpo: Buffer) {
  client ??= new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID || '', secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '' },
  })
  await client.send(new PutObjectCommand({ Bucket: process.env.R2_BUCKET, Key: nome, Body: corpo, ContentType: 'image/webp', CacheControl: 'public, max-age=31536000, immutable' }))
}
export const urlPubblicoR2 = (nome: string) => `${(process.env.R2_PUBLIC_URL || '').replace(/\/$/, '')}/${nome}`
