const homeScreen = document.getElementById("homeScreen");
const studioScreen = document.getElementById("studioScreen");
const navHomeBtn = document.getElementById("navHomeBtn");
const navStudioBtn = document.getElementById("navStudioBtn");
const navPassBtn = document.getElementById("navPassBtn");

const startNewProjectBtn = document.getElementById("startNewProjectBtn");
const importFileBtn = document.getElementById("importFileBtn");
const audioFileInput = document.getElementById("audioFileInput");
const recordAudioTileBtn = document.getElementById("recordAudioTileBtn");
const promoStripBtn = document.getElementById("promoStripBtn");
const backHomeBtn = document.getElementById("backHomeBtn");

const passBtn = document.getElementById("passBtn");
const passPillText = document.getElementById("passPillText");
const passBadgeLabel = document.getElementById("passBadgeLabel");
const studioPassBtn = document.getElementById("studioPassBtn");

const passModal = document.getElementById("passModal");
const closePaySheetBtn = document.getElementById("closePaySheetBtn");
const applePayDemoBtn = document.getElementById("applePayDemoBtn");
const googlePayDemoBtn = document.getElementById("googlePayDemoBtn");
const walletAuthStatus = document.getElementById("walletAuthStatus");

const recordBtn = document.getElementById("recordBtn");
const playBtn = document.getElementById("playBtn");
const dawRewindBtn = document.getElementById("dawRewindBtn");
const dawUndoBtn = document.getElementById("dawUndoBtn");
const dawLoopBtn = document.getElementById("dawLoopBtn");
const dawSaveBtn = document.getElementById("dawSaveBtn");
const exportBtn = document.getElementById("exportBtn");
const addTrackPlusBtn = document.getElementById("addTrackPlusBtn");
const fxBtn = document.getElementById("fxBtn");
const pitchBtn = document.getElementById("pitchBtn");

const studioClock = document.getElementById("studioClock");
const studioProjectLabel = document.getElementById("studioProjectLabel");
const studioStatusText = document.getElementById("studioStatusText");
const track1Status = document.getElementById("track1Status");
const track2Status = document.getElementById("track2Status");
const track1Lane = document.getElementById("track1Lane");
const track2Lane = document.getElementById("track2Lane");
const tracksList = document.getElementById("tracksList");

let mediaRecorder = null;
let audioChunks = [];
let audioUrl = null;
let importedUrl = null;
let audioPlayer = new Audio();
let backingPlayer = new Audio();
let isRecording = false;
let recordStart = 0;
let clockTimer = null;
let loopEnabled = false;
let warmthEnabled = false;
let pitchLiftEnabled = false;
let addedTracks = 0;
let creatorPassActive = localStorage.getItem("blandlab_pass_active") === "true";

function openScreen(name) {
  const studio = name === "studio";
  homeScreen.classList.toggle("active", !studio);
  studioScreen.classList.toggle("active", studio);
  navHomeBtn.classList.toggle("active", !studio);
  navStudioBtn.classList.toggle("active", studio);
}

function syncPassState() {
  if (creatorPassActive) {
    passPillText.textContent = "PASS ACTIVE";
    passBtn.classList.add("active-pass");
    passBadgeLabel.textContent = "Creator Pass";
    studioPassBtn.textContent = "Pass ✓";
  } else {
    passPillText.textContent = "$3.99/mo";
    passBtn.classList.remove("active-pass");
    passBadgeLabel.textContent = "Free Tier";
    studioPassBtn.textContent = "Pass";
  }
}

function openPaySheet() {
  walletAuthStatus.textContent = "";
  passModal.classList.remove("hidden");
}

function closePaySheet() {
  passModal.classList.add("hidden");
}

function completeWalletPass(providerName) {
  walletAuthStatus.textContent = `Authorizing ${providerName}...`;
  setTimeout(() => {
    creatorPassActive = true;
    localStorage.setItem("blandlab_pass_active", "true");
    syncPassState();
    walletAuthStatus.textContent = `${providerName} confirmed — Creator Pass unlocked.`;
    setTimeout(closePaySheet, 700);
  }, 550);
}

function formatTime(sec) {
  const mins = String(Math.floor(sec / 60)).padStart(2, "0");
  const rem = (sec % 60).toFixed(1).padStart(4, "0");
  return `${mins}:${rem}`;
}

function setStudioMsg(msg) {
  studioStatusText.textContent = msg;
}

function renderVocalClip(seconds) {
  track1Lane.innerHTML = "";
  const block = document.createElement("div");
  block.className = "audio-region-chip";
  block.innerHTML = `<span>Vocal Take 1</span><span>${seconds.toFixed(1)}s</span>`;
  track1Lane.appendChild(block);
  track1Status.textContent = `${seconds.toFixed(1)}s take`;
}

async function startVocalRecord() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setStudioMsg("Microphone unavailable in browser.");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) audioChunks.push(ev.data);
    };

    mediaRecorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      clearInterval(clockTimer);
      const dur = Math.max(0.2, (performance.now() - recordStart) / 1000);
      const blob = new Blob(audioChunks, { type: mediaRecorder.mimeType || "audio/webm" });

      if (audioUrl) URL.revokeObjectURL(audioUrl);
      audioUrl = URL.createObjectURL(blob);
      audioPlayer.src = audioUrl;

      playBtn.disabled = false;
      exportBtn.disabled = false;
      renderVocalClip(dur);
      setStudioMsg("Take saved to Track 1.");
    };

    mediaRecorder.start();
    isRecording = true;
    recordStart = performance.now();
    recordBtn.classList.add("recording");
    playBtn.disabled = true;
    exportBtn.disabled = true;
    setStudioMsg("Recording vocal take...");

    clockTimer = setInterval(() => {
      studioClock.textContent = formatTime((performance.now() - recordStart) / 1000);
    }, 100);
  } catch {
    setStudioMsg("Microphone permission denied.");
  }
}

function stopVocalRecord() {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
  isRecording = false;
  recordBtn.classList.remove("recording");
}

function downloadTake() {
  if (!audioUrl) return;
  const link = document.createElement("a");
  link.href = audioUrl;
  link.download = "blandlab-take.webm";
  link.click();
  setStudioMsg("Exported vocal take.");
}

// Navigation
navHomeBtn.addEventListener("click", () => openScreen("home"));
navStudioBtn.addEventListener("click", () => openScreen("studio"));
backHomeBtn.addEventListener("click", () => openScreen("home"));
startNewProjectBtn.addEventListener("click", () => {
  studioProjectLabel.textContent = "New Session";
  openScreen("studio");
});
recordAudioTileBtn.addEventListener("click", () => {
  openScreen("studio");
  startVocalRecord();
});

// Recent project selection
document.querySelectorAll(".recent-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    studioProjectLabel.textContent = btn.dataset.project || "Session";
    openScreen("studio");
  });
});

// Tool category filter pills
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const cat = btn.dataset.filter;
    document.querySelectorAll(".tool-tile").forEach((tile) => {
      const show = cat === "all" || tile.dataset.cat === cat;
      tile.classList.toggle("hidden-tool", !show);
    });
  });
});

document.querySelectorAll(".tool-tile").forEach((tile) => {
  tile.addEventListener("click", () => {
    openScreen("studio");
    setStudioMsg(`Opened studio with ${tile.textContent.trim()}.`);
  });
});

// Import audio file onto Layer 2
importFileBtn.addEventListener("click", () => audioFileInput.click());
audioFileInput.addEventListener("change", () => {
  const file = audioFileInput.files && audioFileInput.files[0];
  if (!file) return;
  if (importedUrl) URL.revokeObjectURL(importedUrl);
  importedUrl = URL.createObjectURL(file);
  backingPlayer.src = importedUrl;
  track2Status.textContent = file.name.slice(0, 16);
  track2Lane.innerHTML = `<div class="audio-region-chip"><span>${file.name}</span><span>Layer 2</span></div>`;
  playBtn.disabled = false;
  openScreen("studio");
  setStudioMsg(`Imported ${file.name} to Layer 2.`);
});

// Payment sheet
[passBtn, studioPassBtn, navPassBtn, promoStripBtn].forEach((el) => {
  if (el) el.addEventListener("click", openPaySheet);
});
closePaySheetBtn.addEventListener("click", closePaySheet);
passModal.addEventListener("click", (ev) => {
  if (ev.target === passModal) closePaySheet();
});
applePayDemoBtn.addEventListener("click", () => completeWalletPass("Apple Pay"));
googlePayDemoBtn.addEventListener("click", () => completeWalletPass("Google Pay"));

// Studio transport & tracks
recordBtn.addEventListener("click", () => {
  if (!isRecording) startVocalRecord();
  else stopVocalRecord();
});

playBtn.addEventListener("click", () => {
  if (audioUrl) {
    audioPlayer.currentTime = 0;
    audioPlayer.loop = loopEnabled;
    audioPlayer.playbackRate = pitchLiftEnabled ? 1.06 : 1.0;
    audioPlayer.play();
  }
  if (importedUrl) {
    backingPlayer.currentTime = 0;
    backingPlayer.loop = loopEnabled;
    backingPlayer.play();
  }
  setStudioMsg("Playing studio tracks...");
});

dawRewindBtn.addEventListener("click", () => {
  audioPlayer.pause();
  backingPlayer.pause();
  audioPlayer.currentTime = 0;
  backingPlayer.currentTime = 0;
  studioClock.textContent = "00:00.0";
  setStudioMsg("Rewound to 00:00.0.");
});

dawUndoBtn.addEventListener("click", () => {
  audioPlayer.pause();
  audioUrl = null;
  playBtn.disabled = !importedUrl;
  exportBtn.disabled = true;
  track1Status.textContent = "Tap Record";
  track1Lane.innerHTML = `<span class="daw-empty-hint">Vocal / Audio Region</span>`;
  setStudioMsg("Cleared Track 1 take.");
});

dawLoopBtn.addEventListener("click", () => {
  loopEnabled = !loopEnabled;
  dawLoopBtn.classList.toggle("active", loopEnabled);
  audioPlayer.loop = loopEnabled;
  backingPlayer.loop = loopEnabled;
  setStudioMsg(loopEnabled ? "Loop enabled." : "Loop disabled.");
});

dawSaveBtn.addEventListener("click", downloadTake);
exportBtn.addEventListener("click", downloadTake);

addTrackPlusBtn.addEventListener("click", () => {
  if (!creatorPassActive && addedTracks >= 1) {
    setStudioMsg("Creator Pass unlocks unlimited extra tracks.");
    openPaySheet();
    return;
  }
  addedTracks += 1;
  const row = document.createElement("div");
  row.className = "daw-track";
  row.innerHTML = `
    <div class="daw-track-left">
      <span class="daw-mic-icon layer">+</span>
      <div>
        <div class="daw-track-title">Track ${addedTracks + 2}</div>
        <div class="daw-track-sub">Added layer</div>
      </div>
    </div>
    <div class="daw-track-lane"><span class="daw-empty-hint">Extra vocal lane</span></div>
  `;
  tracksList.appendChild(row);
  setStudioMsg(`Added Track ${addedTracks + 2}.`);
});

fxBtn.addEventListener("click", () => {
  warmthEnabled = !warmthEnabled;
  fxBtn.classList.toggle("active", warmthEnabled);
  setStudioMsg(warmthEnabled ? "+FX Warmth on." : "+FX Warmth off.");
});

pitchBtn.addEventListener("click", () => {
  pitchLiftEnabled = !pitchLiftEnabled;
  pitchBtn.classList.toggle("active", pitchLiftEnabled);
  setStudioMsg(pitchLiftEnabled ? "Pitch Lift on." : "Pitch Lift off.");
});

document.querySelectorAll(".view-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".view-pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    setStudioMsg(`Studio panel: ${pill.dataset.view}`);
  });
});

syncPassState();
