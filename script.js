
const reactions = {
  highfive: {
    label: "HIGH-FIVE",
    emoji: ["🙌", "🎉", "😎", "💫"],
    messages: [
      { rarity: "COMMON", title: "Good energy detected!", message: "Whatever you're doing, keep going. Your vibe is contagious." },
      { rarity: "COMMON", title: "Certified legend!", message: "You just made an ordinary moment a little more extraordinary." },
      { rarity: "RARE", title: "The universe approves!", message: "Something good is coming. Keep that positive energy alive." },
      { rarity: "EPIC", title: "Golden energy unlocked!", message: "Not everyone brings this kind of energy. Keep being you." },
      { rarity: "LEGENDARY", title: "THE MAIN EVENT!", message: "You just won the invisible trophy for being an absolute vibe." }
    ]
  },

  roast: {
    label: "ROAST ME",
    emoji: ["🔥", "💀", "🌶️", "😂"],
    messages: [
      { rarity: "COMMON", title: "A gentle reality check!", message: "Your plans have more plot twists than a TV series." },
      { rarity: "COMMON", title: "Loading productivity...", message: "Your motivation is currently on a tea break." },
      { rarity: "RARE", title: "Friendly fire!", message: "You say 'five more minutes' like time is unlimited." },
      { rarity: "EPIC", title: "Roasted to perfection!", message: "Your brain has 37 tabs open and somehow music is playing from one of them." },
      { rarity: "LEGENDARY", title: "THE ROAST CHAMPION!", message: "Even your alarm clock has stopped believing in your promises." }
    ]
  },

  hype: {
    label: "HYPE ME UP",
    emoji: ["⚡", "🚀", "👑", "🏆"],
    messages: [
      { rarity: "COMMON", title: "Your time is coming!", message: "Small steps still move you forward. Keep showing up." },
      { rarity: "COMMON", title: "Built for the journey!", message: "You don't need to be perfect. You need to keep improving." },
      { rarity: "RARE", title: "Unstoppable mindset!", message: "Let your discipline speak louder than your excuses." },
      { rarity: "EPIC", title: "Legend in progress!", message: "The work you're doing today is building the person you'll become." },
      { rarity: "LEGENDARY", title: "THE WORLD IS YOURS!", message: "Dream big. Stay grounded. Work hard. Make it happen." }
    ]
  },

  surprise: {
    label: "SURPRISE ME",
    emoji: ["🎁", "👀", "🌀", "✨"],
    messages: [
      { rarity: "COMMON", title: "Plot twist!", message: "Your next random conversation might become your favourite memory." },
      { rarity: "COMMON", title: "Unexpected mission!", message: "Do one small thing today that future-you will appreciate." },
      { rarity: "RARE", title: "Secret side quest!", message: "Find something interesting around you that you've never noticed before." },
      { rarity: "EPIC", title: "Mystery unlocked!", message: "Your challenge: make someone laugh today. Mission accepted?" },
      { rarity: "LEGENDARY", title: "THE UNIVERSE HAS SPOKEN!", message: "This is your sign to try something new, learn something useful, and enjoy the adventure." }
    ]
  }
};

const rarityWeights = [
  { name: "COMMON", weight: 60 },
  { name: "RARE", weight: 25 },
  { name: "EPIC", weight: 12 },
  { name: "LEGENDARY", weight: 3 }
];

const cards = document.querySelectorAll(".reaction-card");
const resultArea = document.getElementById("resultArea");
const resultCard = document.getElementById("resultCard");
const resultLabel = document.getElementById("resultLabel");
const resultRarity = document.getElementById("resultRarity");
const resultEmoji = document.getElementById("resultEmoji");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const effectsLayer = document.getElementById("effectsLayer");

const againButton = document.getElementById("againButton");
const shareButton = document.getElementById("shareButton");
const soundToggle = document.getElementById("soundToggle");
const soundIcon = document.getElementById("soundIcon");
const toast = document.getElementById("toast");

let lastCategory = null;
let lastResult = null;
let soundEnabled = true;
let audioContext = null;
let toastTimeout;

// Saved statistics
const savedStats = JSON.parse(
  localStorage.getItem("reactionRouletteStats") || "{}"
);

let stats = {
  total: savedStats.total || 0,
  rare: savedStats.rare || 0,
  legendary: savedStats.legendary || 0
};

updateStats();

// Sound engine
function getAudioContext() {
  if (!soundEnabled) return null;

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return null;

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }

  return audioContext;
}

function playTone(frequency, duration, type = "sine", volume = 0.07, delay = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(
      frequency,
      ctx.currentTime + delay
    );

    gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(
      volume,
      ctx.currentTime + delay + 0.02
    );
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + delay + duration
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(ctx.currentTime + delay);
    oscillator.stop(ctx.currentTime + delay + duration + 0.03);
  } catch (error) {
    console.warn("Sound could not be played:", error);
  }
}

function playSound(type) {
  if (!soundEnabled) return;

  if (type === "click") {
    playTone(520, 0.09, "sine", 0.035);
  }

  if (type === "reveal") {
    playTone(420, 0.13, "sine", 0.055);
    playTone(620, 0.18, "sine", 0.055, 0.12);
    playTone(850, 0.24, "sine", 0.06, 0.25);
  }

  if (type === "rare") {
    playTone(550, 0.18, "triangle", 0.06);
    playTone(740, 0.22, "triangle", 0.06, 0.13);
    playTone(980, 0.3, "triangle", 0.07, 0.26);
  }

  if (type === "legendary") {
    playTone(440, 0.25, "triangle", 0.07);
    playTone(660, 0.25, "triangle", 0.07, 0.16);
    playTone(880, 0.35, "triangle", 0.07, 0.32);
    playTone(1100, 0.45, "sine", 0.07, 0.48);
  }
}

// Sound toggle
function updateSoundButton() {
  soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
  soundToggle.setAttribute(
    "aria-label",
    soundEnabled ? "Mute sound" : "Enable sound"
  );
  soundToggle.title = soundEnabled ? "Mute sound" : "Enable sound";
}

soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  updateSoundButton();

  if (soundEnabled) {
    getAudioContext();
    playSound("click");
    showToast("Sound enabled 🔊");
  } else {
    showToast("Sound muted 🔇");
  }
});

updateSoundButton();

// Random rarity
function getRandomRarity() {
  const number = Math.random() * 100;
  let total = 0;

  for (const rarity of rarityWeights) {
    total += rarity.weight;

    if (number < total) {
      return rarity.name;
    }
  }

  return "COMMON";
}

function getRandomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function getReactionResult(category) {
  const categoryData = reactions[category];
  const rarity = getRandomRarity();

  // Choose a message that matches the rarity.
  const matchingMessages = categoryData.messages.filter(
    item => item.rarity === rarity
  );

  const message = getRandomItem(matchingMessages);
  const emoji = getRandomItem(categoryData.emoji);

  return {
    category: categoryData.label,
    rarity,
    title: message.title,
    message: message.message,
    emoji
  };
}

// Particles
function triggerParticles(rarity) {
  effectsLayer.innerHTML = "";

  const normalParticles = ["✨", "⭐", "💫"];
  const rareParticles = ["💎", "🌟", "✨", "⚡"];
  const legendaryParticles = ["👑", "🏆", "🌟", "💎", "✨"];

  let particles = normalParticles;
  let count = 14;

  if (rarity === "RARE") {
    particles = rareParticles;
    count = 20;
  }

  if (rarity === "EPIC") {
    particles = rareParticles;
    count = 26;
  }

  if (rarity === "LEGENDARY") {
    particles = legendaryParticles;
    count = 34;
  }

  for (let i = 0; i < count; i++) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.textContent = getRandomItem(particles);

    const angle = Math.random() * Math.PI * 2;
    const distance = 60 + Math.random() * 150;

    particle.style.setProperty(
      "--x",
      `${Math.cos(angle) * distance}px`
    );

    particle.style.setProperty(
      "--y",
      `${Math.sin(angle) * distance}px`
    );

    particle.style.setProperty(
      "--delay",
      `${Math.random() * 0.2}s`
    );

    effectsLayer.appendChild(particle);
  }

  setTimeout(() => {
    effectsLayer.innerHTML = "";
  }, 1600);
}

// Display result
function showResult(category) {
  if (!reactions[category]) return;

  lastCategory = category;
  lastResult = getReactionResult(category);

  resultLabel.textContent = lastResult.category;
  resultRarity.textContent = lastResult.rarity;
  resultRarity.dataset.rarity = lastResult.rarity;

  resultEmoji.textContent = lastResult.emoji;
  resultTitle.textContent = lastResult.title;
  resultMessage.textContent = lastResult.message;

  resultCard.classList.remove("reveal");
  resultEmoji.classList.remove("animate");

  // Restart the animations
  void resultCard.offsetWidth;

  resultCard.classList.add("reveal");
  resultEmoji.classList.add("animate");

  triggerParticles(lastResult.rarity);

  stats.total++;

  if (
    lastResult.rarity === "RARE" ||
    lastResult.rarity === "EPIC"
  ) {
    stats.rare++;
  }

  if (lastResult.rarity === "LEGENDARY") {
    stats.legendary++;
  }

  saveStats();
  updateStats();

  resultArea.hidden = false;

  if (lastResult.rarity === "LEGENDARY") {
    playSound("legendary");
  } else if (lastResult.rarity === "RARE" || lastResult.rarity === "EPIC") {
    playSound("rare");
  } else {
    playSound("reveal");
  }

  setTimeout(() => {
    resultArea.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }, 100);
}

// Card clicks
cards.forEach(card => {
  card.addEventListener("click", () => {
    playSound("click");
    showResult(card.dataset.reaction);
  });
});

// Spin again
againButton.addEventListener("click", () => {
  if (lastCategory) {
    playSound("click");
    showResult(lastCategory);
  }
});

// Statistics
function saveStats() {
  localStorage.setItem(
    "reactionRouletteStats",
    JSON.stringify(stats)
  );
}

function updateStats() {
  document.getElementById("spinCount").textContent = stats.total;
  document.getElementById("totalSpins").textContent = stats.total;
  document.getElementById("rareCount").textContent = stats.rare;
  document.getElementById("legendaryCount").textContent = stats.legendary;
}

// Share result
async function shareResult() {
  if (!lastResult) return;

  const shareText =
    `🎲 REACTION ROULETTE\n\n` +
    `${lastResult.emoji} ${lastResult.category}\n` +
    `${lastResult.title}\n\n` +
    `${lastResult.message}\n\n` +
    `🏆 Rarity: ${lastResult.rarity}\n\n` +
    `What's your vibe today? Try Reaction Roulette!`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: "My Reaction Roulette Result",
        text: shareText
      });
    } catch (error) {
      if (error.name !== "AbortError") {
        copyResult(shareText);
      }
    }
  } else {
    copyResult(shareText);
  }
}

async function copyResult(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast("Result copied! Share it with your friends.");
  } catch {
    showToast("Sharing isn't supported in this browser.");
  }
}

shareButton.addEventListener("click", shareResult);

// Toast notifications
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

console.log("🎲 Reaction Roulette 2.0 loaded!");
console.log("🔊 Sound engine ready.");
console.log("✨ Good vibes. Random results. Let's play!");
