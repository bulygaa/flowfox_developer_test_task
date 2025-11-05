/**
 * Helper functions for Supabase Storage operations
 */

import { createAdminClient } from './supabase';

const BUCKET_NAME = 'creatives-images';

/**
 * Ensures the storage bucket exists and is public
 */
export async function ensureBucketExists(): Promise<void> {
  const supabase = createAdminClient();
  
  // Check if bucket exists
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  
  if (listError) {
    throw new Error(`Failed to list buckets: ${listError.message}`);
  }
  
  const bucketExists = buckets?.some(b => b.name === BUCKET_NAME);
  
  if (!bucketExists) {
    // Create bucket if it doesn't exist
    const { error: createError } = await supabase.storage.createBucket(BUCKET_NAME, {
      public: true,
      fileSizeLimit: 10485760, // 10MB
      allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    });
    
    if (createError) {
      throw new Error(`Failed to create bucket: ${createError.message}`);
    }
  }
}

/**
 * Downloads an image from a URL and uploads it to Supabase Storage
 * @param imageUrl - The temporary URL from OpenAI
 * @param imageId - Unique identifier for the image (used as filename)
 * @returns The public URL of the uploaded image
 */
export async function uploadImageToStorage(
  imageUrl: string,
  imageId: string
): Promise<string> {
  const supabase = createAdminClient();
  
  // Ensure bucket exists
  await ensureBucketExists();
  
  // Download image from OpenAI URL
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Failed to download image: ${response.statusText}`);
  }
  
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  
  // Determine file extension from Content-Type or default to png
  const contentType = response.headers.get('content-type') || 'image/png';
  const extension = contentType.includes('png') ? 'png' : 
                   contentType.includes('jpeg') || contentType.includes('jpg') ? 'jpg' : 
                   'png';
  
  const fileName = `${imageId}.${extension}`;
  const filePath = `campaigns/${fileName}`;
  
  // Upload to Supabase Storage
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, buffer, {
      contentType,
      upsert: true, // Replace if exists
    });
  
  if (error) {
    throw new Error(`Failed to upload image: ${error.message}`);
  }
  
  // Get public URL
  const { data: urlData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath);
  
  if (!urlData?.publicUrl) {
    throw new Error('Failed to get public URL for uploaded image');
  }
  
  return urlData.publicUrl;
}

