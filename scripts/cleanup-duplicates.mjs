import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';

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

// Firebase Client Configuration
const firebaseConfig = {
  apiKey: "AIzaSyAGmtZwe8zxLCE_zsKbgrfmgn63MjeyS5o",
  authDomain: "diriyah-bb591.firebaseapp.com",
  projectId: "diriyah-bb591",
  storageBucket: "diriyah-bb591.firebasestorage.app",
  messagingSenderId: "717469898071",
  appId: "1:717469898071:web:b7fbd73cc864c9451c9a12",
  measurementId: "G-0N15EGEML1"
};

console.log('Initializing Firebase Client...');
const app = initializeApp(firebaseConfig);
const firestore = getFirestore(app);
const auth = getAuth(app);

console.log('Initializing Supabase client...');
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false }
});

function getStoragePath(url) {
  if (!url) return null;
  const parts = url.split('/public/library-files/');
  return parts.length > 1 ? parts[1] : null;
}

async function run() {
  try {
    console.log('Authenticating with Firebase Auth...');
    await signInWithEmailAndPassword(auth, 'azjoh1244@gmail.com', 'diriyah2026');
    console.log('Authenticated successfully!');

    console.log('Fetching all books from Firestore library collection...');
    const snap = await getDocs(collection(firestore, "library"));
    const allBooks = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    console.log(`Found ${allBooks.length} total books.`);

    // Group books by BOTH title and language (lang)
    const groups = {};
    for (const book of allBooks) {
      const normalizedTitle = (book.title || '').trim().toLowerCase().replace(/\s+/g, ' ');
      const normalizedLang = (book.lang || '').trim().toLowerCase();
      const groupKey = `${normalizedLang}:::${normalizedTitle}`;

      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(book);
    }

    const keptBooks = [];
    const duplicateBooks = [];

    for (const key in groups) {
      const group = groups[key];
      // Keep the first entry (usually the oldest or primary entry)
      keptBooks.push(group[0]);
      // The rest are marked as duplicates
      if (group.length > 1) {
        duplicateBooks.push(...group.slice(1));
        console.log(`Found ${group.length - 1} duplicates for key: "${key}"`);
      }
    }

    console.log(`\nItems to KEEP: ${keptBooks.length}`);
    console.log(`Items to DELETE (duplicates): ${duplicateBooks.length}`);

    if (duplicateBooks.length === 0) {
      console.log('No duplicates found. Database is clean!');
      process.exit(0);
    }

    // Build a Set of file paths that are referenced by the books we KEEP
    const keptPaths = new Set();
    for (const book of keptBooks) {
      const coverPath = getStoragePath(book.coverUrl);
      const pdfPath = getStoragePath(book.fileUrl);
      if (coverPath) keptPaths.add(coverPath);
      if (pdfPath) keptPaths.add(pdfPath);
    }

    console.log(`\nStarting cleanup process...`);

    for (const dup of duplicateBooks) {
      console.log(`\nProcessing duplicate: "${dup.title}" | lang: "${dup.lang}" (ID: ${dup.id})`);

      const coverPath = getStoragePath(dup.coverUrl);
      const pdfPath = getStoragePath(dup.fileUrl);
      
      const filesToDelete = [];
      if (coverPath && !keptPaths.has(coverPath)) {
        filesToDelete.push(coverPath);
      }
      if (pdfPath && !keptPaths.has(pdfPath)) {
        filesToDelete.push(pdfPath);
      }

      // 1. Delete files from Supabase Storage
      if (filesToDelete.length > 0) {
        console.log(`  Deleting files from Supabase Storage:`, filesToDelete);
        const { error: storageErr } = await supabase.storage
          .from('library-files')
          .remove(filesToDelete);

        if (storageErr) {
          console.warn(`  Warning: Failed to delete storage files: ${storageErr.message}`);
        } else {
          console.log(`  ✓ Successfully deleted storage files.`);
        }
      } else {
        console.log(`  No orphaned files to delete from Storage (files are shared or empty).`);
      }

      // 2. Delete document from Firestore
      try {
        await deleteDoc(doc(firestore, "library", dup.id));
        console.log(`  ✓ Successfully deleted Firestore library document.`);
      } catch (dbErr) {
        console.error(`  ✗ Error deleting Firestore document:`, dbErr.message);
      }
    }

    console.log('\n========================================');
    console.log('✓ DUPLICATE CLEANUP PROCESS COMPLETED!');
    console.log('========================================');
    process.exit(0);

  } catch (err) {
    console.error('Fatal error during cleanup process:', err.message);
    process.exit(1);
  }
}

run();
