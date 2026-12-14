
const $ = (id) => document.getElementById(id);

const gameStage = $("gameStage");
const stageContent = $("stageContent");
const stageResult = $("stageResult");

let audioContext = null;
let soundEnabled = true;
let currentGame = null;
let lastCategory = null;
let lastResult = null;
let rushTimer = null;
let rushStart = 0;
let rushTimeout = null;
let memorySequence = [];
let memoryInput = [];
let memoryRound = 0;
let toastTimer = null;

const saved = JSON.parse(localStorage.getItem("rr3Stats") || "{}");

const stats = {
  points: saved.points || 0,
  games: saved.games || 0,
  legendary: saved.legendary || 0,
  pity: saved.pity || 0,
  bestReaction: saved.bestReaction || 0,
  bestMemory: saved.bestMemory || 0
};

const roasts = {
  everyday: [
    ["📱", "Your phone battery has more commitment issues than your group project."],
    ["⏰", "Your alarm clock has officially applied for a transfer."],
    ["📚", "Your textbook has been waiting so long it started growing a beard."],
    ["🛏️", "Your bed is your biggest supporter. It never lets you go."],
    ["📶", "Your Wi-Fi disappears more often than your motivation."],
    ["🧊", "That fridge has more interesting things inside than your browser history."],
    ["🎧", "Your headphones know more about your problems than your friends do."],
    ["🧹", "Your room isn't messy. It's an archaeological discovery."]
  ],
  fictional: [
    ["🧙", "Harry Potter needed seven books to learn that communication solves half the problems."],
    ["🦇", "Batman has all that money and still refuses to buy a therapist's office."],
    ["🕷️", "Spider-Man's biggest superpower is being late to literally everything."],
    ["🧊", "Elsa built an entire ice palace instead of just explaining herself."],
    ["🦖", "Jurassic Park really thought putting dinosaurs behind a fence was a solid business plan."],
    ["🧽", "SpongeBob has one job and somehow more enthusiasm than the entire office."],
    ["⚡", "The Flash is so fast but somehow every episode still needs a whole hour."],
    ["🦸", "Superman can fly across planets but still needs glasses to keep his identity secret."]
  ]
};

const reactions = {
  highfive: {
    label: "HIGH-FIVE",
    emoji: ["🙌", "🎉", "😎", "💫"],
    messages: [
      ["COMMON", "Good energy detected!", "Keep showing up. Your energy makes ordinary moments better."],
      ["COMMON", "Certified good vibes!", "You just upgraded the mood of this entire room."],
      ["RARE", "Universe approved!", "Your positive energy is officially doing overtime."],
      ["EPIC", "Golden energy unlocked!", "Not everyone brings this kind of energy. Keep it."],
      ["LEGENDARY", "THE MAIN EVENT!", "You have officially won the invisible trophy for being a whole vibe."]
    ]
  },
  roast: {
    label: "ROAST ME",
    emoji: ["🔥", "💀", "🌶️", "😂"],
    messages: [
      ["COMMON", "Gentle reality check!", "Your plans have more plot twists than a television series."],
      ["COMMON", "Loading productivity...", "Your motivation is currently taking a very long tea break."],
      ["RARE", "Friendly fire!", "You say five more minutes like time is unlimited."],
      ["EPIC", "Roasted to perfection!", "Your brain has 37 tabs open and music playing from one you cannot find."],
      ["LEGENDARY", "ROAST ROYALTY!", "Even your calendar has stopped believing in your plans."]
    ]
  },
  hype: {
    label: "HYPE ME UP",
    emoji: ["⚡", "🚀", "👑", "🏆"],
    messages: [
      ["COMMON", "Your time is coming!", "Small steps still move you forward. Keep showing up."],
      ["COMMON", "Built for the journey!", "You don't need perfection. You need progress."],
      ["RARE", "Unstoppable mindset!", "Let your discipline speak louder than your excuses."],
      ["EPIC", "Legend in progress!", "The work you do today is building the person you'll become."],
      ["LEGENDARY", "THE WORLD IS YOURS!", "Dream big. Stay grounded. Work hard. Make it happen."]
    ]
  },
  surprise: {
    label: "SURPRISE ME",
    emoji: ["🎁", "👀", "🌀", "✨"],
    messages: [
      ["COMMON", "Plot twist!", "Your next random conversation could become a favourite memory."],
      ["COMMON", "Unexpected mission!", "Do one small thing today that future-you will appreciate."],
      ["RARE", "Secret side quest!", "Notice something interesting around you that you have never noticed before."],
      ["EPIC", "Mystery unlocked!", "Your challenge: make someone laugh today."],
      ["LEGENDARY", "THE UNIVERSE HAS SPOKEN!", "Try something new, learn something useful and enjoy the adventure."]
    ]
  }
};

// ---------------- SOUND ----------------

function getAudio() {
  if (!soundEnabled) return null;

  const AudioClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioClass) return null;

  if (!audioContext) audioContext = new AudioClass();

  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }

  return audioContext;
}

function tone(frequency, duration = 0.12, volume = 0.05, delay = 0) {
  const ctx = getAudio();
  if (!ctx) return;

  try {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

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
    console.warn("Audio unavailable", error);
  }
}

function sound(type) {
  if (!soundEnabled) return;

  if (type === "click") tone(520, 0.08, 0.035);
  if (type === "success") {
    tone(500, 0.12, 0.05);
    tone(760, 0.18, 0.05, 0.12);
  }
  if (type === "win") {
    tone(500, 0.15, 0.05);
    tone(700, 0.18, 0.06, 0.12);
    tone(950, 0.25, 0.06, 0.25);
  }
  if (type === "legendary") {
    tone(440, 0.22, 0.06);
    tone(660, 0.25, 0.06, 0.16);
    tone(880, 0.3, 0.07, 0.32);
    tone(1100, 0.4, 0.07, 0.5);
  }
  if (type === "wrong") tone(190, 0.2, 0.045);
}

$("soundToggle").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  $("soundToggle").textContent = soundEnabled ? "🔊" : "🔇";
  $("soundToggle").setAttribute(
    "aria-label",
    soundEnabled ? "Mute sound" : "Enable sound"
  );

  if (soundEnabled) {
    sound("click");
    showToast("Sound enabled 🔊");
  } else {
    showToast("Sound muted");
  }
});

// ---------------- GENERAL HELPERS ----------------

function saveStats() {
  localStorage.setItem("rr3Stats", JSON.stringify(stats));
}

function updateStats() {
  $("points").textContent = stats.points;
  $("gamesPlayed").textContent = stats.games;
  $("pointsEarned").textContent = stats.points;
  $("legendaryEarned").textContent = stats.legendary;

  $("pityCount").textContent = `${stats.pity} / 30`;
  $("pityProgress").style.width = `${stats.pity / 30 * 100}%`;

  $("pityMessage").textContent =
    stats.pity === 0
      ? "Legendary chance: 3% per spin. A Legendary reward is guaranteed after 30 consecutive non-Legendary spins."
      : `${stats.pity} consecutive non-Legendary spins. Your next spin has a chance at Legendary, with a guarantee on spin 30.`;

  saveStats();
}

function addPoints(amount) {
  stats.points += amount;
  updateStats();
}

function gameCompleted(points = 0) {
  stats.games++;
  addPoints(points);
  updateStats();
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function mascot(emoji, title, message) {
  $("mascot").textContent = emoji;
  $("mascotTitle").textContent = title;
  $("mascotMessage").textContent = message;
}

function randomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function openGame(name, title, instructions) {
  clearTimeout(rushTimeout);
  clearInterval(rushTimer);

  currentGame = name;
  $("stageKicker").textContent = `ARCADE GAME · ${name.toUpperCase()}`;
  $("stageTitle").textContent = title;
  $("stageInstructions").textContent = instructions;
  stageContent.innerHTML = "";
  stageResult.textContent = "";

  gameStage.hidden = false;
  gameStage.scrollIntoView({ behavior: "smooth", block: "start" });

  sound("click");
}

function closeGame() {
  clearTimeout(rushTimeout);
  clearInterval(rushTimer);
  gameStage.hidden = true;
  currentGame = null;
}

$("closeGame").addEventListener("click", closeGame);

// ---------------- GAME 1: REACTION RUSH ----------------

function startReactionRush() {
  openGame(
    "reaction rush",
    "⚡ Reaction Rush",
    "Tap START. Wait for the screen to turn green, then tap as quickly as possible. Don't tap early!"
  );

  stageContent.innerHTML = `
    <div class="big-symbol">⚡</div>
    <p class="instruction-text">Your reflexes are about to be tested.</p>
    <button class="stage-button" id="rushStart">START CHALLENGE</button>
  `;

  $("rushStart").addEventListener("click", beginRush);
}

function beginRush() {
  sound("click");
  stageResult.textContent = "Wait for GREEN...";

  stageContent.innerHTML = `
    <button class="reaction-target waiting" id="rushTarget">
      WAIT...
    </button>
  `;

  const target = $("rushTarget");

  target.addEventListener("click", () => {
    if (target.dataset.ready !== "yes") {
      clearTimeout(rushTimeout);
      sound("wrong");
      stageResult.textContent = "Too early! False start. Try again.";
      mascot("🤖", "Too impatient!", "The green signal was not ready yet.");
      setTimeout(startReactionRush, 900);
      return;
    }

    const elapsed = Math.round(performance.now() - rushStart);
    const points = elapsed < 220 ? 30 : elapsed < 350 ? 20 : 10;

    sound("win");
    gameCompleted(points);

    if (!stats.bestReaction || elapsed < stats.bestReaction) {
      stats.bestReaction = elapsed;
      saveStats();
    }

    stageContent.innerHTML = `
      <div class="big-symbol">⚡</div>
      <h2>${elapsed} ms</h2>
      <p class="instruction-text">Your reaction time</p>
      <button class="stage-button" id="rushAgain">PLAY AGAIN</button>
    `;

    stageResult.textContent =
      `${elapsed < 220 ? "INCREDIBLE REFLEXES!" : elapsed < 350 ? "NICE REACTION!" : "GOOD TRY!"} +${points} points`;

    $("rushAgain").addEventListener("click", startReactionRush);

    mascot("🚀", "Fast fingers!", `You reacted in ${elapsed} milliseconds.`);
  });

  rushTimeout = setTimeout(() => {
    if (currentGame !== "reaction rush") return;

    target.textContent = "TAP NOW!";
    target.classList.remove("waiting");
    target.classList.add("ready");
    target.dataset.ready = "yes";
    rushStart = performance.now();
    stageResult.textContent = "GO! GO! GO!";
    sound("success");
  }, 1500 + Math.random() * 2500);
}

// ---------------- GAME 2: MEMORY MAYHEM ----------------

const memorySymbols = ["🍕", "🚀", "🐸", "🎯", "🌈", "⚽"];

function startMemory() {
  memoryRound = 1;
  memorySequence = [];
  memoryInput = [];

  openGame(
    "memory mayhem",
    "🧠 Memory Mayhem",
    "Watch the emoji sequence carefully. When it disappears, repeat the sequence in exactly the same order."
  );

  nextMemoryRound();
}

function nextMemoryRound() {
  memoryInput = [];
  memorySequence.push(randomItem(memorySymbols));

  stageContent.innerHTML = `
    <div class="section-kicker">ROUND ${memoryRound}</div>
    <div class="memory-sequence" id="memoryDisplay">Get ready...</div>
    <p class="instruction-text" id="memoryHint">Memorise the sequence.</p>
  `;

  const display = $("memoryDisplay");
  const hint = $("memoryHint");

  let index = 0;

  const showNext = () => {
    if (currentGame !== "memory mayhem") return;

    if (index >= memorySequence.length) {
      display.textContent = "❔ ❔ ❔";
      hint.textContent = "Your turn. Repeat the sequence!";
      showMemoryChoices();
      return;
    }

    display.textContent = memorySequence[index];
    index++;
    setTimeout(showNext, 700);
  };

  setTimeout(showNext, 700);
}

function showMemoryChoices() {
  const options = [...memorySymbols].sort(() => Math.random() - 0.5);

  const container = document.createElement("div");
  container.className = "memory-options";

  options.forEach(symbol => {
    const button = document.createElement("button");
    button.className = "memory-choice";
    button.textContent = symbol;

    button.addEventListener("click", () => {
      memoryInput.push(symbol);
      sound("click");

      const position = memoryInput.length - 1;

      if (memoryInput[position] !== memorySequence[position]) {
        sound("wrong");
        stageResult.textContent =
          `Not quite! You reached round ${memoryRound}. Try again!`;

        gameCompleted(Math.max(0, memoryRound - 1) * 5);
        mascot("😅", "Memory overload!", "That was a tricky sequence. Give it another go.");

        setTimeout(startMemory, 1200);
        return;
      }

      if (memoryInput.length === memorySequence.length) {
        sound("success");

        const earned = memoryRound * 5;
        stageResult.textContent = `Perfect sequence! +${earned} points`;

        if (memoryRound > stats.bestMemory) {
          stats.bestMemory = memoryRound;
          saveStats();
        }

        memoryRound++;

        if (memoryRound > 5) {
          gameCompleted(25);
          stageContent.innerHTML = `
            <div class="big-symbol">🏆</div>
            <h2>MEMORY MASTER!</h2>
            <p class="instruction-text">You completed all five rounds.</p>
            <button class="stage-button" id="memoryAgain">PLAY AGAIN</button>
          `;
          stageResult.textContent = "Challenge complete! +25 bonus points.";
          $("memoryAgain").addEventListener("click", startMemory);
          mascot("👑", "Memory champion!", "You remembered every single sequence!");
        } else {
          gameCompleted(earned);
          setTimeout(nextMemoryRound, 900);
        }
      }
    });

    container.appendChild(button);
  });

  stageContent.appendChild(container);
}

// ---------------- GAME 3: ROAST ROULETTE ----------------

function startRoast() {
  openGame(
    "roast roulette",
    "🔥 Roast Roulette",
    "Choose your target: everyday life or fictional characters. RO-BO will deliver a friendly roast. No real-person attacks."
  );

  stageContent.innerHTML = `
    <div class="big-symbol">🔥</div>
    <p class="instruction-text">Who deserves a comedy roast today?</p>
    <div class="memory-options">
      <button class="roast-choice" id="everydayRoast">🏠 EVERYDAY LIFE</button>
      <button class="roast-choice" id="fictionRoast">🎬 FICTIONAL CHARACTERS</button>
      <button class="roast-choice" id="randomRoast">🎲 SURPRISE ME</button>
    </div>
  `;

  $("everydayRoast").addEventListener("click", () => showRoast("everyday"));
  $("fictionRoast").addEventListener("click", () => showRoast("fictional"));
  $("randomRoast").addEventListener("click", () => {
    showRoast(randomItem(["everyday", "fictional"]));
  });
}

function showRoast(category) {
  const [emoji, line] = randomItem(roasts[category]);

  sound("win");
  gameCompleted(10);

  stageContent.innerHTML = `
    <div class="roast-display">${emoji}</div>
    <div class="section-kicker">${category === "everyday" ? "EVERYDAY LIFE" : "FICTIONAL CHARACTERS"}</div>
    <div class="roast-line">${line}</div>
    <br>
    <button class="stage-button" id="anotherRoast">ROAST AGAIN 🔥</button>
  `;

  stageResult.textContent = "+10 comedy points!";
  $("anotherRoast").addEventListener("click", () => showRoast(category));

  mascot("😂", "RO-BO approves!", "That roast was served extra crispy.");
}

// ---------------- GAME 4: MYSTERY BOX ----------------

function startMystery() {
  openGame(
    "mystery box",
    "🎁 Mystery Box",
    "Choose one of three boxes. Every box contains a surprise point reward. These are free game rewards, not purchases."
  );

  stageContent.innerHTML = `
    <div class="big-symbol">🎁</div>
    <p class="instruction-text">Three boxes. One choice. What's inside?</p>
    <div class="box-row">
      <button class="box-choice" data-box="0">🎁</button>
      <button class="box-choice" data-box="1">🎁</button>
      <button class="box-choice" data-box="2">🎁</button>
    </div>
  `;

  document.querySelectorAll(".box-choice").forEach(button => {
    button.addEventListener("click", () => openMysteryBox(button));
  });
}

function openMysteryBox(chosenButton) {
  const rewards = [
    { points: 5, label: "Small surprise", emoji: "🍬" },
    { points: 10, label: "Nice find!", emoji: "💎" },
    { points: 20, label: "Big surprise!", emoji: "🌟" },
    { points: 50, label: "MEGA REWARD!", emoji: "👑" }
  ];

  const reward = randomItem(rewards);

  document.querySelectorAll(".box-choice").forEach(button => {
    button.disabled = true;
    button.textContent = button === chosenButton ? reward.emoji : "📦";
  });

  sound(reward.points === 50 ? "legendary" : "win");
  gameCompleted(reward.points);

  stageResult.textContent = `You found ${reward.label} +${reward.points} points!`;

  stageContent.innerHTML = `
    <div class="box-reward">${reward.emoji}</div>
    <h2>${reward.label}</h2>
    <p class="instruction-text">You earned ${reward.points} arcade points.</p>
    <button class="stage-button" id="boxAgain">OPEN ANOTHER BOX</button>
  `;

  $("boxAgain").addEventListener("click", startMystery);
  mascot("🤩", "Nice discovery!", `You found ${reward.points} points in your mystery box.`);
}

// ---------------- GAME NAVIGATION ----------------

document.querySelectorAll(".game-card").forEach(card => {
  card.addEventListener("click", () => {
    const game = card.dataset.game;

    if (game === "reaction") startReactionRush();
    if (game === "memory") startMemory();
    if (game === "roast") startRoast();
    if (game === "mystery") startMystery();
  });
});

// ---------------- ORIGINAL REACTION ROULETTE ----------------

function getRarity() {
  // The next spin guarantees Legendary after 29 unsuccessful spins.
  if (stats.pity >= 29) return "LEGENDARY";

  const number = Math.random() * 100;

  if (number < 3) return "LEGENDARY";
  if (number < 15) return "EPIC";
  if (number < 40) return "RARE";
  return "COMMON";
}

function spinRoulette(category) {
  if (!reactions[category]) return;

  lastCategory = category;

  const rarity = getRarity();

  const eligible = reactions[category].messages.filter(
    item => item[0] === rarity
  );

  const chosen = randomItem(eligible);
  const emoji = randomItem(reactions[category].emoji);

  lastResult = {
    category: reactions[category].label,
    rarity,
    emoji,
    title: chosen[1],
    message: chosen[2]
  };

  if (rarity === "LEGENDARY") {
    stats.pity = 0;
    stats.legendary++;
    sound("legendary");
    mascot("👑", "LEGENDARY!", "You actually got it! RO-BO is impressed.");
  } else {
    stats.pity++;
    sound(rarity === "EPIC" || rarity === "RARE" ? "win" : "success");
    mascot("🤖", `${rarity} reward!`, "Another spin, another story. Keep playing!");
  }

  $("resultCategory").textContent = lastResult.category;
  $("resultRarity").textContent = rarity;
  $("resultRarity").dataset.rarity = rarity;
  $("resultVisual").textContent = emoji;
  $("resultTitle").textContent = lastResult.title;
  $("resultMessage").textContent = lastResult.message;

  $("rouletteResult").hidden = false;

  stats.games++;
  updateStats();

  $("rouletteResult").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

document.querySelectorAll(".reaction-card").forEach(card => {
  card.addEventListener("click", () => {
    sound("click");
    spinRoulette(card.dataset.reaction);
  });
});

$("spinAgain").addEventListener("click", () => {
  if (!lastCategory) return;
  sound("click");
  spinRoulette(lastCategory);
});

// ---------------- SHARE RESULT ----------------

$("shareResult").addEventListener("click", async () => {
  if (!lastResult) return;

  const text =
    `🎲 REACTION ROULETTE 3.0\n\n` +
    `${lastResult.emoji} ${lastResult.category}\n` +
    `${lastResult.title}\n\n` +
    `${lastResult.message}\n\n` +
    `🏆 Rarity: ${lastResult.rarity}\n` +
    `Try your luck and play the arcade!`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: "My Reaction Roulette result",
        text
      });
    } catch (error) {
      if (error.name !== "AbortError") copyShare(text);
    }
  } else {
    copyShare(text);
  }
});

async function copyShare(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast("Result copied. Share it with your friends!");
  } catch {
    showToast("Sharing is not supported here.");
  }
}

// ---------------- FIRST VISIT GUIDE ----------------

if (localStorage.getItem("rr3GuideSeen") === "yes") {
  $("guidePanel").hidden = true;
}

$("dismissGuide").addEventListener("click", () => {
  $("guidePanel").hidden = true;
  localStorage.setItem("rr3GuideSeen", "yes");
  mascot("😎", "You're ready!", "Go on then. Show me what you've got.");
  sound("success");
});

// ---------------- INITIAL LOAD ----------------

updateStats();

console.log("🎲 Reaction Roulette 3.0 loaded!");
console.log("⚡ Reaction Rush ready.");
console.log("🧠 Memory Mayhem ready.");
console.log("🔥 Roast Roulette ready.");
console.log("🎁 Mystery Box ready.");