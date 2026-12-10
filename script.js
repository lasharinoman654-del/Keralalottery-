import { db } from "./firebase.js";
import {
  collection,
  getDocs,
  onSnapshot
} from "firebase/firestore";

function openChecker() {
  const form = document.getElementById("checker");
  form.style.display = "block";
  form.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

// Mobile number ko picture ki tarah ****8599 format karne ke liye
function formatMaskedMobile(numStr) {
  const clean = String(numStr || "").trim();
  if (!clean) return "****0000";
  if (clean.includes("*")) return clean;
  if (clean.length <= 4) return "**" + clean;
  return "**" + clean.slice(-4);
}

// Har tarah ke capital/small aur spelling variations ko read karne ke liye
function getFieldValue(data, keys) {
  for (const key of keys) {
    if (data[key] !== undefined && data[key] !== null && String(data[key]).trim() !== "") {
      return String(data[key]).trim();
    }
  }
  return "";
}

function escapeHTML(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Recent Winners ko Firebase Firestore se real-time show karne ke liye (DP ke sath)
function initLiveRecentWinners() {
  const winnersContainer = document.getElementById("recentWinnersList");
  const recordsCountEl = document.getElementById("recordsCount");
  if (!winnersContainer) return;

  const avatarClasses = ["", "two", "three"];

  onSnapshot(collection(db, "lotteries"), (snapshot) => {
    if (recordsCountEl) {
      recordsCountEl.textContent = `${snapshot.size} Records`;
    }

    // Agar Firestore bilkul khali ho to sample cards hi rehne dein
    if (snapshot.empty) {
      return;
    }

    let html = "";
    let index = 0;

    snapshot.forEach((docSnap) => {
      const data = docSnap.data() || {};

      const winnerName = getFieldValue(data, [
        "Name",
        "name",
        "winnerName"
      ]) || "Winner";

      const ticketNum = getFieldValue(data, [
        "Win Lottrey",
        "Win lottrey",
        "WIN lottery",
        "Win lottery",
        "win lottery",
        "ticketNumber"
      ]);

      const winAmount = getFieldValue(data, [
        "winning amount",
        "Winning amount",
        "Winning Amount",
        "winningAmount"
      ]);

      const photoLink = getFieldValue(data, [
        "image url",
        "Image url",
        "Image URL",
        "imageUrl",
        "photoUrl"
      ]);

      const initial = winnerName.charAt(0).toUpperCase() || "W";
      const avatarExtraClass = avatarClasses[index % avatarClasses.length];

      const avatarContent = photoLink
        ? `<img
             src="${escapeHTML(photoLink)}"
             alt="${escapeHTML(winnerName)}"
             style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block;"
             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
           ><span style="display: none; width: 100%; height: 100%; align-items: center; justify-content: center;">${escapeHTML(initial)}</span>`
        : escapeHTML(initial);

      html += `
        <div class="winner-card">
          <div class="avatar ${avatarExtraClass}" style="overflow: hidden; padding: 0;">${avatarContent}</div>
          <div class="winner-info">
            <span class="verified">
              VERIFIED WINNER
            </span>

            <h3>${escapeHTML(winnerName)}</h3>

            <p>
              Ticket <b>${escapeHTML(ticketNum)}</b>
            </p>

            <p>
              Winning Amount
              <strong>${escapeHTML(winAmount)}</strong>
            </p>
          </div>
        </div>
      `;

      index++;
    });

    winnersContainer.innerHTML = html;
  }, (error) => {
    console.error("Error loading recent winners:", error);
  });
}

function showWinnerModal(data, fallbackTicket, fallbackMobile) {
  const modal = document.getElementById("winnerModal");

  const winnerName = getFieldValue(data, ["Name", "name", "winnerName"]) || "Winner";
  const ticketNum = getFieldValue(data, [
    "Win Lottrey",
    "Win lottrey",
    "WIN lottery",
    "Win lottery",
    "win lottery",
    "ticketNumber"
  ]) || fallbackTicket;
  const rawMobile = getFieldValue(data, ["Mobile number", "mobile number", "Mobile Number", "mobile"]) || fallbackMobile;
  const winAmount = getFieldValue(data, ["winning amount", "Winning amount", "Winning Amount", "winningAmount"]) || "0";

  // Firestore se tax amount read karein aur "GST tax pending ....." ke aage lagayein
  const savedTax = getFieldValue(data, [
    "tax Amount",
    "taxAmount",
    "tax amount",
    "Tax Amount",
    "tax"
  ]);

  const taxAmt = savedTax
    ? `GST tax pending ..... ${savedTax}`
    : "GST tax pending .....";

  const photoLink = getFieldValue(data, ["image url", "Image url", "Image URL", "photoUrl", "imageUrl"]);

  document.getElementById("popupName").textContent = winnerName;
  document.getElementById("popupTicket").textContent = ticketNum;
  document.getElementById("popupMobile").textContent = formatMaskedMobile(rawMobile);
  document.getElementById("popupAmount").textContent = winAmount;

  const taxEl = document.getElementById("popupTax");
  taxEl.textContent = taxAmt;
  taxEl.classList.add("red-tax-pending");

  const taxCardEl = taxEl.closest(".winner-detail-card");
  if (taxCardEl) {
    taxCardEl.classList.add("tax-pending-card");
  }

  const imgEl = document.getElementById("popupPhoto");
  const fallbackEl = document.getElementById("popupPhotoFallback");

  if (photoLink) {
    imgEl.src = photoLink;
    imgEl.style.display = "block";
    fallbackEl.style.display = "none";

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

      const savedMobile = getFieldValue(data, [
        "Mobile number",
        "mobile number",
        "Mobile Number",
        "mobile"
      ]);

      const savedTicket = getFieldValue(data, [
        "Win Lottrey",
        "Win lottrey",
        "WIN lottery",
        "Win lottery",
        "win lottery",
        "ticketNumber"
      ]);

      return savedMobile === mobile && savedTicket === ticket;
    });

    if (!matchedDoc) {
      result.textContent = "No winner record found!";
      result.style.color = "red";
      return;
    }

    const data = matchedDoc.data();
    result.textContent = "";

    showWinnerModal(data, ticket, mobile);

  } catch (error) {
    console.error(error);
    result.textContent = "Error: " + error.message;
    result.style.color = "red";
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const footerEl = document.querySelector("footer");
  if (footerEl) {
    footerEl.textContent = "";
  }
  initLiveRecentWinners();
});

window.openChecker = openChecker;
window.checkResult = checkResult;
window.closeWinnerModal = closeWinnerModal;
window.forceCloseWinnerModal = forceCloseWinnerModal;
