import { EmptyObj, UserObj, UserDetailsObj, UserSessionObj } from './interface';
import { getData } from './dataStore';

import {
  isEmailValid,
  isEmailExists,
  isAuthNameValid,
  isPasswordCorrect,
  isPasswordValid,
  getUser,
  generateSession,
  getUserFromEmail,
  hashPassword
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
): UserSessionObj => {
  if (!isEmailValid(email)) {
    throw new Error('Email not valid!');
  }
  if (isEmailExists(email)) {
    throw new Error('Email already used by another user!');
  }
  if (!isAuthNameValid(nameFirst) || !isAuthNameValid(nameLast)) {
    throw new Error('Name not valid!');
  }
  if (!isPasswordValid(password)) {
    throw new Error('Password not valid!');
  }
  const data = getData();
  const userId = data.users.length + 1;
  const session = generateSession();
  const hashedPassword = hashPassword(password);

  const user: UserObj = {
    userId: userId,
    email: email,
    password: hashedPassword,
    nameFirst: nameFirst,
    nameLast: nameLast,
    numSuccessfulLogins: 1,
    numFailedPasswordsSinceLastLogin: 0,
    ownedQuizzes: [],
    passwordsUsed: [hashedPassword],
  };

  data.users.push(user);
  data.sessionMap[session] = userId;
  return {
    session: session,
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

const adminAuthLogin = (email: string, password: string): UserSessionObj => {
  const data = getData();

  if (!isEmailExists(email)) {
    throw new Error('Email address does not exist');
  }
  const user = getUserFromEmail(email);

  if (!isPasswordCorrect(email, password)) {
    user.numFailedPasswordsSinceLastLogin++;
    throw new Error('Password is not correct for the given email');
  }

  user.numSuccessfulLogins++;
  user.numFailedPasswordsSinceLastLogin = 0;
  const session = generateSession();
  data.sessionMap[session] = user.userId;

  return { session: session };
};

/**
 * Given a session Id, returns information on the user
 *
 * @param {string} session - Login identifier for user
 *
 * @returns {object} UserDetailsObj - Object that holds user's information
 *   {integer} userId - Unique identifier for user (same as Id passed to function)
 *   {string} name - User's full name, made by nameFirst + ' ' + nameLast
 *   {string} email - User's email
 *   {integer} numSuccessfulLogins - Number of successful logins into specific user's Toohak account
 *   {integer} numFailedPasswordsSinceLastLogin - Number of failed passwords before logging in
 */
const adminUserDetails = (session: string): UserDetailsObj => {
  const user = getUser(session);
  if (!user) {
    throw new Error('Session does not exist');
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
 * @param {string} session - Login identifier for user
 * @param {string} email - User's email
 * @param {string} nameFirst - User's first name
 * @param {string} nameLast - User's last name
 *
 * @returns {object} EmptyObj - Return an empty object if successful
 */

const adminUserDetailsUpdate = (
  session: string,
  email: string,
  nameFirst: string,
  nameLast: string
): EmptyObj => {
  const user = getUser(session);

  if (!user) {
    throw new Error('Session invalid');
  }
  if (isEmailExists(email) && user.email !== email) {
    throw new Error('Email already in use');
  }
  if (!isEmailValid(email)) {
    throw new Error('Not an email');
  }
  if (!isAuthNameValid(nameFirst)) {
    throw new Error('Invalid first name');
  }
  if (!isAuthNameValid(nameLast)) {
    throw new Error('Invalid last name');
  }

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
  session: string,
  oldPassword: string,
  newPassword: string
): EmptyObj => {
  const user = getUser(session);

  if (!user) {
    throw new Error('Session is empty or invalid');
  }

  if (!isPasswordCorrect(user.email, oldPassword)) {
    throw new Error('the old password isnt the correct old password');
  }

  const hashedNewPassword = hashPassword(newPassword);

  if (user.password === hashedNewPassword) {
    throw new Error('Old and new password match');
  }

  if (user.passwordsUsed.includes(hashedNewPassword)) {
    throw new Error('This new password has been used before');
  }

  if (!isPasswordValid(newPassword)) {
    throw new Error('new password is invalid');
  }

  user.password = hashedNewPassword;
  user.passwordsUsed.push(hashedNewPassword);

  return {};
};

/**
 * Logs out an admin user by invalidating their session.
 *
 * @param {string} session - The session ID to invalidate.
 *
 * @returns {EmptyObj} - EmptyObj if successful
 */

const adminAuthLogout = (session: string): EmptyObj => {
  const data = getData();

  const userId = data.sessionMap[session];
  if (!userId) {
    throw new Error('Session is empty or invalid');
  }

  delete data.sessionMap[session];

  return {};
};

export {
  adminAuthRegister,
  adminUserDetails,
  adminUserDetailsUpdate,
  adminAuthLogin,
  adminUserPasswordUpdate,
  adminAuthLogout,
};
