import { getData } from './dataStore.js';

<<<<<<< HEAD
import { isUserIdValid, isEmailValid, isEmailExists, isAuthNameValid, isPasswordValid, isPasswordCorrect} from './helper.js';
=======
import { isUserIdValid, isEmailValid, isEmailExists, isAuthNameValid, isPasswordCorrect, isPasswordValid } from './helper.js';


>>>>>>> 50cbe13d87b3df9b19d7e3f44c29708f35babaf6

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

	if (!isEmailValid(email)) return {error : "Email not valid!"};
	if (isEmailExists(email)) return {error : "Email already used by another user!"};
	if (!isAuthNameValid(nameFirst) || !isAuthNameValid(nameLast)) return {error : "Name not valid!"};
	if (!isPasswordValid(password)) return {error : "Password not valid!"};

	const data = getData();
	const userId = data.users.length + 1;

	let user = {
		userId: userId,
		email: email,
		password: password,
		nameFirst: nameFirst,
		nameLast: nameLast,
		numSuccessfulLogins: 0,
		numFailedPasswordsSinceLastLogin: 0,
		ownedQuizzes: [],
		passwordsUsed: [password]
	};

	data.users.push(user);
	return {userId : userId};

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

function adminAuthLogin (email, password) {
  const data = getData();
  //check if email exists
  if (!isEmailExists(email)) {
    return {error : 'Email address is non-existent'};
  }
  const user = data.users.find((user) => user.email === email);
  //check if password correct for the email provided
  if (!isPasswordCorrect(email, password)) {
    user.numFailedPasswordsSinceLastLogin++;
    return {error : 'Incorrect password entered'};
  }

  //for valid entries
  
  user.numSuccessfulLogins++;
  user.numFailedPasswordsSinceLastLogin = 0;
  return { userId: user.userId};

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
  if (!isUserIdValid(userId)) {
    return { error: 'User does not exist' };
  }
  const data = getData();
  const user = data.users.find(user => user.userId === userId);
  return { user: 
    {
      userId: userId,
      name: `${user.nameFirst} ${user.nameLast}`,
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
  if (!isUserIdValid(userId)) {
    return {error: 'User does not exist'};
  } 
  if (isEmailExists(email)) {
    return {error: 'Email already in use'};
  }
  if (!isEmailValid(email)) {
    return {error: 'Not an email'};
  }
  if(!isAuthNameValid(nameFirst)) {
    return {error: 'Invalid first name'};
  }
  if(!isAuthNameValid(nameLast)) {
    return {error: 'Invalid last name'};
  }
  const data = getData();
  let i = data.users.findIndex(user => user.userId === userId);
  data.users[i].email = email;
  data.users[i].nameFirst = nameFirst;
  data.users[i].nameLast = nameLast;
  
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

export {
  adminAuthRegister,
  adminUserDetails,
  adminUserDetailsUpdate,
  adminAuthLogin
}
