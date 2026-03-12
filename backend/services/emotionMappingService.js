const EMOTION_TO_MOOD = {
  happy: 'engaged',
  neutral: 'understood',
  sad: 'confused',
  angry: 'frustrated',
  fearful: 'confused',
  disgusted: 'bored',
  surprised: 'attentive'
};

const VALID_EMOTIONS = Object.keys(EMOTION_TO_MOOD);
const VALID_MOODS = Array.from(new Set(Object.values(EMOTION_TO_MOOD)));

const mapEmotionToMood = (emotion) => {
  if (!emotion) {
    return null;
  }
  const key = String(emotion).toLowerCase();
  return EMOTION_TO_MOOD[key] || null;
};

module.exports = {
  EMOTION_TO_MOOD,
  VALID_EMOTIONS,
  VALID_MOODS,
  mapEmotionToMood
};
