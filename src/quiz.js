/**
  * Given a particular quiz, permanently remove the quiz
  * 
  * @param {integer} userId - Unique identifier for user
  * @param {integer} quizId - Unique identifier for quiz
  * 
  * @returns {Object}
*/

function adminQuizRemove(userId, quizId) {
  return {}
}

/**
  * Get all of the relevant information about the current quiz
  * 
  * @param {integer} userId - Unique identifier for user
  * @param {integer} quizId - Unique identifier for quiz
  * 
  * @returns {Object} - Object that holds current quiz's information
  *   {integer} quizId - Unique identifier for user (same as Id passed to function)
  *   {string} name - Quiz name
  *   {integer} timeCreated - Time when quiz was created
  *   {integer} timeLastEdited - Time when quiz was last edited
  *   {string} description - Description of quiz
*/
function adminQuizInfo(userId, quizId) {
  return {
    quizId: 1,
    name: 'My Quiz',
    timeCreated: 1683125870,
    timeLastEdited: 1683125871,
    description: 'This is my quiz',
  }
}

/**
  * Update the name of the relevant quiz.
  * 
  * @param {integer} userId - Unique identifier for user
  * @param {integer} quizId - Unique identifier for quiz
  * @param {string} name - New name for quiz
  * 
  * @returns {Object}
*/
function adminQuizNameUpdate(userId, quizId, name) {
  return {}
}

/**
  * Update the description of the relevant quiz.
  * 
  * @param {integer} userId - Unique identifier for user
  * @param {integer} quizId - Unique identifier for quiz
  * @param {string} description - New description for quiz
  * 
  * @returns {Object}
*/

function adminQuizDescriptionUpdate(userId, quizId, description) {
  return {}
}

/** Provide a list of all quizzes that are owned by the currently logged in user.
 * 
 * @param {integer} userId 
 * @returns {Object} - Object that stores info of all quizzes that are owned 
 * by the currently logged in user.
 * 
 * {integer} quizId - Unique identifier for user (same as Id passed to function)
 * {string} name - Quiz name
 * 
 */

function adminQuizList(userId){
  return { quizzes: [
      {
        quizId: 1,
        name: 'My Quiz',
      }
    ]
  }
}

/** Given basic details about a new quiz, create one for the logged in user.
 * 
 * @param {integer} userId 
 * @param {string} name
 * @param {string} description
 * 
 * @returns {Object} - Object that stores info of all quizzes that are owned 
 * by the currently logged in user.
 * 
 * {integer} quizId - Unique identifier for user (same as Id passed to function)
 * 
 * 
 */
function adminQuizCreate(userId, name, description){

  return {
    quizId : 2
  }
}