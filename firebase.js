import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBTd1FRf9rysn6QEVlq4NESFl7FCDuRct4",
  authDomain: "sim-and-packages-management.firebaseapp.com",
  projectId: "sim-and-packages-management",
  storageBucket: "sim-and-packages-management.firebasestorage.app",
  messagingSenderId: "949368617161",
  appId: "1:949368617161:web:f9cc8ea4085c7305343518",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
