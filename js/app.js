const freqSlider = document.getElementById("freqSlider");
const distSlider = document.getElementById("distSlider");
const noiseSlider = document.getElementById("noiseSlider");

const visualizer = new SignalVisualizer(
  document.getElementById("scopeCanvas"),
  document.getElementById("spectrumCanvas")
);

let useMic = false;
let analyser = null;
let micArray = null;

function updateUI() {
  const freq = Number(freqSlider.value);
  const dist = Number(distSlider.value);
  const noise = Number(noiseSlider.value);

  document.getElementById("freqVal").textContent = `${freq} MHz`;
  document.getElementById("distVal").textContent = `${dist} m`;
  document.getElementById("noiseVal").textContent = `${noise}%`;

  const m = SignalEngine.calculateMetrics(freq, dist, noise);
  document.getElementById("wavelengthOut").textContent = m.wavelength;
  document.getElementById("antennaOut").textContent = m.quarterAntenna;
  document.getElementById("powerOut").textContent = m.receivedPower;
  document.getElementById("snrReadout").textContent = `SNR: ${m.snr} dB`;

  const badge = document.getElementById("statusBadge");
  badge.textContent = m.status;
  badge.className = `badge ${m.statusClass}`;
}

function animate() {
  if (useMic && analyser) {
    analyser.getByteTimeDomainData(micArray);
    visualizer.drawSimulated(Number(freqSlider.value), Number(distSlider.value), Number(noiseSlider.value), micArray);
  } else {
    visualizer.drawSimulated(Number(freqSlider.value), Number(distSlider.value), Number(noiseSlider.value));
  }
  requestAnimationFrame(animate);
}

[freqSlider, distSlider, noiseSlider].forEach(el => el.addEventListener("input", updateUI));

// প্রিসেট বাটনসমূহ
document.querySelectorAll(".preset-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const type = btn.dataset.preset;
    if (type === "clean") { distSlider.value = 30; noiseSlider.value = 8; }
    if (type === "distant") { distSlider.value = 850; noiseSlider.value = 25; }
    if (type === "jammed") { distSlider.value = 200; noiseSlider.value = 92; }
    updateUI();
  });
});

// মাইক্রোফোন ও জেনারেটর মোড পরিবর্তন
document.getElementById("simModeBtn").addEventListener("click", (e) => {
  useMic = false;
  e.target.classList.add("active");
  document.getElementById("micModeBtn").classList.remove("active");
});

document.getElementById("micModeBtn").addEventListener("click", async (e) => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audioCtx = new AudioContext();
    const src = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    micArray = new Uint8Array(analyser.frequencyBinCount);
    src.connect(analyser);
    useMic = true;
    e.target.classList.add("active");
    document.getElementById("simModeBtn").classList.remove("active");
  } catch {
    alert("মাইক্রোফোন পারমিশন পাওয়া যায়নি।");
  }
});

// ৩টি অ্যাড দেখে DIY RF গাইড আনলক করার লজিক
let adsWatched = Number(localStorage.getItem("js_signalcraft_rf_ads") || 0);
const guideModal = document.getElementById("guideModal");
const watchAdBtn = document.getElementById("watchAdBtn");
const adScreen = document.getElementById("adScreen");

function refreshGuideGate() {
  document.getElementById("adCount").textContent = adsWatched;
  if (adsWatched >= 3) {
    document.getElementById("adGateBox").classList.add("hidden");
    document.getElementById("unlockedGuide").classList.remove("hidden");
  } else {
    watchAdBtn.textContent = `অ্যাড দেখুন (${adsWatched + 1}/3)`;
  }
}

document.getElementById("openGuideBtn").addEventListener("click", () => {
  refreshGuideGate();
  guideModal.classList.remove("hidden");
});

document.getElementById("closeGuideBtn").addEventListener("click", () => {
  guideModal.classList.add("hidden");
});

watchAdBtn.addEventListener("click", () => {
  watchAdBtn.disabled = true;
  adScreen.classList.remove("hidden");
  let sec = 5;
  document.getElementById("adTimer").textContent = `${sec}s`;

  // এখানে ডোমেইন নেওয়ার পর আপনার অ্যাড নেটওয়ার্কের Rewarded/Interstitial কল বসাবেন
  const timer = setInterval(() => {
    sec--;
    document.getElementById("adTimer").textContent = `${sec}s`;
    if (sec <= 0) {
      clearInterval(timer);
      adsWatched++;
      localStorage.setItem("js_signalcraft_rf_ads", adsWatched);
      adScreen.classList.add("hidden");
      watchAdBtn.disabled = false;
      refreshGuideGate();
    }
  }, 1000);
});

// Privacy Policy ও Terms & Conditions হ্যান্ডলার
const legalModal = document.getElementById("legalModal");
const legalTitle = document.getElementById("legalTitle");
const legalBody = document.getElementById("legalBody");

function openLegal(type) {
  if (type === "privacy") {
    legalTitle.textContent = "Privacy Policy — JS SignalCraft";
    legalBody.innerHTML = `
      <p><strong>JS SignalCraft</strong> ("RF Wave & Spectrum Lab") ব্যবহারকারীদের গোপনীয়তাকে সম্মান করে।</p>
      <ul>
        <li><strong>ব্রাউজার-ভিত্তিক প্রসেসিং:</strong> তরঙ্গ, দূরত্ব ও নয়েজ সিমুলেশন আপনার ব্রাউজারেই চলে; কোনো সিমুলেশন ডেটা আমাদের সার্ভারে সংরক্ষণ করা হয় না।</li>
        <li><strong>মাইক্রোফোন অনুমতি:</strong> আপনি "Mic / Live Sound" মোড চালু করলে ব্রাউজার মাইক্রোফোন ব্যবহার করে শুধু লাইভ ভিজ্যুয়ালাইজেশনের জন্য; অডিও রেকর্ড বা সংরক্ষণ করা হয় না।</li>
        <li><strong>LocalStorage ও বিজ্ঞাপন:</strong> DIY গাইড আনলকের অগ্রগতি (৩টি অ্যাড) আপনার ব্রাউজারের <code>localStorage</code>-এ রাখা হয়। ভবিষ্যতে বিজ্ঞাপন নেটওয়ার্ক (যেমন Google AdSense) সক্রিয় হলে বিজ্ঞাপন পার্টনাররা কুকি বা বিজ্ঞাপন-সংশ্লিষ্ট তথ্য ব্যবহার করতে পারে।</li>
      </ul>
    `;
  } else {
    legalTitle.textContent = "Terms & Conditions — JS SignalCraft";
    legalBody.innerHTML = `
      <p><strong>JS SignalCraft</strong>-এর এই ওয়েবসাইট ও ল্যাব ব্যবহারের মাধ্যমে আপনি নিচের শর্তাবলিতে সম্মত হচ্ছেন:</p>
      <ul>
        <li><strong>শিক্ষামূলক ও সিমুলেশন উদ্দেশ্য:</strong> এই ল্যাবের তরঙ্গ, দূরত্ব, ইন্টারফেয়ারেন্স ও অ্যান্টেনা হিসাব শেখা ও পরীক্ষার জন্য তৈরি; এগুলো আনুষ্ঠানিক রেডিও বা টেলিকম সার্টিফিকেশনের বিকল্প নয়।</li>
        <li><strong>আইনসম্মত ব্যবহার:</strong> DIY রিসিভার গাইড শুধুমাত্র বৈধ ও অনুমোদিত ফ্রিকোয়েন্সি পর্যবেক্ষণের জন্য। স্থানীয় আইন লঙ্ঘন করে কোনো রেডিও ট্রান্সমিশন বা সিগন্যাল বিঘ্ন ঘটানো সম্পূর্ণ নিষিদ্ধ।</li>
        <li><strong>দায়বদ্ধতা:</strong> ওয়েবসাইটটি "যেমন আছে" (as-is) ভিত্তিতে দেওয়া হয়; হার্ডওয়্যার ক্রয়, সংযোগ বা ব্যবহারের ফলে কোনো ক্ষতির দায় JS SignalCraft বহন করে না।</li>
      </ul>
    `;
  }
  legalModal.classList.remove("hidden");
}

const privacyLink = document.getElementById("privacyLink");
const termsLink = document.getElementById("termsLink");

if (typeof SiteConfig !== "undefined") {
  if (SiteConfig.privacyUrl) privacyLink.href = SiteConfig.privacyUrl;
  if (SiteConfig.termsUrl) termsLink.href = SiteConfig.termsUrl;
}

privacyLink.addEventListener("click", (e) => {
  if (!SiteConfig?.privacyUrl) {
    e.preventDefault();
    openLegal("privacy");
  }
});

termsLink.addEventListener("click", (e) => {
  if (!SiteConfig?.termsUrl) {
    e.preventDefault();
    openLegal("terms");
  }
});

document.getElementById("closeLegalBtn").addEventListener("click", () => {
  legalModal.classList.add("hidden");
});

updateUI();
animate();