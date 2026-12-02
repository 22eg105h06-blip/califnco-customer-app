import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAQpsvo7SR0zXhU7g1-OgKTGqD-41ZhDKY",
  authDomain: "califnco-water-a8220.firebaseapp.com",
  projectId: "califnco-water-a8220",
  storageBucket: "califnco-water-a8220.firebasestorage.app",
  messagingSenderId: "583221368888",
  appId: "1:583221368888:web:4487de9520f0685247aecd",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);