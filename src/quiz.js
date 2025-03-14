import { getData } from './dataStore.js';

import { isUserIdValid } from './helper.js';

/**
 * Given a particular quiz, permanently remove the quiz
 *
 * @param {integer} userId - Unique identifier for user
 * @param {integer} quizId - Unique identifier for quiz
 *
 * @returns {object}
 *   {string} error - If userId is invalid or quiz is not owned by user
 * @returns {object} - empty object otherwise
 */

function adminQuizRemove(userId, quizId) {
	const data = getData();

	if (!isUserIdValid(userId)) return { error: 'User does not exist' };

	const user = data.users.find((user) => user.userId === userId);

	const index = user.ownedQuizzes.indexOf(quizId);

	if (index === -1) return { error: 'Quiz does not exist' };

	// Remove from user's owned quizzes
	user.ownedQuizzes.splice(index, 1);

	// Remove from list of quizzes
	data.quizzes = data.quizzes.filter((quiz) => quiz.quizId !== quizId);

	return {};
}

/**
 * Get all of the relevant information about the current quiz
 *
 * @param {integer} userId - Unique identifier for user
 * @param {integer} quizId - Unique identifier for quiz
 *
 * @returns {object} - Object that holds current quiz's information
 *   {integer} quizId - Unique identifier for user (same as Id passed to function)
 *   {string} name - Quiz name
 *   {integer} timeCreated - Time when quiz was created
 *   {integer} timeLastEdited - Time when quiz was last edited
 *   {string} description - Description of quiz
 */
function adminQuizInfo(userId, quizId) {
	const data = getData();

	if (!isUserIdValid(userId)) return { error: 'User does not exist' };

	const user = data.users.find((user) => user.userId === userId);

	if (!user.ownedQuizzes.includes(quizId)) return { error: 'Quiz does not exist' };

	return data.quizzes.find((quiz) => quiz.quizId === quizId);
}

/**
 * Update the name of the relevant quiz.
 *
 * @param {integer} userId - Unique identifier for user
 * @param {integer} quizId - Unique identifier for quiz
 * @param {string} name - New name for quiz
 *
 * @returns {object}
 */
function adminQuizNameUpdate(userId, quizId, name) {
	return {};
}

/**
 * Update the description of the relevant quiz.
 *
 * @param {integer} userId - Unique identifier for user
 * @param {integer} quizId - Unique identifier for quiz
 * @param {string} description - New description for quiz
 *
 * @returns {object}
 */

function adminQuizDescriptionUpdate(userId, quizId, description) {
	return {};
}

/** Provide a list of all quizzes that are owned by the currently logged in user.
 *
 * @param {integer} userId
 * @returns {object} - Object that stores info of all quizzes that are owned
 * by the currently logged in user.
 *
 * {integer} quizId - Unique identifier for quiz
 * {string} name - Quiz name
 *
 */

function adminQuizList(userId) {

	const data = getData();
	if (!isUserIdValid(userId)) return {error : "User Id not valid!"};
	const user = data.users.find((user) => user.userId === userId);
	const res = [];
	for (quizId of user.ownedQuizzes) {
		const quiz = data.quizzes.find((quiz) => quiz)
		res.push({
			quizId : quiz.quizId,
			name : quiz.name
		})
	};

	return {
		quizzes : res
	};
}

/** Given basic details about a new quiz, create one for the logged in user.
 *
 * @param {integer} userId
 * @param {string} name
 * @param {string} description
 *
 * @returns {object}
 *
 * {integer} quizId - Unique identifier for quiz
 */
function adminQuizCreate(userId, name, description) {
	return {
		quizId: 2,
	};
}

export { adminQuizCreate, adminQuizRemove, adminQuizList, adminQuizInfo };
