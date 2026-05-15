import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCcbvljPC-i9KT1uNrlOxbYS_HXFCbU9ZE",
  authDomain: "oyinlar-72e93.firebaseapp.com",
  projectId: "oyinlar-72e93",
  storageBucket: "oyinlar-72e93.firebasestorage.app",
  messagingSenderId: "672527263055",
  appId: "1:672527263055:web:869e17483d42345894513a",
  measurementId: "G-4CT19TDT4F"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);

export default app;
