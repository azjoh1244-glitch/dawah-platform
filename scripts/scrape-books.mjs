import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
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

// 1. Firebase client configuration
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

const LANGUAGE_NAMES = {
  ar: { nameAr: 'العربية', nameEn: 'Arabic' },
  en: { nameAr: 'English', nameEn: 'English' },
  ur: { nameAr: 'الأوردو', nameEn: 'Urdu' },
  id: { nameAr: 'الإندونيسية', nameEn: 'Indonesian' },
  hi: { nameAr: 'الهندية', nameEn: 'Hindi' },
  bn: { nameAr: 'البنغالية', nameEn: 'Bengali' },
  sw: { nameAr: 'السواحيلية', nameEn: 'Swahili' },
  ha: { nameAr: 'الهوسا', nameEn: 'Hausa' },
  uz: { nameAr: 'الأوزبكية', nameEn: 'Uzbek' },
  fr: { nameAr: 'الفرنسية', nameEn: 'French' },
  ru: { nameAr: 'الروسية', nameEn: 'Russian' },
  fa: { nameAr: 'الفارسية', nameEn: 'Persian' },
  tr: { nameAr: 'التركية', nameEn: 'Turkish' },
  tl: { nameAr: 'الفلبينية (Tagalog)', nameEn: 'Filipino' },
  fil: { nameAr: 'الفلبينية (Tagalog)', nameEn: 'Filipino' },
  ms: { nameAr: 'الملايوية', nameEn: 'Malay' },
  zh: { nameAr: 'الصينية', nameEn: 'Chinese' },
  de: { nameAr: 'الألمانية', nameEn: 'German' },
  es: { nameAr: 'الإسبانية', nameEn: 'Spanish' },
  it: { nameAr: 'الإيطالية', nameEn: 'Italian' },
  ne: { nameAr: 'النيبالية', nameEn: 'Nepali' },
  te: { nameAr: 'التيلوغو', nameEn: 'Telugu' }
};

// Target languages to fetch
const TARGET_LANGS = ['ar', 'en', 'ur', 'tl', 'fr', 'id', 'sw'];

const GENERAL_SUBCAT_IDS = {
  ar: '58565',
  en: '58573',
  fr: '58581',
  id: '58589',
  ur: '58597',
  sw: '58789',
  tl: '58805'
};

function parseBooksFromHtml(html, lang) {
  const blocks = html.split('class="col content-item ');
  blocks.shift(); // remove header part
  
  const books = [];
  for (const block of blocks) {
    // Find PDF
    const pdfMatch = block.match(/href="(https:\/\/risala\.prh\.gov\.sa\/storage\/contents\/[^"]+\.pdf)"/i);
    const pdfUrl = pdfMatch ? pdfMatch[1] : null;
    
    // Find Cover
    const coverMatch = block.match(/src="(https:\/\/risala\.prh\.gov\.sa\/storage\/(?:contents|content_images)\/[^"]+\.(?:png|jpg|jpeg|gif|webp|svg))"/i);
    const coverUrl = coverMatch ? coverMatch[1] : null;
    
    // Find Title
    const titleMatch = block.match(/<a style="color: black; text-decoration: none;"[^>]*>\s*([\s\S]*?)\s*<\/a>/i);
    const title = titleMatch ? titleMatch[1].trim().replace(/\s+/g, ' ') : null;
    
    // Find Description
    const descMatch = block.match(/<p class="title_secondary[^>]*>\s*([\s\S]*?)\s*<\/p>/i);
    const desc = descMatch ? descMatch[1].trim().replace(/\s+/g, ' ') : null;
    
    if (pdfUrl && coverUrl && title) {
      books.push({
        title,
        desc: desc || '',
        pdfUrl,
        coverUrl,
        lang
      });
    }
  }
  return books;
}

async function downloadToBuffer(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch file: ${url} (HTTP ${response.status})`);
  }
  return Buffer.from(await response.arrayBuffer());
}

async function run() {
  try {
    console.log('Authenticating with Firebase Auth to get permission...');
    await signInWithEmailAndPassword(auth, 'azjoh1244@gmail.com', 'diriyah2026');
    console.log('Authenticated successfully!');

    for (const lang of TARGET_LANGS) {
      const categoriesToFetch = [
        {
          name: 'new_muslim',
          url: `https://risala.prh.gov.sa/${lang}/main-content`,
          isNewMuslim: true
        },
        {
          name: 'general',
          url: `https://risala.prh.gov.sa/${lang}/main-content?sub_cat_id=${GENERAL_SUBCAT_IDS[lang]}`,
          isNewMuslim: false
        }
      ];

      for (const cat of categoriesToFetch) {
        console.log(`\n========================================`);
        console.log(`Fetching books for language: "${lang}" | Category: "${cat.name}"...`);
        
        try {
          const response = await fetch(cat.url);
          if (!response.ok) {
            console.warn(`Warning: Could not fetch page for "${lang}" (${cat.name}): HTTP ${response.status}`);
            continue;
          }

          const html = await response.text();
          const scraped = parseBooksFromHtml(html, lang);
          console.log(`Found ${scraped.length} books.`);

          // Process up to 3 books per language/category to keep seeding quick
          const booksToProcess = scraped.slice(0, 3);
          
          for (const book of booksToProcess) {
            console.log(`\nProcessing book: "${book.title}"`);
            
            try {
              // Deduplication Check: verify BOTH title and language (using exact Firestore field name 'lang')
              const q = query(
                collection(firestore, "library"),
                where("title", "==", book.title),
                where("lang", "==", book.lang)
              );
              const querySnapshot = await getDocs(q);
              if (!querySnapshot.empty) {
                console.log(`Book "${book.title}" in lang "${book.lang}" already exists in database. Skipping.`);
                continue;
              }

              // Check & register language document in Firestore
              const langDocRef = doc(firestore, "languages", book.lang);
              const langSnap = await getDoc(langDocRef);
              if (!langSnap.exists()) {
                console.log(`Language "${book.lang}" is not registered. Registering now...`);
                const names = LANGUAGE_NAMES[book.lang] || { 
                  nameAr: `لغة (${book.lang})`, 
                  nameEn: `Language (${book.lang})` 
                };
                await setDoc(langDocRef, { code: book.lang, ...names });
                console.log(`Registered language "${book.lang}" successfully.`);
              }

              // Download and upload files
              const coverBasename = path.basename(book.coverUrl.split('?')[0]);
              const pdfBasename = path.basename(book.pdfUrl.split('?')[0]);

              const coverFilename = `${Date.now()}_${coverBasename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
              const pdfFilename = `${Date.now()}_${pdfBasename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

              console.log(`Downloading cover: ${book.coverUrl}`);
              const coverBuffer = await downloadToBuffer(book.coverUrl);
              
              console.log(`Downloading PDF: ${book.pdfUrl}`);
              const pdfBuffer = await downloadToBuffer(book.pdfUrl);

              console.log(`Uploading cover to Supabase bucket (library-files)...`);
              const coverPath = `covers/${coverFilename}`;
              const { error: coverErr } = await supabase.storage
                .from('library-files')
                .upload(coverPath, coverBuffer, {
                  contentType: 'image/png',
                  cacheControl: '3600',
                  upsert: false
                });

              if (coverErr) throw new Error(`Cover upload failed: ${coverErr.message}`);

              console.log(`Uploading PDF to Supabase bucket (library-files)...`);
              const pdfPath = `books/${pdfFilename}`;
              const { error: pdfErr } = await supabase.storage
                .from('library-files')
                .upload(pdfPath, pdfBuffer, {
                  contentType: 'application/pdf',
                  cacheControl: '3600',
                  upsert: false
                });

              if (pdfErr) throw new Error(`PDF upload failed: ${pdfErr.message}`);

              const coverPublicUrl = supabase.storage.from('library-files').getPublicUrl(coverPath).data.publicUrl;
              const pdfPublicUrl = supabase.storage.from('library-files').getPublicUrl(pdfPath).data.publicUrl;

              // Save metadata in Firestore
              const bookId = `scraped-${book.lang}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
              const metadata = {
                id: bookId,
                title: book.title,
                titleEn: book.title, // Scraped titles
                author: book.lang === 'ar' ? 'رئاسة الشؤون الدينية بالحرمين' : 'Haramain Religious Affairs',
                authorEn: 'Haramain Religious Affairs',
                lang: book.lang,
                type: 'book',
                isNewMuslim: cat.isNewMuslim,
                category: cat.name,
                fileUrl: pdfPublicUrl,
                coverUrl: coverPublicUrl
              };

              await setDoc(doc(firestore, "library", bookId), metadata);
              console.log(`✓ Seeded book metadata successfully!`);

            } catch (bookErr) {
              console.error(`✗ Error processing book "${book.title}":`, bookErr.message);
            }
          }

        } catch (catErr) {
          console.error(`Error loading page for cat "${cat.name}" in lang "${lang}":`, catErr.message);
        }
      }
    }

    console.log('\n========================================');
    console.log('✓ SCRAPING AND SEEDING PROCESS COMPLETED!');
    console.log('========================================');
    process.exit(0);

  } catch (err) {
    console.error('Fatal error during scraping process:', err.message);
    process.exit(1);
  }
}

run();
