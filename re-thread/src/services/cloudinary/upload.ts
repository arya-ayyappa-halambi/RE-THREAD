/**
 * Cloudinary Secure Image Uploader for RE-Thread
 * Uploads garment photos directly to Cloudinary and returns permanent CDN URLs.
 */

async function sha1Hex(str: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(str);
    const hashBuffer = await window.crypto.subtle.digest('SHA-1', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return '';
}

export interface CloudinaryUploadOptions {
  folder?: string;
  autoFormatAndCrop?: boolean;
}

export const isCloudinaryConfigured = Boolean(
  typeof window !== 'undefined' &&
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME &&
  import.meta.env.VITE_CLOUDINARY_API_KEY &&
  import.meta.env.VITE_CLOUDINARY_API_SECRET
);

/**
 * Uploads a file (File, Blob, or base64) directly to Cloudinary.
 * Returns the permanent HTTPS CDN URL.
 */
export async function uploadToCloudinary(
  fileOrBlob: File | Blob | string,
  options?: CloudinaryUploadOptions
): Promise<string> {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const apiKey = import.meta.env.VITE_CLOUDINARY_API_KEY;
  const apiSecret = import.meta.env.VITE_CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    if (typeof fileOrBlob === 'string') return fileOrBlob;
    return URL.createObjectURL(fileOrBlob);
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = options?.folder || 're-thread/listings';

  // Cloudinary signature parameters must be sorted alphabetically
  const strToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = await sha1Hex(strToSign);

  const formData = new FormData();
  formData.append('file', fileOrBlob);
  formData.append('api_key', apiKey);
  formData.append('timestamp', timestamp.toString());
  formData.append('folder', folder);
  formData.append('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error?.message || 'Failed to upload image to Cloudinary');
  }

  const data = await res.json();
  let secureUrl: string = data.secure_url;

  // Optionally inject auto-crop 3:4 and auto-format/quality transformations
  if (options?.autoFormatAndCrop !== false && secureUrl.includes('/image/upload/')) {
    secureUrl = secureUrl.replace(
      '/image/upload/',
      '/image/upload/f_auto,q_auto,c_fill,ar_3:4,g_auto/'
    );
  }

  return secureUrl;
}
