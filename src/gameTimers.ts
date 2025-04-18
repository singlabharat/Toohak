type GameTimer = {
  countdownTimer: ReturnType<typeof setTimeout> | null;
  questionOpenTimer: ReturnType<typeof setTimeout> | null;
};

const gameTimers: Record<number, GameTimer> = {};

export const getGameTimer = (gameId: number): GameTimer => {
  if (!gameTimers[gameId]) {
    gameTimers[gameId] = {
      countdownTimer: null,
      questionOpenTimer: null,
    };
  }
  return gameTimers[gameId];
};

export const clearGameTimer = (gameId: number) => {
  const timer = gameTimers[gameId];
  if (!timer) return;

  if (timer.countdownTimer) {
    clearTimeout(timer.countdownTimer);
    timer.countdownTimer = null;
  }
  if (timer.questionOpenTimer) {
    clearTimeout(timer.questionOpenTimer);
    timer.questionOpenTimer = null;
  }
};
