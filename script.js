const audio = document.getElementById("audio");
const playPauseBtn = document.getElementById("playPause");
const rewindBtn = document.getElementById("rewind");
const forwardBtn = document.getElementById("forward");
const muteBtn = document.getElementById("mute");

const progress = document.getElementById("progress");
const timeNow = document.getElementById("timeNow");
const timeTotal = document.getElementById("timeTotal");
const volume = document.getElementById("volume");
const statusEl = document.getElementById("status");

const player = document.querySelector(".player");

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function setPlayingUI(isPlaying) {
  player.dataset.state = isPlaying ? "playing" : "paused";
  playPauseBtn.setAttribute("aria-label", isPlaying ? "Pausar" : "Reproducir");
  playPauseBtn.querySelector(".btnIcon").textContent = isPlaying ? "⏸" : "▶";
  statusEl.textContent = isPlaying ? "Reproduciendo" : "En pausa";
}

function togglePlay() {
  if (audio.paused) {
    audio.play().catch(() => {
      statusEl.textContent =
        "No se pudo reproducir. Revisa permisos del navegador.";
    });
  } else {
    audio.pause();
  }
}

function seekBy(deltaSeconds) {
  if (!Number.isFinite(audio.duration)) return;
  audio.currentTime = Math.min(
    audio.duration,
    Math.max(0, audio.currentTime + deltaSeconds)
  );
}

function seekToProgress(value) {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
  const ratio = value / 1000;
  audio.currentTime = ratio * audio.duration;
}

audio.addEventListener("loadedmetadata", () => {
  timeTotal.textContent = formatTime(audio.duration);
  volume.value = String(audio.volume ?? 0.8);
});

audio.addEventListener("timeupdate", () => {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
  const current = audio.currentTime ?? 0;
  timeNow.textContent = formatTime(current);
  const ratio = current / audio.duration;
  progress.value = String(Math.round(ratio * 1000));
});

audio.addEventListener("play", () => setPlayingUI(true));
audio.addEventListener("pause", () => setPlayingUI(false));
audio.addEventListener("ended", () => setPlayingUI(false));

playPauseBtn.addEventListener("click", togglePlay);
rewindBtn.addEventListener("click", () => seekBy(-10));
forwardBtn.addEventListener("click", () => seekBy(10));

muteBtn.addEventListener("click", () => {
  audio.muted = !audio.muted;
  muteBtn.querySelector(".btnIcon").textContent = audio.muted ? "🔇" : "🔊";
});

volume.addEventListener("input", () => {
  const v = Number.parseFloat(volume.value);
  audio.volume = Number.isFinite(v) ? v : 0.8;
  if (audio.volume > 0) audio.muted = false;
  muteBtn.querySelector(".btnIcon").textContent = audio.muted ? "🔇" : "🔊";
});

// Cuando el usuario cambia el control, buscamos el punto correspondiente.
progress.addEventListener("input", () => {
  seekToProgress(Number(progress.value));
});

// Atajos: espacio, izquierda/derecha (10s).
window.addEventListener("keydown", (e) => {
  // Evita interferir si el usuario está escribiendo en un input.
  const tag = (e.target && e.target.tagName) || "";
  if (tag.toLowerCase() === "input") return;

  if (e.code === "Space") {
    e.preventDefault();
    togglePlay();
  } else if (e.code === "ArrowLeft") {
    seekBy(-10);
  } else if (e.code === "ArrowRight") {
    seekBy(10);
  }
});

// UI inicial
setPlayingUI(false);
timeNow.textContent = "0:00";
timeTotal.textContent = "0:00";

