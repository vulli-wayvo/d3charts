function createCounter() {
  let counter = 1;
  let currentName = '';

  return {
    incrementCounter: (name: string) => {
      if (name !== currentName) {
        // console.log('name changed', currentName, name, process.pid);
        currentName = name;
      }
      counter++;
      // console.log('counter', name, counter, process.pid);
    },
    getCounter: () => {
      return counter;
    },
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __counterSingleton: ReturnType<typeof createCounter>;
}
if (!globalThis.__counterSingleton) {
  globalThis.__counterSingleton = createCounter();
}

export default globalThis.__counterSingleton;
