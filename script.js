const SERVER_HOST = "mc2101189.fmcs.cloud";
const SERVER_PORT = "46573";
const API_URL = `https://api.mcsrvstat.us/3/${SERVER_HOST}:${SERVER_PORT}`;

const stateBadge = document.getElementById("stateBadge");
const playersPill = document.getElementById("playersPill");
const playersBox = document.getElementById("playersBox");
const playersMsg = document.getElementById("playersMsg");
const motd = document.getElementById("motd");
const serverVersion = document.getElementById("serverVersion");
const copyBtn = document.getElementById("copyBtn");

async function loadStatus() {
  try {
    const res = await fetch(API_URL, { cache: "no-store" });
    const data = await res.json();

    if (data.online) {
      stateBadge.textContent = "Online";
      stateBadge.classList.add("online");

      const online = data.players?.online ?? 0;
      const max = data.players?.max ?? 0;
      playersPill.textContent = `${online}/${max} players online`;

      if (online > 0 && data.players?.list?.length) {
        playersBox.innerHTML = data.players.list
          .map(p => `<div class="player-row">${p}</div>`)
          .join("");
      } else {
        playersMsg.textContent = "No players online";
      }

      motd.textContent = (data.motd?.clean || []).join(" ") || "—";
      serverVersion.textContent = data.version || "—";
    } else {
      stateBadge.textContent = "Stopped";
      stateBadge.classList.remove("online");
      playersPill.textContent = "0/0 players online";
      playersMsg.textContent = "Server is offline";
      motd.textContent = "—";
      serverVersion.textContent = "—";
    }
  } catch (err) {
    stateBadge.textContent = "Unknown";
    playersMsg.textContent = "Не удалось получить статус";
  }
}

copyBtn.addEventListener("click", async () => {
  const addr = `${SERVER_HOST}:${SERVER_PORT}`;
  try {
    await navigator.clipboard.writeText(addr);
    copyBtn.textContent = "✓ Copied!";
    setTimeout(() => (copyBtn.textContent = "📋 Copy Server Address"), 1500);
  } catch {
    alert(addr);
  }
});

loadStatus();
setInterval(loadStatus, 60000);
