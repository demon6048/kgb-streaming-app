// ==========================================
// CONEXIÓN FIREBASE CLOUD - KGB STREAMING PANEL
// ==========================================
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: "AIzaSyDcV-2XkCxdix7i2HFLj1KIEFqFFMiJx68",
  authDomain: "kgbstreamingpanel.firebaseapp.com",
  projectId: "kgbstreamingpanel",
  storageBucket: "kgbstreamingpanel.firebasestorage.app",
  messagingSenderId: "220087750999",
  appId: "1:220087750999:web:3b18708e7b55059a866e12"
};

export const firebaseApp = initializeApp(firebaseConfig);

// Inicializamos Firestore con caché persistente offline y soporte multipestaña.
// Si el navegador está en modo incógnito restringido, cae con seguridad a getFirestore().
let dbInstance;
try {
  dbInstance = initializeFirestore(firebaseApp, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager()
    })
  });
} catch (err) {
  dbInstance = getFirestore(firebaseApp);
}

export const db = dbInstance;
