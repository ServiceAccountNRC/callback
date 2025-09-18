export const delayAsync = (millisecondsToDelay: number): Promise<void> => {
    return new Promise<void>((resolve) => {
      window.setTimeout(() => {
        resolve();
      }, millisecondsToDelay);
    });
  };