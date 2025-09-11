export const calculateWeightCategory = (bodyWeight) => {
  if (bodyWeight <= 59) return '59';
  if (bodyWeight <= 66) return '66';
  if (bodyWeight <= 74) return '74';
  if (bodyWeight <= 83) return '83';
  if (bodyWeight <= 93) return '93';
  if (bodyWeight <= 105) return '105';
  if (bodyWeight <= 120) return '120';
  return '120+';
};

export const getWeightCategories = () => [
  '59', '66', '74', '83', '93', '105', '120', '120+'
];

export const getLiftTypes = () => [
  { value: 'squat', label: 'Squat', emoji: '🏋️‍♂️' },
  { value: 'bench', label: 'Bench Press', emoji: '🏋️‍♀️' },
  { value: 'deadlift', label: 'Deadlift', emoji: '💪' },
  { value: 'total', label: 'Total', emoji: '🏆' }
];

// src/utils/formatting.js
export const formatWeight = (weight, unit = 'kg') => {
  return `${parseFloat(weight).toFixed(1)} ${unit}`;
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatRelativeTime = (date) => {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now - past) / 1000);
  
  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
};

export const getVerificationStatusColor = (status) => {
  switch (status) {
    case 'approved': return 'text-green-500 bg-green-500/10';
    case 'rejected': return 'text-red-500 bg-red-500/10';
    case 'pending': return 'text-yellow-500 bg-yellow-500/10';
    default: return 'text-gray-500 bg-gray-500/10';
  }
};