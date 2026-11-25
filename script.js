// Load with: <script type="module" src="farm-watch.js"></script>
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-analytics.js";

// TODO: re-copy this from Firebase Console > Project settings > Your apps.
// authDomain/storageBucket say "farm-watch-34dea" but projectId says "farm-watch-50535".
// They must all belong to the same project.
const firebaseConfig = {
  apiKey: "AIzaSyAHYjjA42OSzyY0RJSJ866lhehCkXFTqlo",
  authDomain: "farm-watch-34dea.firebaseapp.com",
  projectId: "farm-watch-50535",
  storageBucket: "farm-watch-34dea.firebasestorage.app",
  appId: "1:308074146283:web:931260d540799d5d3cd1ae",
  measurementId: "G-KSW8VBLYT7"
};

// Initialize Firebase (analytics only works on http(s), so don't let it crash the page)
const app = initializeApp(firebaseConfig);
try {
  getAnalytics(app);
} catch (err) {
  console.warn("Analytics not available:", err);
}

const PRICE_PER_KG = 38;

function init() {
  // DOM lookups happen after the page has loaded, so they won't be null
  const photoInput = document.getElementById("cropPhoto");
  const description = document.getElementById("cropDescription");
  const gallery = document.getElementById("updateGallery");

  // ---- Buy Now ----
  document.addEventListener("click", function (event) {
    const btn = event.target.closest(".buy-btn, button");
    if (!btn || !btn.textContent.includes("Buy Now")) return;

    const name = (prompt("Enter your name:") || "").trim();
    if (!name) return;

    const mobile = (prompt("Enter your mobile number:") || "").trim();
    if (!/^\d{10}$/.test(mobile)) {
      alert("Please enter a valid 10-digit mobile number!");
      return;
    }

    const quantity = Number(prompt("How many kg do you want?"));
    if (!Number.isFinite(quantity) || quantity <= 0) {
      alert("Please enter a valid quantity!");
      return;
    }

    // Optional: give the button data-price="45" to override the default
    const price = Number(btn.dataset.price) || PRICE_PER_KG;
    const total = quantity * price;

    alert(
      "Order Details 🌱\n\n" +
      "Customer: " + name + "\n" +
      "Mobile: " + mobile + "\n" +
      "Quantity: " + quantity + " kg\n" +
      "Price: ₹" + price + "/kg\n" +
      "Total: ₹" + total
    );
  });

  // ---- Upload crop update ----
  function uploadCrop() {
    if (!photoInput || !description || !gallery) {
      console.error("Missing #cropPhoto, #cropDescription or #updateGallery in the HTML.");
      return;
    }

    if (photoInput.files.length === 0) {
      alert("Please select a crop photo!");
      return;
    }

    const file = photoInput.files[0];

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image!");
      return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
      const card = document.createElement("div");
      card.className = "update-card";

      const image = document.createElement("img");
      image.src = event.target.result;
      image.alt = "Crop update";

      const text = document.createElement("p");
      text.textContent = description.value || "New crop update";

      const date = document.createElement("small");
      date.textContent = new Date().toLocaleString();

      card.append(image, text, date);
      gallery.prepend(card);

      photoInput.value = "";
      description.value = "";

      alert("Crop update posted successfully!");
    };

    reader.onerror = function () {
      alert("Could not read that file. Please try another image.");
    };

    reader.readAsDataURL(file);
  }

  // Module functions aren't global, so expose it for onclick="uploadCrop()"
  window.uploadCrop = uploadCrop;

  loadPublicCrops();
}

// ---- Public crop list (safe against XSS: uses textContent, not innerHTML) ----
function loadPublicCrops() {
  const cropList = document.getElementById("crop-list");
  if (!cropList) return;

  let farmers = [];
  try {
    farmers = JSON.parse(localStorage.getItem("farmers")) || [];
  } catch (err) {
    console.warn("Could not read farmers from storage:", err);
  }

  cropList.replaceChildren();

  const listed = farmers.filter(function (f) { return f && f.crop; });

  if (listed.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "No crops available yet.";
    cropList.appendChild(empty);
    return;
  }

  listed.forEach(function (farmer) {
    const card = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = farmer.crop;

    const lines = [
      "Farmer: " + (farmer.name ?? ""),
      "Village: " + (farmer.village ?? ""),
      "Quantity: " + (farmer.quantity ?? "") + " KG",
      "Price: ₹" + (farmer.price ?? "") + " / KG"
    ];

    card.appendChild(title);
    lines.forEach(function (line) {
      const p = document.createElement("p");
      p.textContent = line;
      card.appendChild(p);
    });

    cropList.appendChild(card);
  });
}

// Run after the DOM is ready (works whether the script is in <head> or <body>)
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}