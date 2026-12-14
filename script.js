const dateLabel = document.getElementById("dateLabel");
dateLabel.textContent = new Intl.DateTimeFormat("en", { weekday:"long", month:"long", day:"numeric" }).format(new Date());

const searchForm = document.getElementById("globalSearch");
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
const cards = [...document.querySelectorAll(".app-card")];

function getEpicSearch(query) {
  if (/^fortnite$/i.test(query.trim())) {
    return {
      title: "Fortnite — Official Epic Games page",
      description: "Open Fortnite on the Epic Games Store",
      url: "https://store.epicgames.com/en-US/p/fortnite"
    };
  }
  return {
    title: `Search Epic Games Store for “${query}”`,
    description: "View official Epic Games Store results",
    url: `https://store.epicgames.com/en-US/browse?q=${encodeURIComponent(query)}`
  };
}

function updateSearch() {
  const query = searchInput.value.trim();
  const normalizedQuery = query.toLowerCase();
  cards.forEach(card => {
    card.classList.toggle("hidden", Boolean(normalizedQuery) && !card.dataset.name.toLowerCase().includes(normalizedQuery));
  });
  searchResults.replaceChildren();
  searchResults.hidden = !query;
  if (!query) return;

  const result = getEpicSearch(query);
  const link = document.createElement("a");
  link.className = "search-result-link";
  link.href = result.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  const text = document.createElement("span");
  const title = document.createElement("strong");
  title.textContent = result.title;
  const description = document.createElement("small");
  description.textContent = result.description;
  text.append(title, description);

  const arrow = document.createElement("span");
  arrow.className = "external-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  link.append(text, arrow);
  searchResults.append(link);
}

searchInput.addEventListener("input", updateSearch);
searchForm.addEventListener("submit", event => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;
  const result = getEpicSearch(query);
  window.open(result.url, "_blank", "noopener,noreferrer");
});
document.addEventListener("click", event => {
  if (!searchForm.contains(event.target)) searchResults.hidden = true;
});
searchInput.addEventListener("focus", updateSearch);

const modal = document.getElementById("gameModal");
const modalTitle = document.getElementById("modalTitle");
const overlayTitle = document.getElementById("overlayTitle");
const overlay = document.getElementById("gameOverlay");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function openGame(title) {
  modalTitle.textContent = title;
  overlayTitle.textContent = title;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  resetGame();
}
function closeGame() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  running = false;
}

cards.forEach(card => {
  card.addEventListener("click", () => {
    const name = card.dataset.name;
    if (name === "Fortnite") {
      window.open("https://www.fortnite.com/download", "_blank", "noopener");
    } else if (name === "Call of Duty") {
      window.open("https://www.callofduty.com/", "_blank", "noopener");
    } else if (name === "Roblox") {
      window.open("https://www.roblox.com/", "_blank", "noopener");
    } else {
      openGame(name);
    }
  });
});
document.querySelectorAll(".quick-card").forEach(card => {
  card.addEventListener("click", () => openGame(card.dataset.name));
});
document.getElementById("closeModal").addEventListener("click", closeGame);
modal.addEventListener("click", event => { if (event.target === modal) closeGame(); });

let player, blocks, running = false, animationId, score = 0, keys = {};

function resetGame() {
  player = { x: 360, y: 350, w: 34, h: 34, speed: 5 };
  blocks = [];
  score = 0;
  running = false;
  overlay.classList.remove("hidden");
  draw();
}
function draw() {
  ctx.fillStyle = "#202124";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "rgba(255,255,255,.07)";
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }
  ctx.fillStyle = "#2866d8";
  ctx.shadowColor = "#2866d8";
  ctx.shadowBlur = 12;
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.shadowBlur = 0;
  blocks.forEach(block => {
    ctx.fillStyle = "#fbbc04";
    ctx.fillRect(block.x, block.y, block.w, block.h);
  });
  ctx.fillStyle = "#fff";
  ctx.font = "600 16px Arial";
  ctx.fillText("SCORE " + score, 18, 28);
}
function loop() {
  if (!running) return;
  if (keys.ArrowLeft || keys.a) player.x -= player.speed;
  if (keys.ArrowRight || keys.d) player.x += player.speed;
  if (keys.ArrowUp || keys.w) player.y -= player.speed;
  if (keys.ArrowDown || keys.s) player.y += player.speed;
  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.h, player.y));
  if (Math.random() < 0.025) blocks.push({ x:Math.random()*(canvas.width-30), y:-30, w:28, h:28 });
  blocks.forEach(block => block.y += 4);
  blocks = blocks.filter(block => block.y < canvas.height);
  score++;
  for (const block of blocks) {
    if (player.x < block.x+block.w && player.x+player.w > block.x &&
        player.y < block.y+block.h && player.y+player.h > block.y) {
      running = false;
      overlay.classList.remove("hidden");
      document.querySelector(".overlay-mark").textContent = "×";
      overlayTitle.textContent = "Game over";
      document.querySelector("#gameOverlay p").textContent = "Score: " + score;
      document.getElementById("startGame").textContent = "Try again";
      return;
    }
  }
  draw();
  animationId = requestAnimationFrame(loop);
}
document.getElementById("startGame").addEventListener("click", () => {
  document.querySelector(".overlay-mark").textContent = "◆";
  document.querySelector("#gameOverlay p").textContent = "Use arrow keys or WASD to move";
  document.getElementById("startGame").textContent = "Start game";
  overlay.classList.add("hidden");
  player = { x:360, y:350, w:34, h:34, speed:5 };
  blocks = [];
  score = 0;
  running = true;
  cancelAnimationFrame(animationId);
  loop();
});
window.addEventListener("keydown", event => { keys[event.key] = true; });
window.addEventListener("keyup", event => { keys[event.key] = false; });
