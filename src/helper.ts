/** Importing Packages!
 */

import { getData } from './dataStore';
import {
  UserObj,
  QuestionObj,
  QuizObj,
  OptionObj,
  GameObj,
  PlayerObj,
  PlayerFinalScoreObj,
  QuestionResultObj,
} from './interface';
import isEmail from 'validator/lib/isEmail';
import { Game } from './enum';
import request from 'sync-request-curl';
import JsSHA from 'jssha';
import { getGameTimer, clearGameTimer } from './gameTimers';

const HUGGINGFACE_API_TOKEN = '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';

const data = getData();

/** Returns current time (in s)
 *
 * @returns {number} time
 */
const getCurrentTime = (): number => {
  return Math.floor(Date.now() / 1000);
};

/**
 * Generates a random numeric session ID of a given length.
 *
 * @returns {string} Randomly generated session ID
 */
const generateSession = (length: number = 6): string => {
  let session = '';
  for (let i = 0; i < length; i++) {
    session += Math.floor(Math.random() * 10);
  }
  return session in data.sessionMap ? generateSession() : session;
};

/**
 * Generates a unique game ID.
 *
 * @returns {number} - Randomly generated unique game ID.
 */
const generateGameId = (length: number = 6): number => {
  const data = getData();
  let gameId = '';
  for (let i = 0; i < length; i++) {
    gameId += Math.floor(Math.random() * 10);
  }

  return data.games.some((game) => game.gameId === parseInt(gameId))
    ? generateGameId(length)
    : parseInt(gameId);
};

/** Checks if an email address is valid.
 *
 * @param {string} email - The email to check.
 * @returns {boolean} True if email is valid, false otherwise.
 */
const isEmailValid = (email: string): boolean => {
  return isEmail(email);
};

/** Checks if an email address already exists.
 *
 * @param {string} email - The email to check.
 * @returns {boolean} True if email exists, false otherwise.
 */
const isEmailExists = (email: string): boolean => {
  return data.users.find((user) => user.email === email) !== undefined;
};

/** Checks if a name is valid.
 *
 * @param {string} name - The name to validate.
 * @returns {boolean} True if the name is valid, false otherwise.
 */
const isAuthNameValid = (name: string): boolean => {
  if (name.length < 2 || name.length > 20) {
    return false;
  }

  for (const char of name.toLowerCase()) {
    if (char >= 'a' && char <= 'z') {
      continue;
    } else if (" '-".includes(char)) {
      continue;
    } else {
      return false;
    }
  }
  return true;
};

/** Checks if a password meets security requirements.
 *
 * @param {string} password - The password to validate.
 * @returns {boolean} True if the password is valid, false otherwise.
 */
const isPasswordValid = (password: string): boolean => {
  if (password.length < 8) {
    return false;
  }
  let hasNumber = false;
  let hasLetter = false;

  for (const char of password.toLowerCase()) {
    if (char >= 'a' && char <= 'z') {
      hasLetter = true;
    } else if (char >= '0' && char <= '9') {
      hasNumber = true;
    }
  }

  return hasLetter && hasNumber;
};

/** Checks if the provided password is correct for the given email.
 *
 * @param {string} email - The user's email.
 * @param {string} password - The password to check.
 * @returns {boolean} True if the password is correct, false otherwise.
 */
const isPasswordCorrect = (email: string, password: string): boolean => {
  const user = data.users.find((user) => user.email === email);
  const hashedPassword = hashPassword(password);
  return user.password === hashedPassword;
};

/**
 * Returns user object based on a session,
 * or undefined if the session is invalid.
 *
 * @param {string} session - The session ID to validate.
 * @returns {UserObj | undefined} - The user object if valid, else undefined.
 */
const getUser = (session: string): UserObj | undefined => {
  const userId = data.sessionMap[session];
  if (!userId) return undefined;

  return data.users.find((user) => user.userId === userId);
};

/** Checks if a quiz name is valid.
 *
 * @param {string} quizName - The quiz name to validate.
 * @returns {boolean} True if the quiz name is valid, false otherwise.
 */
const isQuizNameValid = (quizName: string): boolean => {
  if (quizName.length < 3 || quizName.length > 30) {
    return false;
  }

  for (const char of quizName.toLowerCase()) {
    if (char >= 'a' && char <= 'z') {
      continue;
    } else if (char === ' ') {
      continue;
    } else if (char >= '0' && char <= '9') {
      continue;
    } else {
      return false;
    }
  }
  return true;
};

/** Checks if a quizId is valid.
 *
 * @param {number} quizId - The quiz ID to validate.
 * @returns {QuizObj | undefined} True if the quiz ID is valid, false otherwise.
 */
const getQuizFromQuizId = (quizId: number): QuizObj | undefined => {
  return data.quizzes.find((quiz) => quiz.quizId === quizId);
};

/** Checks if user owns a quiz or not
 * @param {UserObj} user
 * @param {number} quizId
 * @returns {boolean}
 */
const userOwnsQuiz = (user: UserObj, quizId: number): boolean => {
  if (!user.ownedQuizzes.includes(quizId)) return false;
  return true;
};

/** Generates an array of numOptions randomly shuffled colors.
 * @param {number} numOptions - number of options for a question
 * @returns {string[]} - returns an array of numOptions randomly shuffled colors.
 */
const randomColor = (numOptions: number): string[] => {
  const quizColors = [
    'red',
    'blue',
    'green',
    'yellow',
    'orange',
    'purple',
    'pink',
  ];
  const shuffled = [...quizColors];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, numOptions);
};

/** Checks if question is valid or not.
 * @param {number} quizId
 * @param {string} question
 * @param {number} timeLimit
 * @param {number} points
 * @param {Pick<OptionObj, 'answer' | 'correct'>[]} answerOptions
 * @returns {boolean} - return true or false based on the conditions.
 */
const isQuestionValid = (
  quizId: number,
  question: string,
  timeLimit: number,
  points: number,
  answerOptions: Pick<OptionObj, 'answer' | 'correct'>[]
): boolean => {
  if (question.length > 50 || question.length < 5) return false;
  if (answerOptions.length > 6 || answerOptions.length < 2) return false;
  if (timeLimit <= 0) return false;
  if (points < 1 || points > 10) return false;

  const map: Record<string, boolean> = {};
  let correctOrNot = false;
  for (const ans of answerOptions) {
    const ansDesc = ans.answer;
    if (ansDesc.length < 1 || ansDesc.length > 30) return false;
    if (ans.correct === true) correctOrNot = true;
    if (ansDesc in map) return false;
    map[ansDesc] = true;
  }
  if (correctOrNot === false) return false;

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) return false;
  if (quiz.timeLimit + timeLimit > 180) return false;
  return true;
};

/**
 * Checks thumbnail
 * @param {string} thumbnail
 * @returns {boolean}
 */
const checkThumbnail = (thumbnail: string): boolean => {
  thumbnail = thumbnail.trim().toLowerCase();
  if (
    !thumbnail.endsWith('jpg') &&
    !thumbnail.endsWith('jpeg') &&
    !thumbnail.endsWith('png')
  ) {
    return false;
  }
  if (!thumbnail.startsWith('http://') && !thumbnail.startsWith('https://')) {
    return false;
  }
  return true;
};

/** Gets the user from email
 * The functions assume that email exists.
 * @param {string} email - email to find the user
 * @returns {UserObj} UserObj if user exsts - undefined if not
 */
const getUserFromEmail = (email: string): UserObj => {
  return data.users.find((user) => user.email === email);
};

/** Gets question from question id.
 * @param {number} quizId
 * @param {number} quesId
 * @returns {QuestionObj | undefined}
 */
const getQuestionFromQuestionId = (
  quizId: number,
  quesId: number
): QuestionObj | undefined => {
  const quiz = getQuizFromQuizId(quizId);
  return quiz.questions.find((ques) => ques.questionId === quesId);
};

/** Checks if new position is valid or not
 * @param {number} quizId
 * @param {number} quesId
 * @param {number} newPosition
 * @returns {boolean}
 */
const isNewPositionValid = (
  quizId: number,
  quesId: number,
  newPosition: number
): boolean => {
  const quiz = getQuizFromQuizId(quizId);
  const quesPosition = quiz.questions.findIndex(
    (ques) => ques.questionId === quesId
  );
  if (
    quesPosition === -1 ||
    newPosition < 0 ||
    newPosition > quiz.questions.length - 1
  ) {
    return false;
  }
  if (quesPosition === newPosition) return false;
  return true;
};

/** Returns a question based on the quiz title and description using the LLM API
 * @param {string} title
 * @param {string} description
 * @returns {string} question
 */
const generateQuestion = (title: string, description: string): string => {
  const res = request(
    'POST',
    'https://api-inference.huggingface.co/models/google/flan-t5-large',
    {
      headers: {
        Authorization: `Bearer ${HUGGINGFACE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      json: {
        inputs: `Generate one relevant question on the topic "${title}"
      based on the description "${description}".
      The question must strictly be shorter than 50 letters.`,
      },
    }
  );

  const question = JSON.parse(res.body as string)[0].generated_text.trim();
  if (question.length >= 5 && question.length <= 50) return question;
  return 'Question Not Found';
};

/** Returns a question based on the quiz title and description using the LLM API
 * @param {string} code
 * @param {string} toTranslate
 * @returns {string}
 */
const translateString = (code: string, toTranslate: string): string => {
  console.log(toTranslate);
  const toLine = `opus-mt-en-${code}`;
  const res = request(
    'POST',
    `https://api-inference.huggingface.co/models/Helsinki-NLP/${toLine}`,
    {
      headers: {
        Authorization: `Bearer ${HUGGINGFACE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      json: {
        inputs: toTranslate,
      },
    }
  );
  const response = JSON.parse(res.body as string);
  if (!Array.isArray(response) || !response[0]?.translation_text) {
    return 'Translation failed';
  }
  return response[0].translation_text.trim();
};

/** Returns true or false if a string is alphanumeric
 *
 * @param {string} string - string to be checked
 * @returns {boolean} - True if alphanumeric, false if not
 */
const isAlphaNumSpace = (string: string): boolean => {
  // Using regex
  const alphaNum = /^[a-zA-Z0-9 ]+$/;
  return alphaNum.test(string);
};

/** Finds game from gameId
 *
 * @param {number} gameId - identifier for game
 *
 * @returns {GameObj | undefined } GameObj - returns GameObj of specified game, undefined if not
 */
const getGameFromGameId = (gameId: number): GameObj | undefined => {
  const data = getData();
  return data.games.find((game) => game.gameId === gameId);
};

/** Returns true if a player is in specified game
 *
 * @param {string} playerName - Name of player
 * @param {number} gameId - Unique identifier for game
 *
 * @returns {boolean} True if player in game, false if not
 */
const isPlayerInGame = (playerName: string, gameId: number): boolean => {
  const game = getGameFromGameId(gameId);
  if (game.players.includes(playerName)) {
    return true;
  }

  return false;
};

/** Generates a Player Name if (when joining) player name is empty
 *
 * @returns {string} Generated player name
 *
 */
const generatePlayerName = (): string => {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  const digits = '0123456789';

  // Takes Reduces letters into 5 random letters, and digits into 3 random digits
  const randomLetters = letters
    .split('')
    .sort(() => 0.5 - Math.random())
    .slice(0, 5)
    .join('');
  const randomDigits = digits
    .split('')
    .sort(() => 0.5 - Math.random())
    .slice(0, 3)
    .join('');

  return randomLetters + randomDigits;
};
/** Checks if any game for a given quiz is in END state or not.
 * @param {number} quizId
 * @returns {boolean} - returns true if there is all games in the quiz are in end state
 * and false if it is not.
 */
const areQuizGamesEnded = (quizId: number): boolean => {
  const games = getData().games;
  for (const game of games) {
    if (game.metadata.quizId === quizId && game.state !== Game.END) {
      return false;
    }
  }
  return true;
};

/** Checks if player exists using playerId
 * @param {number} playerId
 * @returns {PlayerObj | undefined} PlayerObj - returns PlayerObj of specified player,
 * undefined if not
 */

const getPlayer = (playerId: number): PlayerObj | undefined => {
  const data = getData();
  const player = data.players.find((player) => player.playerId === playerId);
  return player;
};

/**
 * function to hash a password using SHA-256.
 * @param {string} password - The plain text password to hash.
 * @returns {string} hashed password
 */

const hashPassword = (password: string): string => {
  const shaObj = new JsSHA('SHA-256', 'TEXT', { encoding: 'UTF8' });
  shaObj.update(password);
  return shaObj.getHash('HEX');
};

/**
 * Changes game state to QUESTION_COUNTDOWN
 * @param {number} gameId
 */
const goToCountdownState = (gameId: number) => {
  const game = getGameFromGameId(gameId);
  if (!game) throw new Error('Game does not exist');

  if (
    game.state !== Game.LOBBY &&
    game.state !== Game.ANSWER_SHOW &&
    game.state !== Game.QUESTION_CLOSE
  ) {
    throw new Error('Cannot go to countdown from current state');
  }

  if (game.atQuestion >= game.metadata.questions.length) {
    throw new Error('No more questions available');
  }

  const timer = getGameTimer(gameId);
  game.atQuestion += 1;
  game.state = Game.QUESTION_COUNTDOWN;

  timer.countdownTimer = setTimeout(() => {
    if (game.state === Game.QUESTION_COUNTDOWN) {
      game.state = Game.QUESTION_OPEN;
      const question = game.metadata.questions[game.atQuestion - 1];
      question.startTime = getCurrentTime();

      timer.questionOpenTimer = setTimeout(() => {
        if (game.state === Game.QUESTION_OPEN) {
          game.state = Game.QUESTION_CLOSE;
        }
      }, question.timeLimit * 1000);
    }
  }, 3000);
};

/**
 * Changes game state to QUESTION_OPEN by skipping countdown
 * @param {number} gameId
 */
const skipCountdownState = (gameId: number) => {
  const game = getGameFromGameId(gameId);
  if (!game) throw new Error('Game does not exist');

  if (game.state !== Game.QUESTION_COUNTDOWN) {
    throw new Error('Cannot skip countdown in current state');
  }

  const timer = getGameTimer(gameId);
  if (timer.countdownTimer) {
    clearTimeout(timer.countdownTimer);
    timer.countdownTimer = null;
  }

  game.state = Game.QUESTION_OPEN;

  const question = game.metadata.questions[game.atQuestion - 1];
  question.startTime = getCurrentTime();

  timer.questionOpenTimer = setTimeout(() => {
    if (game.state === Game.QUESTION_OPEN) {
      game.state = Game.QUESTION_CLOSE;
    }
  }, question.timeLimit * 1000);
};

/**
 * Changes game state to ANSWER_SHOW
 * @param {number} gameId
 */
const goToAnswerState = (gameId: number) => {
  const game = getGameFromGameId(gameId);
  if (!game) throw new Error('Game does not exist');

  if (game.state === Game.ANSWER_SHOW) {
    throw new Error('Already in ANSWER_SHOW state');
  }

  if (game.state !== Game.QUESTION_OPEN && game.state !== Game.QUESTION_CLOSE) {
    throw new Error('Cannot go to answer from current state');
  }

  game.state = Game.ANSWER_SHOW;
};

/**
 * Changes game state to FINAL_RESULTS
 * @param {number} gameId
 */
const goToFinalResultsState = (gameId: number) => {
  const game = getGameFromGameId(gameId);
  if (!game) throw new Error('Game does not exist');

  if (game.state === Game.FINAL_RESULTS) {
    throw new Error('Already in FINAL_RESULTS state');
  }

  if (game.state !== Game.ANSWER_SHOW && game.state !== Game.QUESTION_CLOSE) {
    throw new Error('Cannot go to final results from current state');
  }

  if (game.atQuestion < game.metadata.questions.length) {
    throw new Error('Final results only after last question');
  }

  game.state = Game.FINAL_RESULTS;
};

/**
 * Changes game state to END_GAME
 * @param {number} gameId
 */
const goToEndGame = (gameId: number) => {
  const game = getGameFromGameId(gameId);
  if (!game) throw new Error('Game does not exist');

  clearGameTimer(gameId);
  game.state = Game.END;
}

/*
 * function to rank users by scores
 * @param {number} gameId - The game id
 * @returns {object[]} PlayerFinalScoreObj - array of player results
 */

const rankUsers = (gameId: number): PlayerFinalScoreObj[] => {
  const game = getGameFromGameId(gameId);
  // get players
  const usersRankedByScore = [];
  for (const nameGame of game.players) {
    for (const nameData of data.players) {
      if (nameData.playerName === nameGame) {
        const player: PlayerFinalScoreObj = {
          playerName: nameGame,
          score: nameData.score,
        };
        usersRankedByScore.push(player);
      }
    }
  }
  // rank players
  usersRankedByScore.sort((a, b) => b.score - a.score);
  return usersRankedByScore;
};

/**
 * function to rank users by scores
 * @param {object} question QuestionObj - question object
 * @returns {object} QuestionResultObj - question results
 */

const createQuesResult = (question: QuestionObj): QuestionResultObj => {
  const totalPlayers =
    question.playersCorrect.length + question.playersWrong.length;
  const answerTimesSum = question.answerTimes.reduce(
    (sum, time) => sum + time,
    0
  );
  const averageAnswerTime =
    question.answerTimes.length > 0
      ? Math.round(answerTimesSum / question.answerTimes.length)
      : 0;
  const percentCorrect =
    totalPlayers > 0
      ? Math.round((question.playersCorrect.length / totalPlayers) * 100)
      : 0;

  const quesRes: QuestionResultObj = {
    questionId: question.questionId,
    playersCorrect: question.playersCorrect,
    averageAnswerTime,
    percentCorrect,
  };
  return quesRes;
};

export {
  getCurrentTime,
  generateSession,
  isEmailValid,
  isEmailExists,
  isAuthNameValid,
  isPasswordValid,
  isPasswordCorrect,
  getUser,
  isQuizNameValid,
  getQuizFromQuizId,
  randomColor,
  isQuestionValid,
  getUserFromEmail,
  getQuestionFromQuestionId,
  isNewPositionValid,
  generateQuestion,
  checkThumbnail,
  generateGameId,
  userOwnsQuiz,
  isAlphaNumSpace,
  isPlayerInGame,
  getGameFromGameId,
  generatePlayerName,
  areQuizGamesEnded,
  getPlayer,
  translateString,
  hashPassword,
  goToAnswerState,
  goToCountdownState,
  goToFinalResultsState,
  goToEndGame,
  skipCountdownState,
  rankUsers,
  createQuesResult,
};
