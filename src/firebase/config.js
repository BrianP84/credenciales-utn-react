import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AlzaSyCoaX6L0SEHMfQBfbxBDYZivoFYhf1Afk8",
  authDomain: "asistenciautn-a61f8.firebaseapp.com",
  projectId: "asistenciautn-a61f8",
  storageBucket: "asistenciautn-a61f8.firebasestorage.app",
  messagingSenderId: "813249116802",
  appId: "1:813249116802:web:35c73740597e2d477dd29b"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);