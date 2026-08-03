export function getStreak(): number {
  if (typeof window === 'undefined') return 0;

  const stored = localStorage.getItem('streak');
  const lastDate = localStorage.getItem('lastRecordDate');
  const today = new Date().toISOString().split('T')[0];

  if (!stored) return 0;

  const streak = parseInt(stored);
  const yesterday = new Date(new Date().setDate(new Date().getDate() - 1))
    .toISOString()
    .split('T')[0];

  if (lastDate === yesterday || lastDate === today) {
    return streak;
  }

  return 0;
}

export function incrementStreak(): number {
  if (typeof window === 'undefined') return 0;

  const today = new Date().toISOString().split('T')[0];
  const lastDate = localStorage.getItem('lastRecordDate');

  if (lastDate === today) {
    return parseInt(localStorage.getItem('streak') || '0');
  }

  const newStreak = getStreak() + 1;
  localStorage.setItem('streak', newStreak.toString());
  localStorage.setItem('lastRecordDate', today);
  return newStreak;
}

export function resetStreakIfNeeded(): void {
  if (typeof window === 'undefined') return;

  const lastDate = localStorage.getItem('lastRecordDate');
  const today = new Date().toISOString().split('T')[0];

  if (lastDate && lastDate !== today) {
    const yesterday = new Date(new Date().setDate(new Date().getDate() - 1))
      .toISOString()
      .split('T')[0];

    if (lastDate !== yesterday) {
      localStorage.setItem('streak', '0');
    }
  }
}
