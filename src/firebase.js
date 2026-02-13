import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBxX-SrNOb4bAOr2O02oEzK3tRNySmEE94",
  authDomain: "childsafe-15b8a.firebaseapp.com",
  projectId: "childsafe-15b8a",
  storageBucket: "childsafe-15b8a.firebasestorage.app",
  messagingSenderId: "683680448850",
  appId: "1:683680448850:web:4382670b44afb2ac093a8b",
  measurementId: "G-02L0DMD38N"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);
export { analytics };
