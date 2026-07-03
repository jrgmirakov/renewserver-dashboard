const SERVER_HOST = "Project12.mooo.com";
const SERVER_PORT = "46573";
const API_URL = `https://api.mcsrvstat.us/3/${SERVER_HOST}:${SERVER_PORT}`;
const REFRESH_MS = 30000;

const el = (id) => document.getElementById(id);

const liveStatus = el("liveStatus");
const liveDot = el("liveDot");
const liveText = el("liveText");
const playersOnline = el("playersOnline");
const playersMax = el("playersMax");
const versionNum = el("versionNum");
const playersList = el("playersList");
const motdText = el("motdText");
const queryState = el("queryState");
const copyBtn = el("copyBtn");

function renderPlayers(players) {
  if (!players || players.length === 0) {
    playersList.innerHTML = `<div class="empty-players">Сейчас никого нет на сервере</div>`;
    return;
  }
  playersList.innerHTML = players
    .map((p) => {
      const name = typeof p === "string" ? p : p.name;
      const skinRef = typeof p === "string" ? p : p.uuid || p.name;
      return `
      <div class="player-row">
        <img src="https://mc-heads.net/avatar/${encodeURIComponent(skinRef)}/22" alt="" loading="lazy">
        <span>${name}</span>
      </div>`;
    })
    .join("");
}

async function loadStatus() {
  try {
    const res = await fetch(API_URL, { cache: "no-store" });
    const data = await res.json();

    if (data.online) {
      liveStatus.classList.remove("off");
      liveStatus.classList.add("on");
      liveText.textContent = "online";

      const online = data.players?.online ?? 0;
      const max = data.players?.max ?? 0;
      playersOnline.textContent = online;
      playersMax.textContent = max;
      versionNum.textContent = data.version || "—";
      motdText.textContent = (data.motd?.clean || []).join(" ") || "—";
      queryState.textContent = data.players?.list ? "включён" : "нет данных об именах";

      renderPlayers(data.players?.list);
    } else {
      liveStatus.classList.remove("on");
      liveStatus.classList.add("off");
      liveText.textContent = "offline";

      playersOnline.textContent = "0";
      playersMax.textContent = "0";
      versionNum.textContent = "—";
      motdText.textContent = "Сервер выключен";
      queryState.textContent = "—";
      renderPlayers([]);
    }
  } catch (err) {
    liveStatus.classList.remove("on");
    liveStatus.classList.add("off");
    liveText.textContent = "нет связи";
    playersList.innerHTML = `<div class="empty-players">Не удалось получить статус сервера</div>`;
  }
}

copyBtn.addEventListener("click", async () => {
  const addr = `${SERVER_HOST}:${SERVER_PORT}`;
  try {
    await navigator.clipboard.writeText(addr);
    copyBtn.textContent = "✓";
    setTimeout(() => (copyBtn.textContent = "⧉"), 1400);
  } catch {
    alert(addr);
  }
});

loadStatus();
setInterval(loadStatus, REFRESH_MS);

const leaveModal = el("leaveModal");
const modalCancel = el("modalCancel");
const modalContinue = el("modalContinue");
let pendingTarget = null;

document.querySelectorAll(".action-btn[data-target]").forEach((btn) => {
  btn.addEventListener("click", () => {
    pendingTarget = btn.dataset.target;
    leaveModal.classList.add("show");
  });
});

modalCancel.addEventListener("click", () => {
  pendingTarget = null;
  leaveModal.classList.remove("show");
});

leaveModal.addEventListener("click", (e) => {
  if (e.target === leaveModal) {
    pendingTarget = null;
    leaveModal.classList.remove("show");
  }
});

modalContinue.addEventListener("click", () => {
  if (pendingTarget) window.location.href = pendingTarget;
});
