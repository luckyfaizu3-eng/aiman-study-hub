import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA1XtAplSe3wrnQp25WYkn-qfYDoGos7Wk",
  authDomain: "aiman-studies.firebaseapp.com",
  projectId: "aiman-studies",
  storageBucket: "aiman-studies.firebasestorage.app",
  messagingSenderId: "112221641464",
  appId: "1:112221641464:web:836da46033edae51beb90d"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();