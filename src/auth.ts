import {
  // EmptyObj,
  ErrorObj,
  UserObj,
  UserIdObj,
  // UserDetailsObj,
  UserSessionObj
} from './interface';
import { getData } from './dataStore';

import {
  isEmailValid,
  isEmailExists,
  isAuthNameValid,
  isPasswordCorrect,
  isPasswordValid,
  // getUser,
  generateSessionId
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
    sessionId: sessionId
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

function adminAuthLogin(email: string, password: string): ErrorObj | UserIdObj {
  const data = getData();
  // check if email exists
  if (!isEmailExists(email)) {
    return { error: 'Email address is non-existent' };
  }
  const user = data.users.find((user) => user.email === email);
  // check if password correct for the email provided
  if (!isPasswordCorrect(email, password)) {
    user.numFailedPasswordsSinceLastLogin++;
    return { error: 'Incorrect password entered' };
  }

  // for valid entries

  user.numSuccessfulLogins++;
  user.numFailedPasswordsSinceLastLogin = 0;
  return { userId: user.userId };
}

/**
 * Given a user Id, returns information on the user
 *
 * @param {integer} userId - Unique identifier for user
 *
 * @returns {object} user - Object that holds user's information
 *   {integer} userId - Unique identifier for user (same as Id passed to function)
 *   {string} name - User's full name, made by nameFirst + ' ' + nameLast
 *   {string} email - User's email
 *   {integer} numSuccessfulLogins - Number of successful logins into specific user's Toohak account
 *   {integer} numFailedPasswordsSinceLastLogin - Number of failed passwords before logging in
 */
// function adminUserDetails(userId: number): ErrorObj | UserDetailsObj {
//   const user = getUser(userId);
//   if (!user) {
//     return { error: 'User does not exist' };
//   }
//   return {
//     user: {
//       userId: userId,
//       name: `${user.nameFirst} ${user.nameLast}`,
//       email: user.email,
//       numSuccessfulLogins: user.numSuccessfulLogins,
//       numFailedPasswordsSinceLastLogin: user.numFailedPasswordsSinceLastLogin,
//     },
//   };
// }

/**
 * Directly modifies the admin user's information given the user's current details
 *
 * @param {integer} userId - Unique identifier for user
 * @param {string} email - User's email
 * @param {string} nameFirst - User's first name
 * @param {string} nameLast - User's last name
 *
 * @returns {Object}
 */

// function adminUserDetailsUpdate(
//   userId: number,
//   email: string,
//   nameFirst: string,
//   nameLast: string
// ): EmptyObj | ErrorObj {
//   const user = getUser(userId);

//   if (!user) return { error: 'User does not exist' };
//   if (isEmailExists(email) && user.email !== email) return { error: 'Email already in use' };
//   if (!isEmailValid(email)) return { error: 'Not an email' };
//   if (!isAuthNameValid(nameFirst)) return { error: 'Invalid first name' };
//   if (!isAuthNameValid(nameLast)) return { error: 'Invalid last name' };

//   user.email = email;
//   user.nameFirst = nameFirst;
//   user.nameLast = nameLast;

//   return {};
// }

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
// function adminUserPasswordUpdate(
//   userId: number,
//   oldPassword: string,
//   newPassword: string
// ): EmptyObj | ErrorObj {
//   const user = getUser(userId);
//   // check if userId valid
//   if (!user) {
//     return { error: 'userId is not valid' };
//   }

//   // check if the old password is correct
//   if (user.password !== oldPassword) {
//     return { error: 'the old Password is not the correct old password.' };
//   }

//   // check if the old password and new password are the same
//   if (oldPassword === newPassword) {
//     return { error: 'the old and new passwords match!' };
//   }

//   // check if the new password has been used in the past
//   if (user.passwordsUsed.includes(newPassword)) {
//     return { error: 'This password has been used before!' };
//   }

//   // check if the new password is at least 8 characters, has at least one letter and number.
//   if (!isPasswordValid(newPassword)) {
//     return {
//       error: 'This password is invalid.',
//     };
//   }

//   // if all crteria are met, successfully update the new password
//   user.passwordsUsed.push(newPassword);
//   user.password = newPassword;

//   return {};
// }

export {
  adminAuthRegister,
  // adminUserDetails,
  // adminUserDetailsUpdate,
  adminAuthLogin,
  // adminUserPasswordUpdate,
};
