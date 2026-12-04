import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB_YNEKjwAyZ6To20PTRVv2nn0HX0vYUy0",
  authDomain: "lottery-b6d12.firebaseapp.com",
  projectId: "lottery-b6d12",
  storageBucket: "lottery-b6d12.firebasestorage.app",
  messagingSenderId: "1081690658562",
  appId: "1:1081690658562:web:ba384ca7db47b3f3a0941b",
  measurementId: "G-RYG8YEGFBP"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);