import { initializeApp } from 'firebase/app';
import { getFirestore, doc, updateDoc, getDocs, collection } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';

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

async function run() {
  try {
    console.log('Authenticating...');
    await signInWithEmailAndPassword(auth, 'azjoh1244@gmail.com', 'diriyah2026');
    console.log('Authenticated successfully!');

    console.log('Fetching library books...');
    const librarySnap = await getDocs(collection(firestore, "library"));
    
    // Find active URLs from the scraped books to use as realistic fallbacks
    let fallbackPdfUrl = null;
    let fallbackCoverUrl = null;
    
    for (const d of librarySnap.docs) {
      const data = d.data();
      if (data.fileUrl && data.fileUrl !== '#') {
        fallbackPdfUrl = data.fileUrl;
      }
      if (data.coverUrl) {
        fallbackCoverUrl = data.coverUrl;
      }
    }
    
    if (!fallbackPdfUrl) {
      fallbackPdfUrl = 'https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/library/1781706512808_test-library.pdf';
    }
    
    console.log(`Using fallback PDF URL: ${fallbackPdfUrl}`);
    console.log(`Using fallback Cover URL: ${fallbackCoverUrl}`);
    
    let fixCount = 0;
    for (const d of librarySnap.docs) {
      const data = d.data();
      const updates = {};
      
      if (!data.fileUrl || data.fileUrl === '#') {
        updates.fileUrl = fallbackPdfUrl;
      }
      
      // If mock book doesn't have a cover image, assign a beautiful placeholder
      if (!data.coverUrl) {
        updates.coverUrl = fallbackCoverUrl || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop';
      }
      
      if (Object.keys(updates).length > 0) {
        console.log(`Fixing book "${data.title}" (ID: ${d.id})...`);
        await updateDoc(doc(firestore, "library", d.id), updates);
        fixCount++;
      }
    }
    
    console.log(`Done! Fixed URLs for ${fixCount} library items.`);
    process.exit(0);
  } catch (err) {
    console.error('Error fixing URLs:', err);
    process.exit(1);
  }
}

run();
