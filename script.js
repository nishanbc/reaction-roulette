
/* =====================================
   REACTION ROULETTE
   Interactive Game Engine
===================================== */


/* 1. GAME CONTENT */

const reactions = {

  highfive: {
    label: "CERTIFIED W",
    color: "#fb7185",

    messages: [
      {
        emoji: "🏆",
        title: "BRO, THAT'S A MASSIVE W!",
        message: "You survived another day of responsibilities, random problems and unexpected plot twists. That's already an achievement."
      },
      {
        emoji: "👑",
        title: "MAIN CHARACTER ENERGY!",
        message: "Some people wait for opportunities. You're out here creating your own storyline. Keep going."
      },
      {
        emoji: "💀",
        title: "YOU ACTUALLY DID IT?",
        message: "The expectations were low, the plot was unpredictable, but somehow you delivered. Respect."
      },
      {
        emoji: "📈",
        title: "CHARACTER DEVELOPMENT!",
        message: "Remember when this felt impossible? Look at you now. The progress is real, even when nobody notices."
      },
      {
        emoji: "🇳🇵",
        title: "NEPALI LEGEND STATUS!",
        message: "Electricity may disappear, plans may change and the internet may lag. But your comeback? Unstoppable."
      }
    ]
  },


  roast: {
    label: "FRIENDLY FIRE",
    color: "#f97316",

    messages: [
      {
        emoji: "💀",
        title: "YOUR WIFI HAS MORE COMMITMENT.",
        message: "You said 'five more minutes' three hours ago. Even your alarm has stopped believing in you."
      },
      {
        emoji: "📚",
        title: "EXAM SEASON FINAL BOSS.",
        message: "Your syllabus is asking where you've been. At this point, even the textbook is considering a new student."
      },
      {
        emoji: "🫠",
        title: "BRO IS STILL LOADING.",
        message: "Your brain has 37 tabs open, 12 are frozen and one is playing music. Nobody knows which."
      },
      {
        emoji: "📱",
        title: "SCREEN TIME CHAMPION.",
        message: "You picked up your phone to check one notification. Congratulations, you've discovered three new apps and forgotten why you came."
      },
      {
        emoji: "🗓️",
        title: "THE TOMORROW SPECIALIST.",
        message: "Your favourite motivational sentence is 'I'll start tomorrow.' Tomorrow has filed a complaint."
      }
    ]
  },


  hype: {
    label: "POWER ACTIVATED",
    color: "#60a5fa",

    messages: [
      {
        emoji: "🚀",
        title: "YOUR STORY IS STILL LOADING.",
        message: "Don't judge your entire future by one difficult chapter. You're learning things that your future self will thank you for."
      },
      {
        emoji: "⚡",
        title: "STOP UNDERESTIMATING YOURSELF.",
        message: "You don't need everyone to believe in your plans. You need to keep showing up and make your work speak."
      },
      {
        emoji: "🦁",
        title: "QUIET WORK. LOUD RESULTS.",
        message: "Not every victory needs an audience. Sometimes the most important progress happens when nobody is watching."
      },
      {
        emoji: "🎯",
        title: "ONE STEP. THEN ANOTHER.",
        message: "You don't have to figure out your entire life today. Just make the next decision a good one."
      },
      {
        emoji: "🔥",
        title: "YOUR COMEBACK IS YOUR BUSINESS.",
        message: "Forget trying to impress everyone. Build skills, keep your promises to yourself and let your progress do the talking."
      }
    ]
  },


  surprise: {
    label: "UNEXPECTED EVENT",
    color: "#facc15",

    messages: [
      {
        emoji: "🔮",
        title: "A PLOT TWIST IS COMING.",
        message: "Your next unexpected opportunity might arrive through someone you haven't spoken to in months. Stay open to possibilities."
      },
      {
        emoji: "🎮",
        title: "SIDE QUEST UNLOCKED!",
        message: "Today, learn one completely random thing you've never tried before. Your curiosity needs some exercise."
      },
      {
        emoji: "🕵️",
        title: "SECRET MISSION.",
        message: "Give someone a genuine compliment today without expecting anything in return. Mission complete when they smile."
      },
      {
        emoji: "🎲",
        title: "THE UNIVERSE SAID: GO OUTSIDE.",
        message: "Put your phone away for a little while. The real world has some surprisingly good side quests."
      },
      {
        emoji: "🌟",
        title: "RARE EVENT DETECTED.",
        message: "You've unlocked a reminder: your current situation is not the final version of your story."
      }
    ]
  }

};


/* 2. CONNECT HTML ELEMENTS */

const cards = document.querySelectorAll(".reaction-card");

const resultArea = document.getElementById("resultArea");
const resultCard = document.getElementById("resultCard");

const resultLabel = document.getElementById("resultLabel");
const resultEmoji = document.getElementById("resultEmoji");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");

const againButton = document.getElementById("againButton");


/* 3. GAME STATISTICS */

let totalSpins = 0;
let lastResult = null;


/* 4. SELECT A RANDOM MESSAGE */

function getRandomMessage(category) {

  const collection = reactions[category];

  if (!collection) {
    return null;
  }

  const messages = collection.messages;

  let availableMessages = messages;

  // Avoid repeating the immediately previous result
  if (messages.length > 1 && lastResult?.category === category) {

    availableMessages = messages.filter(
      message => message !== lastResult.message
    );

  }

  const randomIndex = Math.floor(
    Math.random() * availableMessages.length
  );

  return availableMessages[randomIndex];

}


/* 5. SHOW THE RESULT */

function showResult(category) {

  const collection = reactions[category];

  if (!collection) return;

  const message = getRandomMessage(category);

  if (!message) return;

  totalSpins++;

  lastResult = {
    category: category,
    message: message
  };

  resultLabel.textContent = collection.label;
  resultEmoji.textContent = message.emoji;
  resultTitle.textContent = message.title;
  resultMessage.textContent = message.message;

  // Change the result card's accent colour
  resultCard.style.borderColor = collection.color;

  // Show the result section
  resultArea.hidden = false;

  // Replay the result animation
  resultEmoji.style.animation = "none";

  void resultEmoji.offsetWidth;

  resultEmoji.style.animation = "resultPop 0.6s ease both";

  // Bring the result into view
  resultArea.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

}


/* 6. MAKE REACTION CARDS INTERACTIVE */

cards.forEach(card => {

  card.addEventListener("click", () => {

    const selectedReaction = card.dataset.reaction;

    showResult(selectedReaction);

  });

});


/* 7. SPIN AGAIN BUTTON */

againButton.addEventListener("click", () => {

  if (!lastResult) return;

  showResult(lastResult.category);

});


/* 8. STARTUP MESSAGE */

console.log("🎲 Reaction Roulette is ready!");
console.log("Choose your reaction and let the chaos begin.");
