(function () {
  const defaultConfig = {
    stationName: "Bleiker Internradio",
    stationSubtitle: "Intern live-radio fra podkastrommet for elever og ansatte på skolens nett.",
    vpnName: "Internt nett / GlobalProtect VPN",
    streamLabel: "Icecast /live",
    streamUrl: "http://10.12.3.180:8000/live"
  };

  const config = Object.assign({}, defaultConfig, window.RADIO_CONFIG || {});
  const queryStreamUrl = new URLSearchParams(window.location.search).get("stream");
  let streamUrl = queryStreamUrl || config.streamUrl;
  let visualFrame = 0;
  let phase = 0;

  const audio = document.getElementById("radioAudio");
  const canvas = document.getElementById("signalCanvas");
  const ctx = canvas.getContext("2d");
  const playButton = document.getElementById("playButton");
  const playIcon = document.getElementById("playIcon");
  const playLabel = document.getElementById("playLabel");
  const statusPill = document.getElementById("statusPill");
  const statusText = document.getElementById("statusText");
  const streamUrlInput = document.getElementById("streamUrlInput");
  const streamForm = document.getElementById("streamForm");
  const resetStreamButton = document.getElementById("resetStreamButton");
  const volumeSlider = document.getElementById("volumeSlider");

  document.getElementById("station-title").textContent = config.stationName;
  document.getElementById("station-subtitle").textContent = config.stationSubtitle;
  document.getElementById("vpnLabel").textContent = config.vpnName;
  document.getElementById("streamLabel").textContent = config.streamLabel;

  function setStreamUrl(nextUrl) {
    streamUrl = nextUrl.trim();
    streamUrlInput.value = streamUrl;
    audio.pause();
    audio.removeAttribute("src");
    audio.src = streamUrl;
  }

  function setStatus(kind, label) {
    statusPill.className = `status-pill is-${kind}`;
    statusText.textContent = label;
  }

  function setPlayingUi(isPlaying) {
    playIcon.className = isPlaying ? "control-icon pause" : "control-icon play";
    playLabel.textContent = isPlaying ? "Pause" : "Spill av";
    playButton.setAttribute(
      "aria-label",
      isPlaying ? "Sett direktesendingen på pause" : "Spill av direktesendingen"
    );
    document.body.classList.toggle("is-playing", isPlaying);
  }

  async function togglePlayback() {
    if (!audio.src) {
      setStatus("error", "Mangler URL");
      return;
    }

    if (!audio.paused) {
      audio.pause();
      return;
    }

    try {
      setStatus("connecting", "Kobler til");
      await audio.play();
    } catch (error) {
      setStatus("error", "Ingen kontakt");
      setPlayingUi(false);
    }
  }

  function drawSignal() {
    const width = canvas.width;
    const height = canvas.height;
    const centerY = height * 0.52;
    const playing = !audio.paused && !audio.ended;
    const energy = playing ? 1 : 0.35;

    phase += playing ? 0.055 : 0.018;
    ctx.clearRect(0, 0, width, height);

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#f7fbf8");
    gradient.addColorStop(0.52, "#e7f1ed");
    gradient.addColorStop(1, "#fff4da");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "rgba(33, 47, 45, 0.12)";
    ctx.lineWidth = 2;
    for (let x = 80; x < width; x += 115) {
      ctx.beginPath();
      ctx.moveTo(x, 34);
      ctx.lineTo(x, height - 58);
      ctx.stroke();
    }

    ctx.strokeStyle = playing ? "rgba(0, 137, 120, 0.88)" : "rgba(85, 103, 99, 0.56)";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let x = 0; x <= width; x += 8) {
      const t = x / width;
      const carrier = Math.sin(t * 18 + phase) * 58 * energy;
      const detail = Math.sin(t * 54 - phase * 1.7) * 18 * energy;
      const y = centerY + carrier + detail;
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    ctx.strokeStyle = "rgba(204, 101, 42, 0.42)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 10) {
      const t = x / width;
      const y = centerY + Math.sin(t * 28 - phase * 0.7) * 38 * energy;
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    ctx.fillStyle = "rgba(27, 29, 29, 0.76)";
    ctx.fillRect(width * 0.49, height * 0.18, 14, height * 0.58);
    ctx.beginPath();
    ctx.moveTo(width * 0.5 + 7, height * 0.18);
    ctx.lineTo(width * 0.43, height * 0.38);
    ctx.lineTo(width * 0.57, height * 0.38);
    ctx.closePath();
    ctx.fill();

    visualFrame = requestAnimationFrame(drawSignal);
  }

  playButton.addEventListener("click", togglePlayback);

  volumeSlider.addEventListener("input", () => {
    audio.volume = Number(volumeSlider.value) / 100;
  });

  streamForm.addEventListener("submit", (event) => {
    event.preventDefault();
    setStreamUrl(streamUrlInput.value);
    setStatus("idle", "Oppdatert");
    setPlayingUi(false);
  });

  resetStreamButton.addEventListener("click", () => {
    setStreamUrl(config.streamUrl);
    setStatus("idle", "Klar");
    setPlayingUi(false);
  });

  audio.addEventListener("playing", () => {
    setStatus("live", "Sender live");
    setPlayingUi(true);
  });
  audio.addEventListener("pause", () => {
    setStatus("idle", "Pauset");
    setPlayingUi(false);
  });
  audio.addEventListener("waiting", () => setStatus("connecting", "Buffer"));
  audio.addEventListener("stalled", () => setStatus("connecting", "Venter"));
  audio.addEventListener("error", () => {
    setStatus("error", "Ingen kontakt");
    setPlayingUi(false);
  });

  audio.volume = Number(volumeSlider.value) / 100;
  setStreamUrl(streamUrl);
  setStatus("idle", "Klar");
  setPlayingUi(false);
  drawSignal();

  window.addEventListener("pagehide", () => cancelAnimationFrame(visualFrame));
})();
