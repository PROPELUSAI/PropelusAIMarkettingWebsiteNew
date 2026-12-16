/**
 * Runs once when the Next.js server starts. On the Node.js runtime it starts
 * the Aashram report scheduler (see instrumentation-node.ts).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./instrumentation-node');
  }
}
