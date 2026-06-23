import fs from 'fs';
import path from 'path';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDocs, collection, updateDoc, deleteDoc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';

// Firebase client configuration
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

    // 1. Delete "fil" from languages and upsert "tl"
    console.log('Updating languages collection...');
    const filLangRef = doc(firestore, "languages", "fil");
    await deleteDoc(filLangRef);
    console.log('Deleted language "fil" reference.');

    const tlLangRef = doc(firestore, "languages", "tl");
    await setDoc(tlLangRef, {
      code: "tl",
      nameAr: "الفلبينية (Tagalog)",
      nameEn: "Filipino"
    });
    console.log('Upserted language "tl" reference.');

    // 2. Scan library collection for lang: "fil" and update to "tl"
    console.log('Scanning library items for language "fil"...');
    const librarySnap = await getDocs(collection(firestore, "library"));
    let updatedCount = 0;
    
    for (const d of librarySnap.docs) {
      const data = d.data();
      if (data.lang === "fil") {
        console.log(`Updating book "${data.title}" (ID: ${d.id}) to lang "tl"...`);
        await updateDoc(doc(firestore, "library", d.id), { lang: "tl" });
        updatedCount++;
      }
    }
    console.log(`Updated ${updatedCount} books from "fil" to "tl".`);
    
    console.log('Cleanup completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error during cleanup:', err);
    process.exit(1);
  }
}

run();
