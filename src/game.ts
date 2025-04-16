import { getData } from './dataStore';
import { EmptyObj, QuizObj, QuizListObj, QuizIdObj, GameIdObj, GameObj } from './interface';
import { Game } from './enum';

import {
  getCurrentTime,
  getUser,
  isQuizNameValid,
  getQuizFromQuizId,
  getUserFromEmail,
  checkThumbnail,
  generateGameId,
  ifUserOwnsQuiz,
} from './helper';

/** Given a valid session, quizId, and gameId, returns info about the state of a game, given the quiz is owned
 *
 * @param {string} session - Identifies the logged-in user
 * @param {integer} quizId - Identifies the quiz the user wants to make a question for
 * @param {object} gameId - Identifies the current Game
 *
 * @returns {object} GameObj - Info about the current game
 */
const adminQuizGameStatus = (session: string, quizId: number, gameId: number): GameObj => {
  const user = getUser(session);
  if (!user) {
    throw new Error('Session invalid');
  }
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist');
  }
  if (!ifUserOwnsQuiz(user, quizId)) {
    throw new Error('Quiz not owned');
  }

  const data = getData();
  const game = data.games.find((game) => game.gameId === gameId);
  if (!game) {
    throw new Error('Game does not exist');
  }

  return game;
};

export { adminQuizGameStatus };
