import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCcbvljPC-i9KT1uNrlOxbYS_HXFCbU9ZE",
  authDomain: "oyinlar-72e93.firebaseapp.com",
  projectId: "oyinlar-72e93",
  storageBucket: "oyinlar-72e93.firebasestorage.app",
  messagingSenderId: "672527263055",
  appId: "1:672527263055:web:d4f6415512f04eba94513a",
  measurementId: "G-Y9QWN10VRJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export default app;
