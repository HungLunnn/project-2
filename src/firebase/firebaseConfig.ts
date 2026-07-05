import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC4TnH2HPz9HJdaW7SdT2Zl3Os4ttWcGGA",
  authDomain: "watering-project-3f0a0.firebaseapp.com",
  databaseURL: "https://watering-project-3f0a0-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "watering-project-3f0a0",
  storageBucket: "watering-project-3f0a0.firebasestorage.app",
  messagingSenderId: "26637748229",
  appId: "1:26637748229:web:33ff7b03b314f58f38b46c",
  measurementId: "G-MFLFKCL76P"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);