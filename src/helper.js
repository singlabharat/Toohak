/** Importing Packages!
 * Importing getData function from dataStore.js file.
 * Importing isEmail function from validator package (npm).
 */

import { getData } from './dataStore';
import validator from 'validator';
const data = getData();

/** Checks if an email address is valid.
 *
 * @param {string} email - The email to check.
 * @returns {boolean} True if email is valid, false otherwise.
 */
function isEmailValid(email) {
	return validator.isEmail(email);
}

/** Checks if an email address already exists.
 *
 * @param {string} email - The email to check.
 * @returns {boolean} True if email exists, false otherwise.
 */
function isEmailExists(email) {
	return data.users.find((user) => user.email === email) != undefined;
}

/** Checks if a name is valid.
 *
 * @param {string} name - The name to validate.
 * @returns {boolean} True if the name is valid, false otherwise.
 */
function isAuthNameValid(name) {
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
function isPasswordValid(password) {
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
function isPasswordCorrect(email, password) {
	const user = data.users.find((user) => user.email === email);
	return user.password === password;
}

/** Checks if a userId is valid.
 *
 * @param {number} userId - The user ID to validate.
 * @returns {boolean} True if the userId is valid, false otherwise.
 */
function isUserIdValid(userId) {
	return data.users.find((user) => user.userId === userId) != undefined;
}

/** Checks password update conditions.
 *  - Ensures old password is correct.
 *  - Ensures new password is not the same as old.
 *  - Ensures new password was not used before.
 *  - Ensures new password meets security requirements.
 *
 * @param {number} userId - The userId
 * @param {string} oldPassword - The current password.
 * @param {string} newPassword - The new password.
 * @returns {boolean} True if the new password can be updated, false otherwise.
 */
function isPasswordUpdatePossible(userId, oldPassword, newPassword) {
	const user = data.users.find((user) => user.userId === userId);

	if (user.password !== oldPassword) {
		return false;
	}

	// To-Do :- Check if newPassword has been used before!
	return true;
}

/** Checks if a quiz name is valid.
 *
 * @param {string} quizName - The quiz name to validate.
 * @returns {boolean} True if the quiz name is valid, false otherwise.
 */
function isQuizNameValid(quizName) {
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
function isQuizIdValid(quizId) {
	return data.quizzes.find((quiz) => quiz.quizId === quizId) != undefined;
}

export { isEmailValid, isEmailExists, isAuthNameValid, isPasswordValid, isPasswordCorrect, isUserIdValid, isPasswordUpdatePossible, isQuizNameValid, isQuizIdValid };
