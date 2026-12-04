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

async function checkResult() {
  const mobile = document.getElementById("mobile").value.trim();
  const ticket = document.getElementById("ticket").value.trim();
  const result = document.getElementById("result");

  if (!mobile || !ticket) {
    result.textContent = "Please enter both numbers.";
    return;
  }

  result.textContent = "Checking...";

  try {
    const snapshot = await getDocs(
      collection(db, "lotteries")
    );
console.log("Total records:", snapshot.size);
console.log("Firebase data:", snapshot.docs.map(doc => doc.data()));
    const matchedDoc = snapshot.docs.find(doc => {
      const data = doc.data();

      const savedMobile = String(
        data["mobile number"] ?? ""
      ).trim();

      const savedTicket = String(
        data["WIN lottery"] ?? ""
      ).trim();

      return savedMobile === mobile &&
             savedTicket === ticket;
    });

    if (!matchedDoc) {
      result.textContent = "Record found!";
      result.style.color = "red";
      return;
    }

    const data = matchedDoc.data();

    result.replaceChildren();
    result.style.color = "green";

    const heading = document.createElement("h3");
    heading.textContent = "Congratulations";

    const name = document.createElement("p");
    name.textContent = "Name: " + (data.name || "");

    const lottery = document.createElement("p");
    lottery.textContent = "Lottery Number: " + data["Win lottery"];

    const status = document.createElement("p");
    status.textContent = "Status: " + (data.status || "");

    const amount = document.createElement("p");
    amount.textContent = "Winning Amount: " + (data["winning amount"] || "");

    result.append(heading, name, lottery, status, amount);

    if (data["image url"]) {
      const img = document.createElement("img");
      img.src = data["image url"];
      img.style.maxWidth = "200px";
      result.appendChild(img);
    }

  } catch (error) {
    console.error(error);
    result.textContent = "Error: " + error.message;
    result.style.color = "red";
  }
}

window.openChecker = openChecker;
window.checkResult = checkResult;