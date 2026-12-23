const recordBtn = document.getElementById("recordBtn");
const playBtn = document.getElementById("playBtn");
const passBtn = document.getElementById("passBtn");
const passModal = document.getElementById("passModal");
const unlockDemoBtn = document.getElementById("unlockDemoBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const controlsEl = document.getElementById("controls");

const statusEl = document.createElement("p");
statusEl.className = "status";
statusEl.textContent = "Ready to record.";
if (controlsEl && controlsEl.parentNode) {
  controlsEl.insertAdjacentElement("afterend", statusEl);
}

let mediaRecorder = null;
let audioChunks = [];
let audioBlob = null;
let audioUrl = null;
let audioPlayer = new Audio();
let isRecording = false;
let creatorPassUnlocked = false;

function setStatus(msg) {
  statusEl.textContent = msg;
}

function openModal() {
  if (!passModal) return;
  passModal.classList.remove("hidden");
}

function closeModal() {
  if (!passModal) return;
  passModal.classList.add("hidden");
}

async function startRecording() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setStatus("Microphone access is not supported in this browser.");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      audioBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType || "audio/webm" });

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      audioUrl = URL.createObjectURL(audioBlob);
      audioPlayer.src = audioUrl;

      if (playBtn) {
        playBtn.disabled = false;
      }
      setStatus("Recording saved. Ready to play.");
    };

    mediaRecorder.start();
    isRecording = true;
    if (recordBtn) {
      recordBtn.textContent = "Stop";
      recordBtn.classList.add("recording");
    }
    if (playBtn) {
      playBtn.disabled = true;
    }
    setStatus("Recording... Tap Stop when finished.");
  } catch (err) {
    setStatus("Microphone permission denied or unavailable.");
  }
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
  isRecording = false;
  if (recordBtn) {
    recordBtn.textContent = "Record";
    recordBtn.classList.remove("recording");
  }
}

if (recordBtn) {
  recordBtn.addEventListener("click", () => {
    if (!isRecording) {
      startRecording();
    } else {
      stopRecording();
    }
  });
}

if (playBtn) {
  playBtn.addEventListener("click", () => {
    if (!audioUrl) return;
    audioPlayer.currentTime = 0;
    audioPlayer.play();
    setStatus("Playing recorded track...");
  });
}

audioPlayer.addEventListener("ended", () => {
  setStatus("Playback finished.");
});

if (passBtn) {
  passBtn.addEventListener("click", () => {
    openModal();
  });
}

if (closeModalBtn) {
  closeModalBtn.addEventListener("click", () => {
    closeModal();
  });
}

if (passModal) {
  passModal.addEventListener("click", (event) => {
    if (event.target === passModal) {
      closeModal();
    }
  });
}

if (unlockDemoBtn) {
  unlockDemoBtn.addEventListener("click", () => {
    creatorPassUnlocked = true;
    closeModal();
    if (passBtn) {
      passBtn.textContent = "Creator Pass Unlocked";
    }
    setStatus("Creator Pass ($3.99) demo unlocked.");
  });
}
