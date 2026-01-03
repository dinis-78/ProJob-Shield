/**
 * Secure Storage Utility
 * 
 * Provides secure file access using signed URLs instead of public URLs.
 * This ensures files in private buckets can only be accessed by authorized users.
 * 
 * SECURITY: Always use getSecureFileUrl() instead of getPublicUrl() for sensitive files.
 */

import { supabase, isDemoMode } from './supabase';

// Signed URL expiration times (in seconds)
const URL_EXPIRATION = {
  short: 60 * 5,        // 5 minutes - for immediate viewing
  medium: 60 * 60,      // 1 hour - for downloads
  long: 60 * 60 * 24,   // 24 hours - for sharing
} as const;

type ExpirationDuration = keyof typeof URL_EXPIRATION;

interface SecureUrlResult {
  url: string | null;
  error: string | null;
  expiresAt: Date | null;
}

interface UploadResult {
  path: string | null;
  url: string | null;
  error: string | null;
}

/**
 * Get a secure signed URL for a file in a private bucket
 * 
 * @param bucket - The storage bucket name
 * @param path - The file path within the bucket
 * @param duration - How long the URL should be valid (short, medium, long)
 * @returns Object with signed URL or error
 */
export async function getSecureFileUrl(
  bucket: string,
  path: string,
  duration: ExpirationDuration = 'short'
): Promise<SecureUrlResult> {
  if (isDemoMode) {
    return {
      url: '/placeholder.svg',
      error: null,
      expiresAt: new Date(Date.now() + URL_EXPIRATION[duration] * 1000),
    };
  }

  try {
    const expiresIn = URL_EXPIRATION[duration];
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn);

    if (error) {
      console.error(`Failed to create signed URL for ${bucket}/${path}:`, error);
      return {
        url: null,
        error: error.message,
        expiresAt: null,
      };
    }

    return {
      url: data.signedUrl,
      error: null,
      expiresAt: new Date(Date.now() + expiresIn * 1000),
    };
  } catch (err: any) {
    console.error('Storage error:', err);
    return {
      url: null,
      error: err.message,
      expiresAt: null,
    };
  }
}

/**
 * Get multiple secure signed URLs at once
 * 
 * @param bucket - The storage bucket name
 * @param paths - Array of file paths
 * @param duration - How long the URLs should be valid
 * @returns Array of signed URL results
 */
export async function getSecureFileUrls(
  bucket: string,
  paths: string[],
  duration: ExpirationDuration = 'short'
): Promise<SecureUrlResult[]> {
  if (isDemoMode) {
    return paths.map(() => ({
      url: '/placeholder.svg',
      error: null,
      expiresAt: new Date(Date.now() + URL_EXPIRATION[duration] * 1000),
    }));
  }

  try {
    const expiresIn = URL_EXPIRATION[duration];
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrls(paths, expiresIn);

    if (error) {
      console.error(`Failed to create signed URLs for ${bucket}:`, error);
      return paths.map(() => ({
        url: null,
        error: error.message,
        expiresAt: null,
      }));
    }

    return data.map((item) => ({
      url: item.signedUrl,
      error: item.error || null,
      expiresAt: new Date(Date.now() + expiresIn * 1000),
    }));
  } catch (err: any) {
    console.error('Storage error:', err);
    return paths.map(() => ({
      url: null,
      error: err.message,
      expiresAt: null,
    }));
  }
}

/**
 * Upload a file to a private bucket and get a signed URL
 * 
 * @param bucket - The storage bucket name
 * @param path - The desired file path
 * @param file - The file to upload
 * @param options - Upload options
 * @returns Object with file path and signed URL or error
 */
export async function uploadSecureFile(
  bucket: string,
  path: string,
  file: File | Blob,
  options?: {
    contentType?: string;
    upsert?: boolean;
    urlDuration?: ExpirationDuration;
  }
): Promise<UploadResult> {
  if (isDemoMode) {
    return {
      path: `demo/${path}`,
      url: '/placeholder.svg',
      error: null,
    };
  }

  try {
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        contentType: options?.contentType,
        upsert: options?.upsert ?? false,
      });

    if (uploadError) {
      console.error(`Failed to upload to ${bucket}/${path}:`, uploadError);
      return {
        path: null,
        url: null,
        error: uploadError.message,
      };
    }

    // Get signed URL for the uploaded file
    const urlResult = await getSecureFileUrl(
      bucket,
      uploadData.path,
      options?.urlDuration ?? 'short'
    );

    return {
      path: uploadData.path,
      url: urlResult.url,
      error: urlResult.error,
    };
  } catch (err: any) {
    console.error('Upload error:', err);
    return {
      path: null,
      url: null,
      error: err.message,
    };
  }
}

/**
 * Delete a file from storage
 * 
 * @param bucket - The storage bucket name
 * @param paths - File path(s) to delete
 * @returns Success status and any error
 */
export async function deleteFile(
  bucket: string,
  paths: string | string[]
): Promise<{ success: boolean; error: string | null }> {
  if (isDemoMode) {
    return { success: true, error: null };
  }

  try {
    const pathArray = Array.isArray(paths) ? paths : [paths];
    
    const { error } = await supabase.storage
      .from(bucket)
      .remove(pathArray);

    if (error) {
      console.error(`Failed to delete from ${bucket}:`, error);
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err: any) {
    console.error('Delete error:', err);
    return { success: false, error: err.message };
  }
}

/**
 * List files in a bucket folder
 * 
 * @param bucket - The storage bucket name
 * @param folder - The folder path to list
 * @param options - List options
 * @returns Array of file objects or error
 */
export async function listFiles(
  bucket: string,
  folder: string,
  options?: {
    limit?: number;
    offset?: number;
    sortBy?: { column: string; order: 'asc' | 'desc' };
  }
): Promise<{ files: any[]; error: string | null }> {
  if (isDemoMode) {
    return { files: [], error: null };
  }

  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(folder, {
        limit: options?.limit ?? 100,
        offset: options?.offset ?? 0,
        sortBy: options?.sortBy ?? { column: 'created_at', order: 'desc' },
      });

    if (error) {
      console.error(`Failed to list files in ${bucket}/${folder}:`, error);
      return { files: [], error: error.message };
    }

    return { files: data || [], error: null };
  } catch (err: any) {
    console.error('List error:', err);
    return { files: [], error: err.message };
  }
}

// ============================================
// BUCKET-SPECIFIC HELPERS
// ============================================

/**
 * Get secure URL for a proof file
 */
export async function getProofFileUrl(
  path: string,
  duration: ExpirationDuration = 'medium'
): Promise<SecureUrlResult> {
  return getSecureFileUrl('proof-files', path, duration);
}

/**
 * Upload a proof file securely
 */
export async function uploadProofFile(
  userId: string,
  jobId: string,
  file: File,
  options?: { upsert?: boolean }
): Promise<UploadResult> {
  const timestamp = Date.now();
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const path = `${userId}/${jobId}/${timestamp}-${sanitizedName}`;
  
  return uploadSecureFile('proof-files', path, file, {
    contentType: file.type,
    upsert: options?.upsert,
    urlDuration: 'medium',
  });
}

/**
 * Get secure URL for a chat attachment
 */
export async function getChatAttachmentUrl(
  path: string,
  duration: ExpirationDuration = 'short'
): Promise<SecureUrlResult> {
  return getSecureFileUrl('chat-attachments', path, duration);
}

/**
 * Upload a chat attachment securely
 */
export async function uploadChatAttachment(
  jobId: string,
  file: File | Blob,
  fileName?: string
): Promise<UploadResult> {
  const timestamp = Date.now();
  const name = fileName || (file instanceof File ? file.name : 'attachment');
  const sanitizedName = name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const path = `${jobId}/${timestamp}-${sanitizedName}`;
  
  return uploadSecureFile('chat-attachments', path, file, {
    contentType: file instanceof File ? file.type : 'application/octet-stream',
    urlDuration: 'short',
  });
}

/**
 * Get secure URL for an avatar (avatars can remain public, but this provides consistency)
 */
export async function getAvatarUrl(path: string): Promise<string> {
  if (isDemoMode) {
    return '/placeholder.svg';
  }
  
  // Avatars bucket is typically public, so we can use public URL
  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Upload an avatar
 */
export async function uploadAvatar(
  userId: string,
  file: File
): Promise<UploadResult> {
  const timestamp = Date.now();
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${userId}/${timestamp}.${ext}`;
  
  if (isDemoMode) {
    return {
      path: `demo/${path}`,
      url: '/placeholder.svg',
      error: null,
    };
  }

  try {
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(path, file, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      return { path: null, url: null, error: uploadError.message };
    }

    const { data: urlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(uploadData.path);

    return {
      path: uploadData.path,
      url: urlData.publicUrl,
      error: null,
    };
  } catch (err: any) {
    return { path: null, url: null, error: err.message };
  }
}

export default {
  getSecureFileUrl,
  getSecureFileUrls,
  uploadSecureFile,
  deleteFile,
  listFiles,
  getProofFileUrl,
  uploadProofFile,
  getChatAttachmentUrl,
  uploadChatAttachment,
  getAvatarUrl,
  uploadAvatar,
};
