// Connexion au projet Firebase « yayyo-b441f » (application Web « Yayou Kids »).
// Ces valeurs sont publiques par nature (elles partent dans chaque navigateur) : la sécurité
// vient des règles Firestore (firestore.rules), pas du secret de ces clés.
export const firebaseConfig = {
  apiKey: 'AIzaSyB9FHX9baTTpCvVsyRCZd4w9kRQcX7UimU',
  authDomain: 'yayyo-b441f.firebaseapp.com',
  projectId: 'yayyo-b441f',
  storageBucket: 'yayyo-b441f.firebasestorage.app',
  messagingSenderId: '949627021850',
  appId: '1:949627021850:web:f9ee69a70caf4f9b177fa3',
};

/** false tant que la clé de l'application Web n'est pas renseignée */
export const firebaseReady = Boolean(firebaseConfig.apiKey && firebaseConfig.appId);
