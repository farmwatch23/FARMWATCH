import { db } from "./firebase.js";
import {collection, getDocs, addDoc, serverTimestamp, doc, getDoc} 
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { addToBag } from "./bag.js";
const auth = getAuth();
// Change these to match what the farmer dashboard saves
const COLLECTION = "crops";
const F = {
  type: "cropType",
  name: "cropName",
  farmer: "farmerName",
  location: "location",
  phone: "phone",
  quantity: "quantity",
  price: "price"
};

const listEl = document.getElementById("list");
const titleEl = document.getElementById("title");
const searchEl = document.getElementById("search");
const chips = document.querySelectorAll(".chip");

let allCrops = [];
let selected = new URLSearchParams(location.search).get("crop") || "";

function esc(v) {
  const d = document.createElement("div");
  d.textContent = v == null ? "" : v;
  return d.innerHTML;
}

function setChips() {
  chips.forEach(function (c) {
    c.setAttribute("aria-pressed", String(c.dataset.crop === selected));
  });
  titleEl.textContent = selected ? selected + " crops" : "All crops";
}

function cardHtml(c) {
  return (
    '<article class="card">' +
    '<span class="tag">' + esc(c[F.type]) + "</span>" +
    "<h3>" + esc(c[F.name] || c[F.type]) + "</h3>" +
    '<div class="farmer">' + esc(c[F.farmer]) + "</div>" +
    '<div class="meta">' + esc(c[F.location] || "Location not given") + "</div>" +
    '<div class="meta">Phone: ' + esc(c[F.phone] || "-") + "</div>" +
    '<div class="meta">Available: ' + esc(c[F.quantity]) + "</div>" +
    '<div class="price">Rs ' + esc(c[F.price]) + "</div>" +
    '<button class="buy" data-id="' + esc(c.id) + '">Buy this crop</button>' +
    "</article>"
  );
}

function render() {
  const q = searchEl.value.trim().toLowerCase();
  const rows = allCrops.filter(function (c) {
    const text = (c[F.farmer] + " " + c[F.location]).toLowerCase();
    return (!selected || c[F.type] === selected) && (!q || text.includes(q));
  });

  if (!rows.length) {
    listEl.innerHTML = '<div class="state">No crops found. Try another crop or clear the search.</div>';
    return;
  }
  listEl.innerHTML = rows.map(cardHtml).join("");
}

async function load() {
  try {
    const snap = await getDocs(collection(db, COLLECTION));
    allCrops = snap.docs.map(function (d) {
      return Object.assign({ id: d.id }, d.data());
    });
    render();
  } catch (err) {
    console.error(err);
    listEl.innerHTML = '<div class="state">Could not load crops. Check your connection and try again.</div>';
  }
}

chips.forEach(function (c) {
  c.addEventListener("click", function () {
    selected = c.dataset.crop;
    setChips();
    render();
  });
});
searchEl.addEventListener("input", render);
listEl.addEventListener("click", function (e) {
  const b = e.target.closest(".bag-btn");
  if (!b) return;
  const crop = allCrops.find(c => c.id === b.dataset.id);
  if (!crop) return;
  addToBag({ cropId: crop.id, quantity: 1, crop: { ...crop } });
  b.textContent = "Added ✓";
});
listEl.addEventListener("click", async function (e) {
  const btn = e.target.closest(".buy");
  if (!btn) return;

  const crop = allCrops.find(c => c.id === btn.dataset.id);
  if (!crop) return alert("Crop not found");

  const qty = Number(prompt("How many kg do you want?"));
  if (!qty || qty <= 0) return;
  if (qty > Number(crop[F.quantity])) {
    return alert("Only " + crop[F.quantity] + " available");
  }

  try {
    const user = auth.currentUser;
    if (!user) return alert("Please log in first");

    const custSnap = await getDoc(doc(db, "customers", user.uid));
    const c = custSnap.data();

    await addDoc(collection(db, "orders"), {
      farmerId: crop.farmerId || "",
      farmerName: crop[F.farmer] || "",
      customerId: user.uid,
      cropName: crop[F.name],
      quantity: qty,
      total: qty * Number(crop[F.price]),
      customerName: c.name,
      customerEmail: c.email,
      customerPhone: c.phone || "",
      customerAddress: c.address || "",
      status: "Pending",
      createdAt: serverTimestamp()
    });

    alert("Order placed!");
  } catch (err) {
    console.error(err);
    alert("Could not place order: " + err.message);
  }
});

setChips();
load();

