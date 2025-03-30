import {
  EmptyObj,
  ErrorObj,
  UserObj,
  // UserIdObj,
  UserDetailsObj,
  UserSessionObj,
} from './interface';
import { getData } from './dataStore';

import {
  isEmailValid,
  isEmailExists,
  isAuthNameValid,
  isPasswordCorrect,
  isPasswordValid,
  getUser,
  generateSessionId,
} from './helper';
/**
 * Register a user with an email, password, and names, then return their userId value.
 *
 * @param {string} email
 * @param {string} password
 * @param {string} nameFirst
 * @param {string} nameLast
 *
 * @returns {object} this is the userId value to uniquely identify a student
 *
 */

const adminAuthRegister = (
  email: string,
  password: string,
  nameFirst: string,
  nameLast: string
): ErrorObj | UserSessionObj => {
  if (!isEmailValid(email)) return { error: 'Email not valid!' };
  if (isEmailExists(email)) return { error: 'Email already used by another user!' };
  if (!isAuthNameValid(nameFirst) || !isAuthNameValid(nameLast)) return { error: 'Name not valid' };
  if (!isPasswordValid(password)) return { error: 'Password not valid!' };

  const data = getData();
  const userId = data.users.length + 1;
  const sessionId = generateSessionId();

  const user: UserObj = {
    userId: userId,
    email: email,
    password: password,
    nameFirst: nameFirst,
    nameLast: nameLast,
    numSuccessfulLogins: 1,
    numFailedPasswordsSinceLastLogin: 0,
    ownedQuizzes: [],
    passwordsUsed: [password],
  };

  data.users.push(user);
  data.sessionMap[sessionId] = userId;
  return {
    sessionId: sessionId,
  };
};

/**
 * Given a registered user's email and password, return their userId value.
 *
 * @param {string} email
 * @param {string} password
 *
 * @returns {object} this is the userId value to uniquely identify a student
 *
 */

const adminAuthLogin = (email: string, password: string): ErrorObj | UserSessionObj => {
  const data = getData();

  // see if email exists
  if (!isEmailExists(email)) {
    return { error: 'Email address does not exist' };
  }
  const user = data.users.find((user) => user.email === email);

  // if no user was found, return an error
  if (!user) {
    return { error: 'User not found' }; // This should not happen if isEmailExists works correctly
  }

  // check if the password is correct for the given email
  if (!isPasswordCorrect(email, password)) {
    user.numFailedPasswordsSinceLastLogin++;
    return { error: 'Password is not correct for the given email' };
  }

  user.numSuccessfulLogins++;
  user.numFailedPasswordsSinceLastLogin = 0;

  // generating a session
  const sessionId = generateSessionId();
  data.sessionMap[sessionId] = user.userId;

  return { sessionId: sessionId };
};

/**
 * Given a session Id, returns information on the user
 *
 * @param {string} sessionId - Unique identifier for user's current session
 *
 * @returns {object} ErrorObj - If error detected | UserDetailsObj - If successful:
 *    user - Object that holds user's information
 *   {integer} userId - Unique identifier for user (same as Id passed to function)
 *   {string} name - User's full name, made by nameFirst + ' ' + nameLast
 *   {string} email - User's email
 *   {integer} numSuccessfulLogins - Number of successful logins into specific user's Toohak account
 *   {integer} numFailedPasswordsSinceLastLogin - Number of failed passwords before logging in
 */
const adminUserDetails = (sessionId: string): ErrorObj | UserDetailsObj => {
  const user = getUser(sessionId);
  if (!user) {
    return { error: 'User does not exist' };
  }
  return {
    user: {
      userId: user.userId,
      name: `${user.nameFirst} ${user.nameLast}`,
      email: user.email,
      numSuccessfulLogins: user.numSuccessfulLogins,
      numFailedPasswordsSinceLastLogin: user.numFailedPasswordsSinceLastLogin,
    },
  };
};

/**
 * Directly modifies the admin user's information given the user's current details
 *
 * @param {string} sessionId - Unique identifier for user's current session
 * @param {string} email - User's email
 * @param {string} nameFirst - User's first name
 * @param {string} nameLast - User's last name
 *
 * @returns {object} EmptyObj | ErrorObj - EmptyObj if successful , ErrorObj if error detected
 */

const adminUserDetailsUpdate = (
  sessionId: string,
  email: string,
  nameFirst: string,
  nameLast: string
): EmptyObj | ErrorObj => {
  const user = getUser(sessionId);

  if (!user) return { error: 'User does not exist' };
  if (isEmailExists(email) && user.email !== email) return { error: 'Email already in use' };
  if (!isEmailValid(email)) return { error: 'Not an email' };
  if (!isAuthNameValid(nameFirst)) return { error: 'Invalid first name' };
  if (!isAuthNameValid(nameLast)) return { error: 'Invalid last name' };

  user.email = email;
  user.nameFirst = nameFirst;
  user.nameLast = nameLast;

  return {};
};

/**
 * Given details relating to a password change,
 * update the password of a logged in user.
 *
 * @param {integer} userId - Unique identifier for user
 * @param {string} oldPassword - oldPassword of the user
 * @param {string} newPassword - newPassword of the user
 *
 * @returns {Object}
 */
const adminUserPasswordUpdate = (
  sessionId: string,
  oldPassword: string,
  newPassword: string
): EmptyObj | ErrorObj => {
  const user = getUser(sessionId);

  // check if valid session
  if (!user) {
    return { error: 'Session is empty or invalid' };
  }

  // check if the old password matches
  if (!isPasswordCorrect(user.email, oldPassword)) {
    return { error: 'old password isnt the correct old password' };
  }

  // check if the new and old password match
  if (oldPassword === newPassword) {
    return { error: 'the old and new password match' };
  }

  // check if the new password has been used before
  if (user.passwordsUsed.includes(newPassword)) {
    return { error: 'new password has been used before' };
  }

  // check if the new password is valid
  if (!isPasswordValid(newPassword)) {
    return {
      error: 'invalid new password',
    };
  }

  user.password = newPassword;
  user.passwordsUsed.push(newPassword);

  return {};
};

export {
  adminAuthRegister,
  adminUserDetails,
  adminUserDetailsUpdate,
  adminAuthLogin,
  adminUserPasswordUpdate,
};
