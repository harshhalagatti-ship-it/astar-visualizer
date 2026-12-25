import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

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

const userLabel = document.getElementById("user-email");
const logoutBtn = document.getElementById("btn-logout");

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.replace("./login.html");
    return;
  }
  if (userLabel) userLabel.textContent = user.email;
  document.body.classList.remove("auth-pending");
});

logoutBtn?.addEventListener("click", async () => {
  await signOut(auth);
  window.location.replace("./login.html");
});