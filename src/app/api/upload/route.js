import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const BUCKET_MAP = {
  news: 'news-media',
  board: 'news-media',
  library: 'library-files',
  documents: 'transparency-docs',
};

// هذا الملف يعمل على السيرفر فقط – المفتاح السري لا يصل للمتصفح أبداً
function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error('Supabase server credentials are not configured.');
  }

  return createClient(url, key, {
    auth: { persistSession: false },
  });
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folder = formData.get('folder') || 'misc';

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const bucket = BUCKET_MAP[folder] || 'news-media';

    // تحويل الملف إلى Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // بناء مسار فريد داخل الـ bucket
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${folder}/${Date.now()}_${safeName}`;

    const supabase = getAdminClient();

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, buffer, {
        contentType: file.type || 'application/octet-stream',
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('[upload/route] Supabase error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // الحصول على الرابط العام
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return NextResponse.json({ url: urlData.publicUrl }, { status: 200 });
  } catch (err) {
    console.error('[upload/route] Unexpected error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
