const POSITIVE_KEYWORDS = ["thanks", "great", "yes", "interested", "good", "perfect", "love", "excited", "ready", "amazing", "fantastic", "yes!", "great!", "absolutely"];
const NEGATIVE_KEYWORDS = ["not", "never", "stop", "unsubscribe", "no", "disappointed", "frustrated", "issue", "problem", "disengaged", "slow", "doubt"];

export function detectSentiment(text: string): "positive" | "neutral" | "disengaged" {
  const lower = text.toLowerCase();
  const positiveCount = POSITIVE_KEYWORDS.filter((w) => lower.includes(w)).length;
  const negativeCount = NEGATIVE_KEYWORDS.filter((w) => lower.includes(w)).length;
  if (positiveCount > negativeCount && positiveCount > 0) return "positive";
  if (negativeCount > positiveCount) return "disengaged";
  return "neutral";
}

export const SENTIMENT_CONFIG = {
  positive:   { emoji: "😊", label: "Positive",    color: "#00C896", bg: "rgba(0,200,150,0.1)" },
  neutral:    { emoji: "😐", label: "Neutral",     color: "#9E9589", bg: "rgba(158,149,137,0.1)" },
  disengaged: { emoji: "😟", label: "Disengaged",  color: "#FF6B4A", bg: "rgba(255,107,74,0.1)" },
} as const;
