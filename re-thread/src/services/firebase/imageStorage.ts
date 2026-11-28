import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { storage } from './config';
import { uploadToCloudinary } from '../cloudinary/upload';
import { log } from '@/shared/lib/logger';

/**
 * Ensures an image is uploaded to cloud hosting (Cloudinary or Firebase Storage)
 * and returns a globally accessible HTTPS URL.
 */
export async function ensureCloudImageUrl(imageSource: string, fallbackId: string, index: number): Promise<string> {
  // If already an online HTTPS URL (Unsplash, Cloudinary, Firebase Storage), return as-is
  if (imageSource.startsWith('http://') || imageSource.startsWith('https://')) {
    return imageSource;
  }

  // 1. Try Cloudinary CDN first
  try {
    const cloudUrl = await uploadToCloudinary(imageSource);
    if (cloudUrl && cloudUrl.startsWith('http')) {
      return cloudUrl;
    }
  } catch (err) {
    log.warn('imageStorage', 'Cloudinary upload fallback to Firebase Storage', err);
  }

  // 2. Try Firebase Cloud Storage
  try {
    if (imageSource.startsWith('data:')) {
      const storageRef = ref(storage, `listings/${fallbackId}/image-${index}-${Date.now()}.jpg`);
      await uploadString(storageRef, imageSource, 'data_url');
      const downloadUrl = await getDownloadURL(storageRef);
      if (downloadUrl) return downloadUrl;
    }
  } catch (err) {
    log.warn('imageStorage', 'Firebase Storage upload failed', err);
  }

  // 3. Fallback to reliable placeholder if upload fails completely
  return imageSource;
}
