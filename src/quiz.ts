// import { getData } from './dataStore';
// import { EmptyObj, ErrorObj, QuizObj, QuizListObj, QuizIdObj } from './interface';

// import { getCurrentTime, getUser, isQuizNameValid, isQuizIdValid } from './helper';

/**
 * Given a particular quiz, permanently remove the quiz
 *
 * @param {integer} userId - Unique identifier for user
 * @param {integer} quizId - Unique identifier for quiz
 *
 * @returns {object}
 *   {string} error - If userId/quizId is invalid or quiz is not owned by user
 * @returns {object} - empty object otherwise
 */

// function adminQuizRemove(userId: number, quizId: number): EmptyObj | ErrorObj {
//   const data = getData();
//   const user = getUser(userId);
//   if (!user) return { error: 'User does not exist' };

//   if (!isQuizIdValid(quizId)) return { error: 'Quiz does not exist' };

//   const index = user.ownedQuizzes.indexOf(quizId);

//   if (index === -1) return { error: 'Quiz not owned' };

//   // Remove from user's owned quizzes
//   user.ownedQuizzes.splice(index, 1);

//   // Remove from list of quizzes
//   data.quizzes = data.quizzes.filter((quiz) => quiz.quizId !== quizId);

//   return {};
// }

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
// function adminQuizInfo(userId: number, quizId: number): ErrorObj | QuizObj {
//   const data = getData();
//   const user = getUser(userId);
//   if (!user) return { error: 'User does not exist' };
//   if (!isQuizIdValid(quizId)) return { error: 'Quiz does not exist' };

//   // Checks if user doesn't own this quiz
//   if (!user.ownedQuizzes.includes(quizId)) return { error: 'Quiz not owned' };

//   return data.quizzes.find((quiz) => quiz.quizId === quizId);
// }

/**
 * Update the name of the relevant quiz.
 *
 * @param {integer} userId - Unique identifier for user
 * @param {integer} quizId - Unique identifier for quiz
 * @param {string} name - New name for quiz
 *
 * @returns {object}
 *   {string} error - If userId/quizId/name is invalid or quiz is not owned by user
 *    or name is already used
 * @returns {object} - empty object otherwise
 */
// function adminQuizNameUpdate(userId: number, quizId: number, name: string): EmptyObj | ErrorObj {
//   const data = getData();
//   const user = getUser(userId);
//   if (!user) return { error: 'User does not exist' };
//   if (!isQuizIdValid(quizId)) return { error: 'Quiz does not exist' };
//   if (!isQuizNameValid(name)) return { error: 'Quiz name is not valid' };

//   // Checks if user doesn't own this quiz
//   if (!user.ownedQuizzes.includes(quizId)) return { error: 'Quiz not owned' };

//   // checks for quiz name already being used by this user for another quiz
//   const nameUsed = data.quizzes.some(
//     (quiz) =>
//       quiz.quizId !== quizId && quiz.name === name && user.ownedQuizzes.includes(quiz.quizId)
//   );
//   if (nameUsed) return { error: 'Name already used' };

//   const quiz = data.quizzes.find((quiz) => quiz.quizId === quizId);
//   const timeLastEdited = getCurrentTime();
//   quiz.timeLastEdited = timeLastEdited;
//   quiz.name = name;

//   return {};
// }

/**
 * Update the description of the relevant quiz.
 *
 * @param {integer} userId - Unique identifier for user
 * @param {integer} quizId - Unique identifier for quiz
 * @param {string} description - New description for quiz
 *
 * @returns {object}
 */

// function adminQuizDescriptionUpdate(
//   userId: number,
//   quizId: number,
//   description: string
// ): EmptyObj | ErrorObj {
//   const data = getData();
//   const user = getUser(userId);
//   if (!user) {
//     return { error: 'User does not exist' };
//   }

//   if (!isQuizIdValid(quizId)) {
//     return { error: 'Quiz does not exist' };
//   }

//   const index = user.ownedQuizzes.indexOf(quizId);

//   if (index === -1) {
//     return { error: 'Quiz not owned' };
//   }

//   if (description.length > 100) {
//     return { error: 'Description too long' };
//   }

//   const timeLastEdited = getCurrentTime();
//   const quiz = data.quizzes.find((quiz) => quiz.quizId === quizId);

//   quiz.description = description;
//   quiz.timeLastEdited = timeLastEdited;

//   return {};
// }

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

// function adminQuizList(userId: number): ErrorObj | QuizListObj {
//   const data = getData();
//   const user = getUser(userId);

//   if (!user) return { error: 'User Id not valid!' };

//   const res = [];
//   for (const quizId of user.ownedQuizzes) {
//     const quiz = data.quizzes.find((quiz) => quiz.quizId === quizId);
//     res.push({
//       quizId: quizId,
//       name: quiz.name,
//     });
//   }

//   return { quizzes: res };
// }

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

// function adminQuizCreate(userId: number, name: string, description: string):
// ErrorObj | QuizIdObj {
//   const data = getData();
//   const user = getUser(userId);
//   if (!user) {
//     return { error: 'User does not exist' };
//   }
//   if (!isQuizNameValid(name)) {
//     return { error: 'Quiz name is not valid' };
//   }

//   if (description.length > 100) {
//     return { error: 'Description too long' };
//   }

//   // Iterates through user's ownedQuizzes to check if there is overlap in quiz names
//   for (const i of user.ownedQuizzes) {
//     const quiz = data.quizzes.find((q) => q.quizId === i);
//     if (quiz.name === name) {
//       return { error: 'Quiz name already exists' };
//     }
//   }

//   const quizId = data.quizzes.length ?
// Math.max(...data.quizzes.map((quiz) => quiz.quizId)) + 1 : 1;
//   const timeCreated = getCurrentTime();

//   const quiz = {
//     name: name,
//     quizId: quizId,
//     description: description,
//     timeCreated: timeCreated,
//     timeLastEdited: timeCreated,
//   };

//   // Pushes quizId to user's ownedQuizzes array
//   user.ownedQuizzes.push(quizId);

//   // Pushes quiz to quizzes array
//   data.quizzes.push(quiz);

//   return { quizId: quizId };
// }

// export {
//   adminQuizCreate,
//   adminQuizRemove,
//   adminQuizList,
//   adminQuizInfo,
//   adminQuizNameUpdate,
//   adminQuizDescriptionUpdate,
// };
