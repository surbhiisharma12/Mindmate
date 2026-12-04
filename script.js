// ===== Dummy AI Function (separate for future real API) =====
function getDummyAIResponse(mood, reflection) {
  // This is a mock AI function. Replace with real API call later.
  const moodResponses = {
    happy: [
      "That's wonderful to hear! Your positive energy is contagious. Keep shining!",
      "I'm so glad you're feeling happy today. You deserve every bit of joy!",
      "Your happiness radiates! Thank you for sharing this beautiful energy with the world."
    ],
    good: [
      "A good day is a great foundation. I'm glad things are going well for you.",
      "It's lovely that you're having a good day. Small joys matter so much!",
      "Good days are precious. I'm happy you're experiencing one today."
    ],
    okay: [
      "It's okay to have an okay day. Not every day needs to be extraordinary.",
      "An okay day is still a day you showed up for. That counts for a lot.",
      "Sometimes 'okay' is exactly where we need to be. Be gentle with yourself."
    ],
    sad: [
      "I'm sorry you're feeling sad today. Your feelings are valid and important.",
      "It's okay to feel sad. Be kind to yourself during this time.",
      "Sadness is a natural part of life. Remember that this feeling won't last forever."
    ],
    stressed: [
      "I hear you. Stress can feel overwhelming. Take a deep breath – you've got this.",
      "It sounds like you have a lot on your plate. Remember to take breaks and breathe.",
      "Stress is tough, but you're tougher. One step at a time, one moment at a time."
    ]
  };

  const affirmations = {
    happy: "Your joy is a gift to the world. Keep sharing it!",
    good: "You are doing better than you think. Keep going!",
    okay: "You are enough, exactly as you are, right now.",
    sad: "This too shall pass. You are stronger than you know.",
    stressed: "You have survived every challenge so far. You can handle this too."
  };

  // Pick a random response for the mood
  const responses = moodResponses[mood] || moodResponses.okay;
  const randomResponse = responses[Math.floor(Math.random() * responses.length)];

  // Add a small personalized touch based on reflection
  let personalized = randomResponse;
  if (reflection.good && reflection.good.trim()) {
    personalized += ` It's great that you noticed "${reflection.good.trim().split('.')[0]}".`;
  }
  if (reflection.difficult && reflection.difficult.trim()) {
    personalized += ` I see that "${reflection.difficult.trim().split('.')[0]}" was challenging – be proud of yourself for working through it.`;
  }

  return {
    message: personalized,
    affirmation: affirmations[mood] || affirmations.okay
  };
}

// ===== App State =====
let selectedMood = null;
let currentAIResponse = null;

// ===== Daily Affirmations =====
const dailyAffirmations = [
  "You are enough, just as you are.",
  "Every day is a new beginning.",
  "You are stronger than you think.",
  "Small steps are still progress.",
  "You deserve kindness, especially from yourself.",
  "Your potential is limitless.",
  "Be gentle with yourself today.",
  "You are doing the best you can, and that's enough.",
  "Today is a fresh start.",
  "You have the power to create change."
];

// ===== DOM Elements =====
const pages = document.querySelectorAll('.page');
const navBtns = document.querySelectorAll('.nav-btn');
const moodBtns = document.querySelectorAll('.mood-btn');
const moodFeedback = document.getElementById('mood-feedback');
const writeReflectionBtn = document.getElementById('write-reflection-btn');
const reflectionMoodLabel = document.getElementById('reflection-mood-label');
const getAiBtn = document.getElementById('get-ai-btn');
const aiResponseSection = document.getElementById('ai-response');
const aiMessage = document.getElementById('ai-message');
const aiAffirmation = document.getElementById('ai-affirmation');
const saveReflectionBtn = document.getElementById('save-reflection-btn');
const historyList = document.getElementById('history-list');
const dailyAffirmationEl = document.getElementById('daily-affirmation');

// ===== Navigation =====
function showPage(pageName) {
  pages.forEach(page => page.classList.remove('active'));
  document.getElementById(pageName).classList.add('active');

  navBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.page === pageName);
  });

  if (pageName === 'history') {
    renderHistory();
  }
}

navBtns.forEach(btn => {
  btn.addEventListener('click', () => showPage(btn.dataset.page));
});

// Back buttons
document.querySelectorAll('.back-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.back;
    showPage(target);
  });
});

// ===== Daily Affirmation =====
function setDailyAffirmation() {
  const today = new Date().toDateString();
  let storedDate = localStorage.getItem('mindmate_affirmation_date');
  let storedAffirmation = localStorage.getItem('mindmate_affirmation');

  if (storedDate !== today || !storedAffirmation) {
    const randomIndex = Math.floor(Math.random() * dailyAffirmations.length);
    storedAffirmation = dailyAffirmations[randomIndex];
    localStorage.setItem('mindmate_affirmation_date', today);
    localStorage.setItem('mindmate_affirmation', storedAffirmation);
  }

  dailyAffirmationEl.textContent = `"${storedAffirmation}"`;
}

// ===== Mood Selection =====
moodBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    moodBtns.forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedMood = btn.dataset.mood;

    const moodLabels = {
      happy: '😊 Happy',
      good: '🙂 Good',
      okay: '😐 Okay',
      sad: '😔 Sad',
      stressed: '😣 Stressed'
    };

    moodFeedback.textContent = `You're feeling ${moodLabels[selectedMood]}`;
    writeReflectionBtn.disabled = false;
  });
});

// ===== Write Reflection =====
writeReflectionBtn.addEventListener('click', () => {
  if (!selectedMood) return;

  const moodLabels = {
    happy: '😊 Happy',
    good: '🙂 Good',
    okay: '😐 Okay',
    sad: '😔 Sad',
    stressed: '😣 Stressed'
  };

  reflectionMoodLabel.textContent = `Mood: ${moodLabels[selectedMood]}`;
  aiResponseSection.classList.add('hidden');
  document.getElementById('day-input').value = '';
  document.getElementById('good-input').value = '';
  document.getElementById('difficult-input').value = '';

  showPage('reflection');
});

// ===== Get AI Response =====
getAiBtn.addEventListener('click', () => {
  const day = document.getElementById('day-input').value.trim();
  const good = document.getElementById('good-input').value.trim();
  const difficult = document.getElementById('difficult-input').value.trim();

  if (!day && !good && !difficult) {
    alert('Please write something about your day first.');
    return;
  }

  const reflection = { day, good, difficult };
  currentAIResponse = getDummyAIResponse(selectedMood, reflection);

  aiMessage.textContent = currentAIResponse.message;
  aiAffirmation.textContent = `"${currentAIResponse.affirmation}"`;
  aiResponseSection.classList.remove('hidden');

  // Smooth scroll to response
  aiResponseSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

// ===== Save Reflection =====
saveReflectionBtn.addEventListener('click', () => {
  if (!currentAIResponse) return;

  const day = document.getElementById('day-input').value.trim();
  const good = document.getElementById('good-input').value.trim();
  const difficult = document.getElementById('difficult-input').value.trim();

  const reflection = {
    id: Date.now(),
    date: new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }),
    mood: selectedMood,
    day,
    good,
    difficult,
    aiMessage: currentAIResponse.message,
    affirmation: currentAIResponse.affirmation
  };

  // Save to localStorage
  const history = JSON.parse(localStorage.getItem('mindmate_history') || '[]');
  history.unshift(reflection);
  localStorage.setItem('mindmate_history', JSON.stringify(history));

  // Reset
  currentAIResponse = null;
  aiResponseSection.classList.add('hidden');
  moodBtns.forEach(b => b.classList.remove('selected'));
  selectedMood = null;
  moodFeedback.textContent = '';
  writeReflectionBtn.disabled = true;

  alert('Reflection saved! 🌟');
  showPage('home');
});

// ===== History =====
function renderHistory() {
  const history = JSON.parse(localStorage.getItem('mindmate_history') || '[]');

  if (history.length === 0) {
    historyList.innerHTML = '<p class="empty-state">No reflections yet. Start your first one today! 🌱</p>';
    return;
  }

  const moodEmojis = {
    happy: '😊',
    good: '🙂',
    okay: '😐',
    sad: '😔',
    stressed: '😣'
  };

  historyList.innerHTML = history.map(item => `
    <div class="history-item">
      <div class="history-item-header">
        <span class="history-date">${item.date}</span>
        <span class="history-mood">${moodEmojis[item.mood] || '🙂'}</span>
      </div>
      ${item.day ? `<h4>How was your day?</h4><p>${item.day}</p>` : ''}
      ${item.good ? `<h4>What went well?</h4><p>${item.good}</p>` : ''}
      ${item.difficult ? `<h4>What was difficult?</h4><p>${item.difficult}</p>` : ''}
      <div class="history-ai">
        <p><strong>💬 Response:</strong> ${item.aiMessage}</p>
        <p><strong>✨ Affirmation:</strong> "${item.affirmation}"</p>
      </div>
      <button class="delete-btn" data-id="${item.id}">Delete</button>
    </div>
  `).join('');

  // Add delete listeners
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      deleteReflection(id);
    });
  });
}

function deleteReflection(id) {
  let history = JSON.parse(localStorage.getItem('mindmate_history') || '[]');
  history = history.filter(item => item.id !== id);
  localStorage.setItem('mindmate_history', JSON.stringify(history));
  renderHistory();
}

// ===== Initialize =====
setDailyAffirmation();