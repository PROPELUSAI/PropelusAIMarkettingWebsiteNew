import { runScheduledReports } from './lib/aashramService';

const g = globalThis as unknown as { aashramScheduler?: boolean };

if (process.env.AASHRAM_SCHEDULER !== 'off' && !g.aashramScheduler) {
  g.aashramScheduler = true;
  setInterval(() => {
    runScheduledReports().catch((err) => console.error('Aashram scheduler error:', err));
  }, 60_000);
}
