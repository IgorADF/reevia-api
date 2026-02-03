const defaultAwaitTime = 200;

export async function awaitTime(ms?: number) {
  ms = ms || defaultAwaitTime;
  return new Promise((resolve) => setTimeout(resolve, ms));
}
