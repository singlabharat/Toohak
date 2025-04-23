import { getData } from './dataStore';
import {
  GameStatusObj,
  GameIdObj,
  GameObj,
  EmptyObj,
  QuestionResultObj,
  GameFinalResultObj,
} from './interface';
import { Game, Actions } from './enum';
import {
  getUser,
  getQuizFromQuizId,
  userOwnsQuiz,
  generateGameId,
  getGameFromGameId,
  getPlayer,
  goToAnswerState,
  goToCountdownState,
  goToFinalResultsState,
  skipCountdownState,
  goToEndGame,
  rankUsers,
  createQuesResult,
} from './helper';

/**
 * Starts a new game for a quiz.
 *
 * @param {string} session - the session ID of the user
 * @param {number} quizId - the ID of the quiz
 * @param {number} autoStartNum - the number of players required to auto-start the game
 *
 * @returns {object} - an object containing the gameId
 */

const adminQuizGameStart = (
  session: string,
  quizId: number,
  autoStartNum: number
): GameIdObj => {
  const data = getData();
  const user = getUser(session);

  if (!user) {
    throw new Error('Session invalid!');
  }

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist!');
  }

  if (!userOwnsQuiz(user, quizId)) {
    throw new Error('You are not an owner of this Quiz!');
  }

  if (autoStartNum > 50) {
    throw new Error('autoStartNum cannot be greater than 50!');
  }

  if (quiz.questions.length === 0) {
    throw new Error('This quiz does not have any questions in it!');
  }

  const activeGames = data.games.filter(
    (game) => game.metadata.quizId === quizId && game.state !== Game.END
  );

  if (activeGames.length >= 10) {
    throw new Error('Cannot have more than 10 active games for this quiz!');
  }

  const quizCopy = JSON.parse(JSON.stringify(quiz));
  const newGameId = generateGameId();
  const newGame: GameObj = {
    gameId: newGameId,
    state: Game.LOBBY,
    players: [],
    atQuestion: 0,
    metadata: quizCopy,
    music: 'Off',
    autoStartNum: autoStartNum,
  };
  data.games.push(newGame);
  return { gameId: newGameId };
};

/** Given a valid session, quizId, and gameId, returns info about the state of a game,
 * given the quiz is owned
 *
 * @param {string} session - Identifies the logged-in user
 * @param {integer} quizId - Identifies the quiz the user wants to make a question for
 * @param {object} gameId - Identifies the current Game
 *
 * @returns {object} GameStatusObj - Info about the current game
 */
const adminQuizGameStatus = (
  session: string,
  quizId: number,
  gameId: number
): GameStatusObj => {
  const user = getUser(session);
  if (!user) {
    throw new Error('Session invalid');
  }
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist');
  }
  if (!userOwnsQuiz(user, quizId)) {
    throw new Error('Quiz not owned');
  }

  const data = getData();
  const game = data.games.find(
    (game) => game.gameId === gameId && game.metadata.quizId === quizId
  );
  if (!game) {
    throw new Error('Game does not exist');
  }

  return {
    state: game.state,
    atQuestion: game.atQuestion,
    players: game.players,
    metadata: game.metadata,
  };
};

/**
 * Updates the state of a quiz game based on the provided action.
 *
 * @param {string} session - session ID of the user
 * @param {number} quizId - ID of the quiz
 * @param {number} gameId - ID of the game
 * @param {string} action - action to perform
 *
 */
const adminQuizGameStateUpdate = (
  session: string,
  quizId: number,
  gameId: number,
  action: Actions
): EmptyObj => {
  const data = getData();
  const user = getUser(session);

  if (!user) {
    throw new Error('Session invalid!');
  }

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist!');
  }

  if (!userOwnsQuiz(user, quizId)) {
    throw new Error('You are not an owner of this Quiz!');
  }

  const game = data.games.find((game) => game.gameId === gameId);
  if (!game) {
    throw new Error('Game ID does not refer to a valid game within this quiz!');
  }

  if (!Object.values(Actions).includes(action as Actions)) {
    throw new Error('Invalid action entered!');
  }
  const actionEnum = action as Actions;

  switch (actionEnum) {
    case Actions.NEXT_QUESTION:
      goToCountdownState(gameId);
      break;
    case Actions.SKIP_COUNTDOWN:
      skipCountdownState(gameId);
      break;
    case Actions.GO_TO_ANSWER:
      goToAnswerState(gameId);
      break;
    case Actions.GO_TO_FINAL_RESULTS:
      goToFinalResultsState(gameId);
      break;
    case Actions.END:
      goToEndGame(gameId);
      break;
  }
  return {};
};

/**
 * Retrieves active and inactive game IDs for a quiz.
 *
 * @param {string} session - session ID of the user.
 * @param {number} quizId - ID of the quiz.
 *
 * @returns {object} - object containing arrays of active and inactive game IDs.
 */
const adminQuizGameView = (
  session: string,
  quizId: number
): { activeGames: number[]; inactiveGames: number[] } => {
  const data = getData();
  const user = getUser(session);

  if (!user) {
    throw new Error('Session is empty or invalid');
  }

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist');
  }

  if (!userOwnsQuiz(user, quizId)) {
    throw new Error('You are not an owner of this Quiz');
  }

  const activeGames = data.games
    .filter(
      (game) => game.metadata.quizId === quizId && game.state !== Game.END
    )
    .map((game) => game.gameId);

  const inactiveGames = data.games
    .filter(
      (game) => game.metadata.quizId === quizId && game.state === Game.END
    )
    .map((game) => game.gameId);

  return { activeGames, inactiveGames };
};

/**
 * Get the results for a game
 *
 * @param {number} quizId - Id of the quiz
 * @param {number} gameId - Id of the game
 * @param {string} session - session ID of the user.
 *
 * @returns {object} GameFinalResultObj - Final results of the game
 */

const adminGameFinalResults = (
  quizId: number,
  gameId: number,
  session: string
): GameFinalResultObj => {
  const user = getUser(session);

  if (!user) {
    throw new Error('Session is empty or invalid');
  }

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist');
  }

  if (!userOwnsQuiz(user, quizId)) {
    throw new Error('You are not an owner of this Quiz');
  }

  const game = getGameFromGameId(gameId);
  if (!game) {
    throw new Error('Game does not exist');
  }

  if (game.state !== Game.FINAL_RESULTS) {
    throw new Error('Game not in FINAL_RESULTS state');
  }

  const usersRankedByScore = rankUsers(gameId);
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
  adminQuizGameStart,
  adminQuizGameStatus,
  adminQuizGameStateUpdate,
  adminQuizGameView,
  adminGameFinalResults,
};
