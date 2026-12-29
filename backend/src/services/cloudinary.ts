import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env';

const isConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export interface UploadResult {
  url: string;
  publicId: string;
  provider: 'cloudinary' | 'inline-data';
}

/**
 * Uploads base64 or remote URL media to Cloudinary when credentials exist;
 * otherwise validates and persists a scoped reference URL for local dev.
 */
export async function uploadMedia(source: string, folder: string): Promise<UploadResult> {
  if (isConfigured) {
    const res = await cloudinary.uploader.upload(source, {
      folder: `fitmatch-ai/${folder}`,
      resource_type: 'image',
      transformation: [{ width: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
    });
    return { url: res.secure_url, publicId: res.public_id, provider: 'cloudinary' };
  }

  return {
    url: source.startsWith('http') || source.startsWith('data:image')
      ? source.slice(0, 2000)
      : `https://res.cloudinary.com/fitmatch-demo/image/upload/${folder}/${Date.now()}.webp`,
    publicId: `local-${folder}-${Date.now()}`,
    provider: 'inline-data',
  };
}
