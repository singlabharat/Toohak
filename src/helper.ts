/** Importing Packages!
 */

import { getData } from './dataStore';
import { ResponseObj, UserObj } from './interface';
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
 * @param {object} json - details to pass to the request
 *
 * @returns {object}
 *   {object} body - the response
 *   {integer} statusCode
 */
const post = (route: string, json: any): ResponseObj => {
  const res = request('POST', SERVER_URL + route, { json, timeout: TIMEOUT_MS });
  return { body: JSON.parse(String(res.body)), statusCode: res.statusCode };
};

/**
 * Wrapper function to make GET requests
 *
 * @param {string} route
 * @param {object} qs - query string parameters in the request
 *
 * @returns {object}
 *   {object} body - the response
 *   {integer} statusCode
 */
const get = (route: string, qs: any): ResponseObj => {
  const res = request('GET', SERVER_URL + route, { qs, timeout: TIMEOUT_MS });
  return { body: JSON.parse(String(res.body)), statusCode: res.statusCode };
};

/**
 * Wrapper function to make PUT requests
 *
 * @param {string} route
 * @param {object} json - details to pass to the request
 *
 * @returns {object}
 *   {object} body - the response
 *   {integer} statusCode
 */
const put = (route: string, json: any): ResponseObj => {
  const res = request('PUT', SERVER_URL + route, { json, timeout: TIMEOUT_MS });
  return { body: JSON.parse(String(res.body)), statusCode: res.statusCode };
};

/**
 * Wrapper function to make DELETE requests
 *
 * @param {string} route
 * @param {object} qs - query string parameters in the request
 *
 * @returns {object}
 *   {object} body - the response
 *   {integer} statusCode
 */
const del = (route: string, qs: any): ResponseObj => {
  const res = request('DELETE', SERVER_URL + route, { qs, timeout: TIMEOUT_MS });
  return { body: JSON.parse(String(res.body)), statusCode: res.statusCode };
};

/** Returns current time (in s)
 *
 * @returns {number} time
 */
function getCurrentTime(): number {
  return Math.floor(Date.now() / 1000);
}

/**
 * Generates a random numeric session ID of a given length.
 *
 * @returns {string} Randomly generated session ID
 */
const generateSessionId = (length: number = 6): string => {
  let sessionId = '';
  for (let i = 0; i < length; i++) {
    sessionId += Math.floor(Math.random() * 10);
  }
  return sessionId;
};

/** Checks if an email address is valid.
 *
 * @param {string} email - The email to check.
 * @returns {boolean} True if email is valid, false otherwise.
 */
function isEmailValid(email: string): boolean {
  return isEmail(email);
}

/** Checks if an email address already exists.
 *
 * @param {string} email - The email to check.
 * @returns {boolean} True if email exists, false otherwise.
 */
function isEmailExists(email: string): boolean {
  return data.users.find((user) => user.email === email) !== undefined;
}

/** Checks if a name is valid.
 *
 * @param {string} name - The name to validate.
 * @returns {boolean} True if the name is valid, false otherwise.
 */
function isAuthNameValid(name: string): boolean {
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
}

/** Checks if a password meets security requirements.
 *
 * @param {string} password - The password to validate.
 * @returns {boolean} True if the password is valid, false otherwise.
 */
function isPasswordValid(password: string): boolean {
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
}

/** Checks if the provided password is correct for the given email.
 *
 * @param {string} email - The user's email.
 * @param {string} password - The password to check.
 * @returns {boolean} True if the password is correct, false otherwise.
 */
function isPasswordCorrect(email: string, password: string): boolean {
  const user = data.users.find((user) => user.email === email);
  return user.password === password;
}

/** Returns user obejct that corresponds to sessionId, or undefined if user doesn't exist
 *
 * @param {number} sessionId - The user ID to validate.
 * @returns {object | undefined} - user Object that holds user's information
 * | undefined - if user does not exist
 */
const getUserFromSession = (sessionId: string): UserObj | undefined => {
  const data = getData();
  return data.users.find((user) => user.sessions.includes(sessionId));
};

/** Returns user obejct that corresponds to userId, or undefined if user doesn't exist
 *
 * @param {number} userId - The user ID to validate.
 * @returns {object | undefined} - user Object that holds user's information
 * | undefined - if user does not exist
 */
function getUser(userId: number): UserObj | undefined {
  return data.users.find((user) => user.userId === userId);
}

/** Checks if a quiz name is valid.
 *
 * @param {string} quizName - The quiz name to validate.
 * @returns {boolean} True if the quiz name is valid, false otherwise.
 */
function isQuizNameValid(quizName: string): boolean {
  if (quizName.length < 3 || quizName.length > 30) {
    return false;
  }

  const quiz = data.quizzes.find((quiz) => quiz.quizName === quizName);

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
}

/** Checks if a quizId is valid.
 *
 * @param {number} quizId - The quiz ID to validate.
 * @returns {boolean} True if the quiz ID is valid, false otherwise.
 */
function isQuizIdValid(quizId: number): boolean {
  return data.quizzes.find((quiz) => quiz.quizId === quizId) !== undefined;
}

export {
  post,
  get,
  put,
  del,
  getCurrentTime,
  generateSessionId,
  getUserFromSession,
  isEmailValid,
  isEmailExists,
  isAuthNameValid,
  isPasswordValid,
  isPasswordCorrect,
  getUser,
  isQuizNameValid,
  isQuizIdValid,
};
