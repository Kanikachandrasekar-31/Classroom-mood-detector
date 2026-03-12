const mongoose = require('mongoose');
const EmotionData = require('../models/EmotionData');
const { VALID_MOODS } = require('./emotionMappingService');
const { env } = require('../config/env');

const round1 = (value) => Math.round(value * 10) / 10;

const emptyMoodCounts = () => {
  const base = {};
  VALID_MOODS.forEach((mood) => {
    base[mood] = 0;
  });
  return base;
};

const buildTimeline = async (sessionObjectId, windowMinutes) => {
  const since = new Date(Date.now() - windowMinutes * 60 * 1000);

  const timelineAgg = await EmotionData.aggregate([
    {
      $match: {
        sessionId: sessionObjectId,
        timestamp: { $gte: since }
      }
    },
    {
      $group: {
        _id: {
          time: {
            $dateToString: {
              format: '%Y-%m-%dT%H:%M:00.000Z',
              date: '$timestamp'
            }
          },
          mood: '$mappedMood'
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.time': 1 } }
  ]);

  const buckets = {};

  timelineAgg.forEach((row) => {
    const time = row._id.time;
    if (!buckets[time]) {
      buckets[time] = { time, ...emptyMoodCounts() };
    }
    buckets[time][row._id.mood] = row.count;
  });

  const sortedTimes = Object.keys(buckets).sort();
  return sortedTimes.map((time) => buckets[time]);
};

const getSessionAnalytics = async (sessionId, options = {}) => {
  const sessionObjectId = new mongoose.Types.ObjectId(sessionId);
  const match = { sessionId: sessionObjectId };

  if (options.since) {
    match.timestamp = { $gte: options.since };
  }

  const counts = await EmotionData.aggregate([
    { $match: match },
    { $group: { _id: '$mappedMood', count: { $sum: 1 } } }
  ]);

  const distributionCounts = emptyMoodCounts();
  let total = 0;

  counts.forEach((row) => {
    distributionCounts[row._id] = row.count;
    total += row.count;
  });

  const distribution = {};
  VALID_MOODS.forEach((mood) => {
    distribution[mood] = total ? round1((distributionCounts[mood] / total) * 100) : 0;
  });

  const confusionPercent = total ? round1((distributionCounts.confused / total) * 100) : 0;
  const engagementScore = total
    ? round1(
        ((distributionCounts.engaged + distributionCounts.attentive + distributionCounts.understood) /
          total) *
          100
      )
    : 0;

  const windowMinutes = options.windowMinutes || env.ANALYTICS_WINDOW_MINUTES;
  const timeline = await buildTimeline(sessionObjectId, windowMinutes);

  return {
    totalSamples: total,
    distribution,
    distributionCounts,
    confusionPercent,
    engagementScore,
    timeline
  };
};

module.exports = {
  getSessionAnalytics
};
