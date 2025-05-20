export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const startup = await import('./lib/core/server/startup');
    startup.default();
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    console.warn('Running on edge runtime!');
  }
}
