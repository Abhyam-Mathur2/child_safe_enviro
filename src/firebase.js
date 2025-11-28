import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDxr01j-y6xzMcbuiwDAGs-uiX8Rkw_xuo",
  authDomain: "childsafe-84060.firebaseapp.com",
  projectId: "childsafe-84060",
  storageBucket: "childsafe-84060.firebasestorage.app",
  messagingSenderId: "1048086018424",
  appId: "1:1048086018424:web:e533421963b8e70bf6708d",
  measurementId: "G-W92CTM9D8Y",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app); 
