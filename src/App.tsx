import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

// Types
type Mood = "happy" | "good" | "okay" | "sad" | "stressed";

interface Reflection {
  id: number;
  date: string;
  mood: Mood;
  day: string;
  good: string;
  difficult: string;
  aiMessage: string;
  affirmation: string;
}

interface AIResponse {
  message: string;
  affirmation: string;
}

// Dummy AI function - separate for future real API
function getDummyAIResponse(mood: Mood, reflection: { day: string; good: string; difficult: string }): AIResponse {
  const moodResponses: Record<Mood, string[]> = {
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

  const affirmations: Record<Mood, string> = {
    happy: "Your joy is a gift to the world. Keep sharing it!",
    good: "You are doing better than you think. Keep going!",
    okay: "You are enough, exactly as you are, right now.",
    sad: "This too shall pass. You are stronger than you know.",
    stressed: "You have survived every challenge so far. You can handle this too."
  };

  const responses = moodResponses[mood] || moodResponses.okay;
  const randomResponse = responses[Math.floor(Math.random() * responses.length)];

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

// Daily affirmations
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

const moodEmojis: Record<Mood, string> = {
  happy: "😊",
  good: "🙂",
  okay: "😐",
  sad: "😔",
  stressed: "😣"
};

const moodLabels: Record<Mood, string> = {
  happy: "Happy",
  good: "Good",
  okay: "Okay",
  sad: "Sad",
  stressed: "Stressed"
};

type Page = "home" | "reflection" | "history";

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [dayInput, setDayInput] = useState("");
  const [goodInput, setGoodInput] = useState("");
  const [difficultInput, setDifficultInput] = useState("");
  const [aiResponse, setAiResponse] = useState<AIResponse | null>(null);
  const [history, setHistory] = useState<Reflection[]>([]);
  const [dailyAffirmation, setDailyAffirmation] = useState("");

  // Load history from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("mindmate_history");
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch {
        setHistory([]);
      }
    }

    // Set daily affirmation
    const today = new Date().toDateString();
    const storedDate = localStorage.getItem("mindmate_affirmation_date");
    const storedAffirmation = localStorage.getItem("mindmate_affirmation");

    if (storedDate !== today || !storedAffirmation) {
      const randomIndex = Math.floor(Math.random() * dailyAffirmations.length);
      const affirmation = dailyAffirmations[randomIndex];
      localStorage.setItem("mindmate_affirmation_date", today);
      localStorage.setItem("mindmate_affirmation", affirmation);
      setDailyAffirmation(affirmation);
    } else {
      setDailyAffirmation(storedAffirmation);
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("mindmate_history", JSON.stringify(history));
  }, [history]);

  const handleMoodSelect = (mood: Mood) => {
    setSelectedMood(mood);
  };

  const handleWriteReflection = () => {
    if (!selectedMood) return;
    setDayInput("");
    setGoodInput("");
    setDifficultInput("");
    setAiResponse(null);
    setPage("reflection");
  };

  const handleGetAIResponse = () => {
    if (!selectedMood) return;
    if (!dayInput.trim() && !goodInput.trim() && !difficultInput.trim()) {
      alert("Please write something about your day first.");
      return;
    }

    const response = getDummyAIResponse(selectedMood, {
      day: dayInput,
      good: goodInput,
      difficult: difficultInput
    });
    setAiResponse(response);
  };

  const handleSaveReflection = () => {
    if (!selectedMood || !aiResponse) return;

    const reflection: Reflection = {
      id: Date.now(),
      date: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      }),
      mood: selectedMood,
      day: dayInput,
      good: goodInput,
      difficult: difficultInput,
      aiMessage: aiResponse.message,
      affirmation: aiResponse.affirmation
    };

    setHistory(prev => [reflection, ...prev]);
    setSelectedMood(null);
    setAiResponse(null);
    setPage("home");
  };

  const handleDeleteReflection = (id: number) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-purple-50 to-amber-50">
      <div className="max-w-2xl mx-auto p-4 md:p-6">
        {/* Navigation */}
        <nav className="flex items-center justify-between bg-white/80 backdrop-blur rounded-2xl px-4 py-3 mb-6 shadow-sm border border-white/60">
          <span className="text-lg font-bold text-purple-800">🌿 MindMate</span>
          <div className="flex gap-2">
            <Button
              variant={page === "home" ? "default" : "ghost"}
              size="sm"
              onClick={() => setPage("home")}
              className={page === "home" ? "bg-purple-700 hover:bg-purple-800" : ""}
            >
              Home
            </Button>
            <Button
              variant={page === "history" ? "default" : "ghost"}
              size="sm"
              onClick={() => setPage("history")}
              className={page === "history" ? "bg-purple-700 hover:bg-purple-800" : ""}
            >
              History
            </Button>
          </div>
        </nav>

        {/* Home Page */}
        {page === "home" && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-purple-900 mb-2">Welcome to MindMate 🌸</h1>
              <p className="text-purple-700/70">A gentle space to check in with yourself.</p>
            </div>

            <Card className="bg-gradient-to-br from-pink-50 to-purple-50 border-purple-100 shadow-md">
              <CardHeader>
                <CardTitle className="text-purple-800">Today's Affirmation</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg italic text-purple-700 text-center">"{dailyAffirmation}"</p>
              </CardContent>
            </Card>

            <Card className="shadow-md border-purple-100">
              <CardHeader>
                <CardTitle className="text-purple-800">How are you feeling today?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-around flex-wrap gap-2 mb-4">
                  {(Object.keys(moodEmojis) as Mood[]).map(mood => (
                    <button
                      key={mood}
                      onClick={() => handleMoodSelect(mood)}
                      className={cn(
                        "flex flex-col items-center gap-1 p-3 rounded-2xl border-2 transition-all duration-300 hover:scale-105",
                        selectedMood === mood
                          ? "border-purple-600 bg-purple-50 shadow-md"
                          : "border-transparent bg-purple-50/50 hover:bg-purple-50"
                      )}
                    >
                      <span className="text-2xl">{moodEmojis[mood]}</span>
                      <span className="text-xs font-medium text-purple-700">{moodLabels[mood]}</span>
                    </button>
                  ))}
                </div>
                <p className="text-center text-purple-700 font-medium min-h-6">
                  {selectedMood ? `You're feeling ${moodEmojis[selectedMood]} ${moodLabels[selectedMood]}` : ""}
                </p>
                <Button
                  className="w-full mt-4 bg-purple-700 hover:bg-purple-800"
                  disabled={!selectedMood}
                  onClick={handleWriteReflection}
                >
                  Write Today's Reflection
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Reflection Page */}
        {page === "reflection" && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Button variant="ghost" size="sm" onClick={() => setPage("home")} className="text-purple-700">
              ← Back
            </Button>

            <Card className="shadow-md border-purple-100">
              <CardHeader>
                <CardTitle className="text-purple-800">Daily Reflection</CardTitle>
                {selectedMood && (
                  <p className="text-sm bg-purple-50 inline-block px-3 py-1 rounded-full text-purple-700 font-medium">
                    Mood: {moodEmojis[selectedMood]} {moodLabels[selectedMood]}
                  </p>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block font-medium text-purple-800 mb-1.5 text-sm">How was your day?</label>
                  <Textarea
                    value={dayInput}
                    onChange={(e) => setDayInput(e.target.value)}
                    placeholder="Describe your day in a few words..."
                    rows={3}
                    className="bg-purple-50/50 border-purple-200 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-medium text-purple-800 mb-1.5 text-sm">What went well today?</label>
                  <Textarea
                    value={goodInput}
                    onChange={(e) => setGoodInput(e.target.value)}
                    placeholder="Share something positive..."
                    rows={3}
                    className="bg-purple-50/50 border-purple-200 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-medium text-purple-800 mb-1.5 text-sm">What was difficult today?</label>
                  <Textarea
                    value={difficultInput}
                    onChange={(e) => setDifficultInput(e.target.value)}
                    placeholder="What challenged you?..."
                    rows={3}
                    className="bg-purple-50/50 border-purple-200 focus:border-purple-500"
                  />
                </div>

                <Button
                  className="w-full bg-purple-700 hover:bg-purple-800"
                  onClick={handleGetAIResponse}
                >
                  Get AI Response
                </Button>
              </CardContent>
            </Card>

            {aiResponse && (
              <Card className="bg-gradient-to-br from-pink-50 to-amber-50 border-l-4 border-l-purple-600 shadow-md animate-in fade-in duration-500">
                <CardHeader>
                  <CardTitle className="text-purple-800">💬 MindMate's Response</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-purple-800/80 mb-4 leading-relaxed">{aiResponse.message}</p>
                  <div className="bg-white/70 rounded-xl p-4 mb-4">
                    <h3 className="text-sm font-semibold text-purple-700 mb-2">✨ Your Personalized Affirmation</h3>
                    <p className="italic text-purple-800">"{aiResponse.affirmation}"</p>
                  </div>
                  <Button
                    className="w-full bg-purple-700 hover:bg-purple-800"
                    onClick={handleSaveReflection}
                  >
                    Save Reflection
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* History Page */}
        {page === "history" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="shadow-md border-purple-100">
              <CardHeader>
                <CardTitle className="text-purple-800">Reflection History</CardTitle>
              </CardHeader>
              <CardContent>
                {history.length === 0 ? (
                  <p className="text-center text-purple-700/60 py-8">
                    No reflections yet. Start your first one today! 🌱
                  </p>
                ) : (
                  <div className="space-y-4">
                    {history.map((item) => (
                      <div key={item.id} className="bg-purple-50/50 border border-purple-100 rounded-2xl p-4">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-sm text-purple-700/60 font-medium">{item.date}</span>
                          <span className="text-xl">{moodEmojis[item.mood]}</span>
                        </div>
                        {item.day && (
                          <>
                            <h4 className="text-sm font-semibold text-purple-800 mb-1">How was your day?</h4>
                            <p className="text-sm text-purple-800/70 mb-2">{item.day}</p>
                          </>
                        )}
                        {item.good && (
                          <>
                            <h4 className="text-sm font-semibold text-purple-800 mb-1">What went well?</h4>
                            <p className="text-sm text-purple-800/70 mb-2">{item.good}</p>
                          </>
                        )}
                        {item.difficult && (
                          <>
                            <h4 className="text-sm font-semibold text-purple-800 mb-1">What was difficult?</h4>
                            <p className="text-sm text-purple-800/70 mb-2">{item.difficult}</p>
                          </>
                        )}
                        <div className="bg-purple-100/50 rounded-xl p-3 mt-3">
                          <p className="text-sm text-purple-800/80 mb-1">
                            <strong>💬 Response:</strong> {item.aiMessage}
                          </p>
                          <p className="text-sm text-purple-800/80">
                            <strong>✨ Affirmation:</strong> "{item.affirmation}"
                          </p>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="mt-3 bg-red-100 text-red-700 hover:bg-red-200"
                          onClick={() => handleDeleteReflection(item.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
