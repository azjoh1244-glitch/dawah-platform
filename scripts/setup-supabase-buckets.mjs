import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

// Setup paths
const envPath = path.resolve(process.cwd(), '.env.local');

console.log(`Loading environment from ${envPath}...`);
if (!fs.existsSync(envPath)) {
  console.error(`Error: .env.local file not found at ${envPath}`);
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf8');

const getEnvVar = (name) => {
  const match = envContent.match(new RegExp(`^${name}=(.*)$`, 'm'));
  return match ? match[1].trim() : null;
};

const supabaseUrl = getEnvVar('NEXT_PUBLIC_SUPABASE_URL');
const supabaseServiceKey = getEnvVar('SUPABASE_SERVICE_ROLE_KEY');

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Error: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not found in .env.local");
  process.exit(1);
}

console.log(`Supabase URL: ${supabaseUrl}`);
console.log(`Initializing client with service_role key...`);

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false }
});

const TARGET_BUCKETS = ['news-media', 'transparency-docs', 'library-files'];

async function run() {
  try {
    console.log('Fetching existing buckets...');
    const { data: existingBuckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
      throw new Error(`Failed to list buckets: ${listError.message}`);
    }

    const existingNames = existingBuckets.map(b => b.id);
    console.log('Existing buckets:', existingNames);

    for (const bucketName of TARGET_BUCKETS) {
      if (existingNames.includes(bucketName)) {
        console.log(`Bucket "${bucketName}" already exists. Ensuring it is public...`);
        const { error: updateError } = await supabase.storage.updateBucket(bucketName, {
          public: true,
          fileSizeLimit: 52428800 // 50MB
        });
        if (updateError) {
          console.warn(`Warning: Could not update bucket "${bucketName}" settings:`, updateError.message);
        } else {
          console.log(`Bucket "${bucketName}" updated successfully.`);
        }
      } else {
        console.log(`Creating bucket "${bucketName}" (public: true)...`);
        const { data, error: createError } = await supabase.storage.createBucket(bucketName, {
          public: true,
          fileSizeLimit: 52428800 // 50MB
        });
        
        if (createError) {
          console.error(`Error creating bucket "${bucketName}":`, createError.message);
        } else {
          console.log(`Bucket "${bucketName}" created successfully.`);
        }
      }
    }
    
    console.log('Setup completed successfully!');
  } catch (err) {
    console.error('Setup failed with error:', err);
    process.exit(1);
  }
}

run();
