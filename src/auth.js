import { getData } from './dataStore.js';

import { isUserIdValid } from './helper.js';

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

function adminAuthRegister(email, password, nameFirst, nameLast) {
	return {
		userId: 1,
	};
}

/**
 * Given a registered user's email and password, return their userId value.
 *
 * @param {string} email
 * @param {string} password
 *
 * @returns {object} this is the userId value to uniquely identify a student
 *
 */

function adminAuthLogin(email, password) {
	return {
		userId: 1,
	};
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
 *   {integer} numFailedPasswordsSinceLastLogin - Number of failed passwords before successfully logging in
 */
function adminUserDetails(userId) {
	let store = getData();
  let user = {};
  if (!isUserIdValid(userId)) {
    return { error: 'User does not exist' };
  } else {
    user = store.users.find(user => user.userId === userId);
  }
  return { user: 
    {
      userId: user.userId,
      name: user.name,
      email: user.email,
      numSuccessfulLogins: user.numSuccessfulLogins,
      numFailedPasswordsSinceLastLogin: user.numFailedPasswordsSinceLastLogin
    } 
  };
}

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

function adminUserDetailsUpdate(userId, email, nameFirst, nameLast) {
	return {};
}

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
function adminUserPasswordUpdate(userId, oldPassword, newPassword) {
	return {};
}

export { adminAuthRegister, adminUserDetails, adminUserDetailsUpdate };
