import { db } from "./firebase.js";
import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, setDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const auth = getAuth(getApp());

function show(el, text, ok) {
  el.textContent = text;
  el.style.color = ok ? "#1d5c33" : "#c9411f";
}

function friendlyError(err) {
  switch (err.code) {
    case "auth/email-already-in-use": return "This email is already registered. Please log in.";
    case "auth/weak-password": return "Password must be at least 6 characters.";
    case "auth/invalid-email": return "Enter a valid email address.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found": return "Wrong email or password.";
    case "auth/operation-not-allowed": return "Email/Password sign-in is not enabled in Firebase yet.";
    case "auth/too-many-requests": return "Too many attempts. Try again later.";
    default: return "Something went wrong: " + err.message;
  }
}

// ---------- REGISTER ----------
const registerMsg = document.getElementById("customerMessage");

document.getElementById("customerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("customerName").value.trim();
  const mobile = document.getElementById("customerMobile").value.trim();
  const address = document.getElementById("customerAddress").value.trim();
  const email = document.getElementById("customerEmail").value.trim();
  const password = document.getElementById("customerPassword").value;

  if (!/^\d{10}$/.test(mobile)) return show(registerMsg, "Enter a valid 10-digit mobile number.", false);

  try {
    show(registerMsg, "Creating your account...", true);
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    // Profile details (no password) saved in Firestore, keyed by the user's uid
    await setDoc(doc(db, "customers", cred.user.uid), {
      name, mobile, email,
      createdAt: serverTimestamp()
    });
    show(registerMsg, "Account created! Redirecting...", true);
    setTimeout(() => (window.location.href = "customer-dashboard.html"), 800);
  } catch (err) {
    console.error(err);
    show(registerMsg, friendlyError(err), false);
  }
});

// ---------- LOG IN ----------
const loginMsg = document.getElementById("loginMessage");

document.getElementById("customerLoginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  try {
    show(loginMsg, "Logging in...", true);
    await signInWithEmailAndPassword(auth, email, password);
    show(loginMsg, "Welcome back! Redirecting...", true);
    setTimeout(() => (window.location.href = "customer-dashboard.html"), 600);
  } catch (err) {
    console.error(err);
    show(loginMsg, friendlyError(err), false);
  }
});