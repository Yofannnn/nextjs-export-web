export function createLimiter(max: number) {
  let active = 0;
  const waiting: Array<() => void> = [];

  const acquire = async () => {
    if (active < max) {
      active++;
      return;
    }

    await new Promise<void>((resolve) => waiting.push(resolve));
  };

  const release = () => {
    const next = waiting.shift();
    if (next) next();
    else active--;
  };

  return async function limit<T>(task: () => Promise<T>): Promise<T> {
    await acquire();
    try {
      return await task();
    } finally {
      release();
    }
  };
}
