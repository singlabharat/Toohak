/** Importing Packages!
 */

import { getData } from './dataStore';
import { ResponseObj, UserObj, QuestionObj, CheckQuestionObj } from './interface';
import isEmail from 'validator/lib/isEmail';

import request from 'sync-request-curl';
import { port, url } from './config.json';

const SERVER_URL = `${url}:${port}`;
const TIMEOUT_MS = 5 * 1000;

const data = getData();

/**
 * Wrapper function to make POST requests
 *
 * @param {string} route
 * @param {object} headers
 * @param {object} json
 *
 * @returns {object}
 *   {object} body
 *   {integer} statusCode
 */
const post = (route: string, headers: any, json: any): ResponseObj => {
  const res = request('POST', SERVER_URL + route, { headers, json, timeout: TIMEOUT_MS });
  return { body: JSON.parse(String(res.body)), statusCode: res.statusCode };
};

/**
 * Wrapper function to make GET requests
 *
 * @param {string} route
 * @param {object} headers
 *
 * @returns {object}
 *   {object} body
 *   {integer} statusCode
 */
const get = (route: string, headers: any): ResponseObj => {
  const res = request('GET', SERVER_URL + route, { headers, timeout: TIMEOUT_MS });
  return { body: JSON.parse(String(res.body)), statusCode: res.statusCode };
};

/**
 * Wrapper function to make PUT requests
 *
 * @param {string} route
 * @param {object} headers
 * @param {object} json
 *
 * @returns {object}
 *   {object} body
 *   {integer} statusCode
 */
const put = (route: string, headers: any, json: any): ResponseObj => {
  const res = request('PUT', SERVER_URL + route, { headers, json, timeout: TIMEOUT_MS });
  return { body: JSON.parse(String(res.body)), statusCode: res.statusCode };
};

/**
 * Wrapper function to make DELETE requests
 *
 * @param {string} route
 * @param {object} headers
 *
 * @returns {object}
 *   {object} body
 *   {integer} statusCode
 */
const del = (route: string, headers: any): ResponseObj => {
  const res = request('DELETE', SERVER_URL + route, { headers, timeout: TIMEOUT_MS });
  return { body: JSON.parse(String(res.body)), statusCode: res.statusCode };
};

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
    } else if (' \'-'.includes(char)) {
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
  return user.password === password;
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

  const quiz = data.quizzes.find((quiz) => quiz.name === quizName);

  if (quiz) {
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
 * @returns {boolean} True if the quiz ID is valid, false otherwise.
 */
const isQuizIdValid = (quizId: number): boolean => {
  return data.quizzes.find((quiz) => quiz.quizId === quizId) !== undefined;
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
    'teal',
    'pink',
    'indigo',
    'lime'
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
 * @param {CheckQuestionObj} ques
 * @returns {boolean} - return true or false based on the conditions.
 */
const isQuestionValid = (quizId: number, ques: CheckQuestionObj): boolean => {
  if (ques.question.length > 50 || ques.question.length < 5) return false;
  if (ques.answerOptions.length > 6 || ques.answerOptions.length < 2) return false;
  if (ques.timeLimit <= 0) return false;
  if (ques.points < 1 || ques.points > 10) return false;

  const map: Record<string, boolean> = {};
  let correctOrNot = false;
  for (const ans of ques.answerOptions) {
    const ansDesc = ans.answer;
    if (ansDesc.length < 1 || ansDesc.length > 30) return false;
    if (ans.correct === true) correctOrNot = true;
    if (ansDesc in map) return false;
    map[ansDesc] = true;
  }
  if (correctOrNot === false) return false;

  const quiz = data.quizzes.find((quiz) => quiz.quizId === quizId);
  let timeLimit = 0;
  for (const q of quiz.questions) timeLimit += q.timeLimit;
  if (timeLimit + ques.timeLimit > 180) return false;
  return true;
};

/** Gets the user from email
 * The functions assume that email exists.
 * @param {string} email - email to find the user
 * @returns {UserObj}
 */
const getUserFromEmail = (email: string): UserObj => {
  return data.users.find((user) => user.email === email);
};

/** Gets question from question id.
 * @param {number} quizId
 * @param {number} quesId
 * @returns {QuestionObj | undefined}
 */
const getQuestionFromQuestionId = (quizId: number, quesId: number): QuestionObj | undefined => {
  const quiz = data.quizzes.find((quiz) => quiz.quizId === quizId);
  return quiz.questions.find((ques) => ques.questionId === quesId);
};

/** Checks if new position is valid or not
 * @param {number} quizId
 * @param {number} quesId
 * @param {number} newPosition
 * @returns {boolean}
 */
const isNewPositionValid = (quizId: number, quesId: number, newPosition: number): boolean => {
  const quiz = data.quizzes.find((quiz) => quiz.quizId === quizId);
  const ques = quiz.questions.find((ques) => ques.questionId === quesId);
  if (newPosition < 0 || newPosition > quiz.questions.length - 1) return false;
  if (ques.position === newPosition) return false;
  return true;
};

export {
  post,
  get,
  put,
  del,
  getCurrentTime,
  generateSession,
  isEmailValid,
  isEmailExists,
  isAuthNameValid,
  isPasswordValid,
  isPasswordCorrect,
  getUser,
  isQuizNameValid,
  isQuizIdValid,
  randomColor,
  isQuestionValid,
  getUserFromEmail,
  getQuestionFromQuestionId,
  isNewPositionValid
};
