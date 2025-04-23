import { getData } from './dataStore';
import { Game } from './enum';
import {
  getGameFromGameId,
  generatePlayerName,
  isAlphaNumSpace,
  isPlayerInGame,
  goToCountdownState,
  getPlayer,
  getCurrentTime,
  createQuesResult,
  rankUsers,
} from './helper';
import {
  PlayerIdObj,
  PlayerObj,
  PlayerStatusObj,
  EmptyObj,
  PlayerQuestionInfoObj,
  QuestionResultObj,
  GameFinalResultObj,
} from './interface';

/**
 * Adds a player to the current game in LOBBY state
 *
 * @param {number} gameId - Id of the game
 * @param {string} playerName - Name of player
 *
 * @returns {object} - Returns player Id
 */
const playerGameJoin = (playerName: string, gameId: number): PlayerIdObj => {
  const game = getGameFromGameId(gameId);

  if (!game) {
    throw new Error('Game does not exist');
  }

  if (game.state !== Game.LOBBY) {
    throw new Error('Game not joinable');
  }

  if (!playerName) {
    playerName = generatePlayerName();
  }

  if (!isAlphaNumSpace(playerName)) {
    throw new Error('Player name not Alphanumeric');
  }

  if (isPlayerInGame(playerName, gameId)) {
    throw new Error('Player name not unique');
  }
  // Using similar logic to quizzes to assign player Id's assuming (like Kahoot) players
  // can leave and join prior to the game starting
  const data = getData();
  const playerId = game.players.length
    ? Math.max(...data.players.map((player) => player.playerId)) + 1
    : 1;
  const newPlayer: PlayerObj = {
    playerId: playerId,
    playerName: playerName,
    score: 0,
    gameId: gameId,
  };
  data.players.push(newPlayer);
  game.players.push(playerName);
  if (game.players.length === game.autoStartNum) goToCountdownState(gameId);
  return { playerId: playerId };
};

/**
 * Get the status of a player that has already joined a game
 *
 * @param {number} playerId - Id of the player
 *
 * @returns {object} PlayerStatusObj - Info about player in game
 */

const playerStatus = (playerId: number): PlayerStatusObj => {
  const player = getPlayer(playerId);
  if (!player) {
    throw new Error('Player does not exist');
  }

  const game = getGameFromGameId(player.gameId);
  const status: PlayerStatusObj = {
    state: game.state,
    numQuestions: game.metadata.numQuestions,
    atQuestion: game.atQuestion,
  };
  return status;
};

/**
 * Allow the current player to submit answer(s) to the currently active question
 *
 * @param {number} playerId - Id of the player
 * @param {number[]} answerIds - answer options selected by player
 * @param {number} questionposition - index of the question in the game (starts at 1)
 *
 * @returns {object} empty object
 */
const playerAnswerSubmission = (
  playerId: number,
  questionposition: number,
  answerIds: number[]
): EmptyObj => {
  const player = getPlayer(playerId);
  if (!player) {
    throw new Error('Player does not exist');
  }

  const game = getGameFromGameId(player.gameId);
  if (questionposition < 1 || questionposition > game.metadata.numQuestions) {
    throw new Error('Invalid question position');
  }

  if (game.state !== Game.QUESTION_OPEN) {
    throw new Error('Game not in QUESTION_OPEN state');
  }

  if (game.atQuestion !== questionposition) {
    throw new Error('Game not at this question');
  }

  if (answerIds.length === 0) {
    throw new Error('No answers given');
  }

  const hasDuplicates = new Set(answerIds).size !== answerIds.length;
  if (hasDuplicates) {
    throw new Error('Duplicate answers are not allowed');
  }

  const question = game.metadata.questions[questionposition - 1];

  const allAnswerIds = question.answerOptions.map((answer) => answer.answerId);

  const correctAnswerIds = question.answerOptions
    .filter((answer) => answer.correct)
    .map((answer) => answer.answerId);

  if (answerIds.some((id) => !allAnswerIds.includes(id))) {
    throw new Error('Invalid answerIds');
  }

  // check if all answers are correct
  const isCorrect =
    correctAnswerIds.length === answerIds.length &&
    correctAnswerIds.every((id) => answerIds.includes(id));

  // Handle resubmission by the same player
  const wasCorrect = question.playersCorrect.includes(player.playerName);
  const wasWrong = question.playersWrong.includes(player.playerName);

  if (isCorrect) {
    question.playersWrong = question.playersWrong.filter((name) => name !== player.playerName);
    if (!wasCorrect) {
      question.playersCorrect.push(player.playerName);
      const scalingFactor = 1 / question.playersCorrect.length;
      player.score += Math.round(question.points * scalingFactor);
    }
  } else {
    question.playersCorrect = question.playersCorrect.filter((name) => name !== player.playerName);
    if (!wasWrong) {
      question.playersWrong.push(player.playerName);
    }
  }

  question.answerTimes.push(getCurrentTime() - question.startTime);

  return {};
};

/**
 * Get the status of a player that has already joined a game
 *
 * @param {number} playerId - Id of the player
 * @param {number} questionPosition - question that the player wants info of
 *
 * @returns {object} PlayerQuestionInfoObj - Info about question
 */
const playerQuestionInfo = (playerId: number, questionPosition: number): PlayerQuestionInfoObj => {
  const player = getPlayer(playerId);

  if (!player) {
    throw new Error('Player does not exist');
  }

  const game = getGameFromGameId(player.gameId);

  if (
    game.state === Game.LOBBY ||
    game.state === Game.QUESTION_COUNTDOWN ||
    game.state === Game.FINAL_RESULTS ||
    game.state === Game.END
  ) {
    throw new Error('Invalid state');
  }

  if (questionPosition < 1 || questionPosition > game.metadata.questions.length) {
    throw new Error('Invalid question position');
  }

  if (game.atQuestion !== questionPosition) {
    throw new Error('Game currently not at specified question');
  }

  const question = game.metadata.questions[questionPosition - 1];
  const answers = question.answerOptions.map(({ correct, ...answers }) => answers);
  const quesInfo: PlayerQuestionInfoObj = {
    questionId: question.questionId,
    question: question.question,
    timeLimit: question.timeLimit,
    points: question.points,
    thumbnailUrl: question.thumbnailUrl,
    answerOptions: answers,
  };
  return quesInfo;
};

/**
 * Get the results for a particular question of the game a player is playing in
 *
 * @param {number} playerId - Id of the player
 * @param {number} questionposition - index of the question in the game (starts at 1)
 *
 * @returns {object} empty object
 */
const playerQuestionResults = (playerId: number, questionposition: number): QuestionResultObj => {
  const player = getPlayer(playerId);
  if (!player) {
    throw new Error('Player does not exist');
  }

  const game = getGameFromGameId(player.gameId);
  if (questionposition < 1 || questionposition > game.metadata.numQuestions) {
    throw new Error('Invalid question position');
  }

  if (game.state !== Game.ANSWER_SHOW) {
    throw new Error('Game not in ANSWER_SHOW state');
  }

  if (game.atQuestion !== questionposition) {
    throw new Error('Game not at this question');
  }

  const question = game.metadata.questions[questionposition - 1];
  const quesRes = createQuesResult(question);
  return quesRes;
};

/**
 * Get the results for a game as a player
 *
 * @param {number} playerId - Id of the player
 *
 * @returns {object} GameFinalResultObj - Final results of the game
 */

const playerFinalResults = (playerId: number): GameFinalResultObj => {
  const player = getPlayer(playerId);
  if (!player) {
    throw new Error('Player does not exist');
  }

  const game = getGameFromGameId(player.gameId);
  if (game.state !== Game.FINAL_RESULTS) {
    throw new Error('Game not in FINAL_RESULTS state');
  }

  const usersRankedByScore = rankUsers(game.gameId);
  const questionResults: QuestionResultObj[] = [];

  for (const question of game.metadata.questions) {
    const quesRes = createQuesResult(question);
    questionResults.push(quesRes);
  }

  return {
    usersRankedByScore,
    questionResults,
  };
};

export {
  playerQuestionInfo,
  playerQuestionResults,
  playerStatus,
  playerAnswerSubmission,
  playerGameJoin,
  playerFinalResults,
};
