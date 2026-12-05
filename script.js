import { db } from "./firebase.js";
import {
  collection,
  getDocs
} from "firebase/firestore";

function openChecker() {
  const form = document.getElementById("checker");
  form.style.display = "block";
  form.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

// Mobile number ko picture ki tarah ******8599 format karne ke liye
function formatMaskedMobile(numStr) {
  const clean = String(numStr || "").trim();
  if (!clean) return "******0000";
  if (clean.includes("*")) return clean; // Agar pehle se masked hai
  if (clean.length <= 4) return "******" + clean;
  return "******" + clean.slice(-4);
}

function showWinnerModal(data, fallbackTicket, fallbackMobile) {
  const modal = document.getElementById("winnerModal");

  const winnerName = data.name || data.winnerName || "Winner";
  const ticketNum = data["WIN lottery"] || data["Win lottery"] || data.ticketNumber || fallbackTicket;
  const rawMobile = data["mobile number"] || data.mobile || fallbackMobile;
  const winAmount = data["winning amount"] || data.winningAmount || "0";
  const taxAmt = data.taxAmount || data["tax amount"] || data.tax || "₹0";
  const photoLink = data["image url"] || data.photoUrl || data.imageUrl || "";

  document.getElementById("popupName").textContent = winnerName;
  document.getElementById("popupTicket").textContent = ticketNum;
  document.getElementById("popupMobile").textContent = formatMaskedMobile(rawMobile);
  document.getElementById("popupAmount").textContent = winAmount;
  document.getElementById("popupTax").textContent = taxAmt;

  const imgEl = document.getElementById("popupPhoto");
  const fallbackEl = document.getElementById("popupPhotoFallback");

  if (photoLink) {
    imgEl.src = photoLink;
    imgEl.style.display = "block";
    fallbackEl.style.display = "none";

    // Agar image link load na ho to naam ka pehla harf dikhaye
    imgEl.onerror = () => {
      imgEl.style.display = "none";
      fallbackEl.textContent = winnerName.charAt(0).toUpperCase();
      fallbackEl.style.display = "flex";
    };
  } else {
    imgEl.style.display = "none";
    fallbackEl.textContent = winnerName.charAt(0).toUpperCase();
    fallbackEl.style.display = "flex";
  }

  modal.classList.add("active");
}

function forceCloseWinnerModal() {
  document.getElementById("winnerModal").classList.remove("active");
}

function closeWinnerModal(event) {
  // Sirf bahar (dark background) par click karne se popup band ho
  if (event.target.id === "winnerModal") {
    forceCloseWinnerModal();
  }
}

async function checkResult() {
  const mobile = document.getElementById("mobile").value.trim();
  const ticket = document.getElementById("ticket").value.trim();
  const result = document.getElementById("result");

  if (!mobile || !ticket) {
    result.textContent = "Please enter both numbers.";
    result.style.color = "red";
    return;
  }

  result.textContent = "Checking...";
  result.style.color = "#315bd8";

  try {
    const snapshot = await getDocs(collection(db, "lotteries"));

    const matchedDoc = snapshot.docs.find(doc => {
      const data = doc.data();

      const savedMobile = String(
        data["mobile number"] ?? data.mobile ?? ""
      ).trim();

      const savedTicket = String(
        data["WIN lottery"] ?? data["Win lottery"] ?? data.ticketNumber ?? ""
      ).trim();

      return savedMobile === mobile && savedTicket === ticket;
    });

    if (!matchedDoc) {
      result.textContent = "No winner record found!";
      result.style.color = "red";
      return;
    }

    const data = matchedDoc.data();
    result.textContent = "";

    // Same-to-Same Winner Popup Show Karein
    showWinnerModal(data, ticket, mobile);

  } catch (error) {
    console.error(error);
    result.textContent = "Error: " + error.message;
    result.style.color = "red";
  }
}

window.openChecker = openChecker;
window.checkResult = checkResult;
window.closeWinnerModal = closeWinnerModal;
window.forceCloseWinnerModal = forceCloseWinnerModal;
