"use client";

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import firebaseConfig from "./firebase-config.json";

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
