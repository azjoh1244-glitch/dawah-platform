import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[Supabase] Missing environment variables: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. File uploads will not work.'
  );
}

// Singleton client – reused across the app
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co', 
  supabaseAnonKey || 'placeholder-key'
);

/**
 * Upload a file to Supabase Storage.
 *
 * @param {File}     file        - The File object from an <input type="file">.
 * @param {string}   bucket      - The Supabase Storage bucket name (e.g. "diriyah-media").
 * @param {string}   folder      - Folder path inside the bucket (e.g. "news", "library", "board", "documents").
 * @param {Function} onProgress  - Optional callback(percent: number) for upload progress simulation.
 * @returns {Promise<string>}    - Public URL of the uploaded file.
 */
export async function uploadFileToSupabase(file, bucket, folder, onProgress) {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase credentials are not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.');
  }

  // Build a unique file path: folder/timestamp_filename
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `${folder}/${Date.now()}_${safeName}`;

  // Supabase JS v2 does not support native upload progress yet,
  // so we simulate it with a quick 50% tick before the upload resolves.
  if (onProgress) onProgress(10);

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    throw new Error(`Supabase Storage upload failed: ${error.message}`);
  }

  if (onProgress) onProgress(90);

  // Get the public URL
  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);

  if (onProgress) onProgress(100);

  return urlData.publicUrl;
}
