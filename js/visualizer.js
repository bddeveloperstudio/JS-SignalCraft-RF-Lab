class SignalVisualizer {
  constructor(scopeCanvas, spectrumCanvas) {
    this.scopeCtx = scopeCanvas.getContext("2d");
    this.specCtx = spectrumCanvas.getContext("2d");
    this.scopeW = scopeCanvas.width;
    this.scopeH = scopeCanvas.height;
    this.specW = spectrumCanvas.width;
    this.specH = spectrumCanvas.height;
    this.phase = 0;
  }

  drawSimulated(freqMHz, distanceM, noisePct, micData = null) {
    const sCtx = this.scopeCtx;
    const fCtx = this.specCtx;

    sCtx.clearRect(0, 0, this.scopeW, this.scopeH);
    fCtx.clearRect(0, 0, this.specW, this.specH);

    // 1. ওসিলোস্কোপ গ্রাফ (Time Domain)
    sCtx.strokeStyle = "#00e5a8";
    sCtx.lineWidth = 2;
    sCtx.beginPath();

    const attenuation = Math.max(0.15, 1 - distanceM / 1200);
    const noiseAmp = (noisePct / 100) * 45;
    const cycles = (freqMHz / 100) * 3;

    for (let x = 0; x < this.scopeW; x++) {
      let y;
      if (micData) {
        const idx = Math.floor((x / this.scopeW) * micData.length);
        y = (micData[idx] / 255) * this.scopeH;
      } else {
        const t = (x / this.scopeW) * Math.PI * 2 * cycles + this.phase;
        const cleanWave = Math.sin(t) * (this.scopeH * 0.34 * attenuation);
        const randomNoise = (Math.random() - 0.5) * 2 * noiseAmp;
        y = this.scopeH / 2 + cleanWave + randomNoise;
      }
      if (x === 0) sCtx.moveTo(x, y);
      else sCtx.lineTo(x, y);
    }
    sCtx.stroke();

    // 2. স্পেকট্রাম গ্রাফ (Frequency Domain)
    const bars = 64;
    const barW = this.specW / bars;
    const peakIndex = Math.floor(((freqMHz - 50) / 950) * (bars - 1));

    for (let i = 0; i < bars; i++) {
      let height;
      if (micData) {
        const idx = Math.floor((i / bars) * (micData.length / 2));
        height = (micData[idx] / 255) * (this.specH - 20);
      } else {
        const distFromPeak = Math.abs(i - peakIndex);
        const carrierHeight = distFromPeak === 0 ? 150 * attenuation : Math.max(0, (90 - distFromPeak * 35) * attenuation);
        const noiseFloor = (noisePct / 100) * 110 * Math.random() + 10;
        height = Math.min(this.specH - 12, Math.max(carrierHeight, noiseFloor));
      }

      fCtx.fillStyle = i === peakIndex && !micData ? "#00e5a8" : "#2d6cdf";
      fCtx.fillRect(i * barW + 2, this.specH - height, barW - 4, height);
    }

    this.phase += 0.12;
  }
}