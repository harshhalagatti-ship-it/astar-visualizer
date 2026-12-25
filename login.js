import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCu_2So9q32ks__e22oyjGSukAlHx8R7qE",
  authDomain: "astar-dsa-pbl.firebaseapp.com",
  projectId: "astar-dsa-pbl",
  storageBucket: "astar-dsa-pbl.firebasestorage.app",
  messagingSenderId: "566846169969",
  appId: "1:566846169969:web:0feb378805a5535fcfccd0",
  measurementId: "G-PHDM01KQWS"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const emailEl = document.getElementById("auth-email");
const passEl = document.getElementById("auth-password");
const statusEl = document.getElementById("auth-status");

// If already signed in, skip login screen
onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.replace("./index.html");
  }
});

document.getElementById("btn-signup").addEventListener("click", async () => {
  statusEl.textContent = "Creating account...";
  try {
    await createUserWithEmailAndPassword(auth, emailEl.value.trim(), passEl.value);
    window.location.replace("./index.html");
  } catch (err) {
    statusEl.textContent = err.message;
  }
});

document.getElementById("btn-login").addEventListener("click", async () => {
  statusEl.textContent = "Signing in...";
  try {
    await signInWithEmailAndPassword(auth, emailEl.value.trim(), passEl.value);
    window.location.replace("./index.html");
  } catch (err) {
    statusEl.textContent = err.message;
  }
});