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

    console.log('Fetching transparency documents...');
    const docsSnap = await getDocs(collection(firestore, "documents"));
    
    const validDocUrl = 'https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/transparency-docs/documents/1781706513174_test-doc.pdf';
    
    let fixCount = 0;
    for (const d of docsSnap.docs) {
      const data = d.data();
      if (!data.fileUrl || data.fileUrl === '#') {
        console.log(`Fixing document "${data.title}" (ID: ${d.id})...`);
        await updateDoc(doc(firestore, "documents", d.id), { fileUrl: validDocUrl });
        fixCount++;
      }
    }
    
    console.log(`Done! Fixed URLs for ${fixCount} transparency documents.`);
    process.exit(0);
  } catch (err) {
    console.error('Error fixing URLs:', err);
    process.exit(1);
  }
}

run();
