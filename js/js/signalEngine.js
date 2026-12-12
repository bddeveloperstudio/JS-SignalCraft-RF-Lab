const SignalEngine = {
  brand: "JS SignalCraft",
  calculateMetrics(freqMHz, distanceMeters, noisePercent) {
    const c = 299792458; // আলোর গতি (m/s)
    const wavelength = c / (freqMHz * 1e6);
    const quarterAntennaCm = (wavelength / 4) * 100;

    // দূরত্ব ও ফ্রিকোয়েন্সি অনুযায়ী আনুমানিক সিগন্যাল শক্তি (dBm)
    const pathLoss = 20 * Math.log10(Math.max(distanceMeters, 1)) + 20 * Math.log10(freqMHz) - 27.55;
    const receivedPower = Math.round(10 - pathLoss);

    // Signal-to-Noise Ratio (SNR) হিসাব
    const snr = Math.max(-15, Math.round(45 - (distanceMeters / 35) - (noisePercent * 0.55)));

    let status = "Clean Lock";
    let statusClass = "clean";
    if (snr < 5) {
      status = "Signal Jammed / Lost";
      statusClass = "lost";
    } else if (snr < 16) {
      status = "Degraded / Noisy";
      statusClass = "warn";
    }

    return {
      wavelength: wavelength.toFixed(2) + " m",
      quarterAntenna: quarterAntennaCm.toFixed(1) + " cm",
      receivedPower: receivedPower + " dBm",
      snr,
      status,
      statusClass
    };
  }
};