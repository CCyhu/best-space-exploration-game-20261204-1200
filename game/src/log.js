// The discovery log: the record the ship brings home. Entries carry the
// mission clock, a kind for their color, and a short human line.
export function createLog() {
  return { entries: [], clock: 0 };
}

export function logAdd(log, text, kind = 'info') {
  log.entries.push({ t: log.clock, text, kind });
  if (log.entries.length > 40) log.entries.shift();
}

export function formatClock(seconds) {
  const sols = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `SOL ${String(sols).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const LOG_COLORS = {
  info: '#c8d4e8',
  chart: '#7fe0e0',
  harvest: '#ffd166',
  relic: '#e8a0f0',
  warn: '#ff7a6b',
  good: '#8ae89a',
};
