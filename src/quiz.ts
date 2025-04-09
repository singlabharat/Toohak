import { getData } from './dataStore';
import {
  EmptyObj,
  ErrorObj,
  QuizObj,
  QuizListObj,
  QuizIdObj,
  QuestionObj,
  QuestionIdObj,
  QuestionStringObj,
} from './interface';

import {
  getCurrentTime,
  getUser,
  isQuizNameValid,
  getQuizFromQuizId,
  isQuestionValid,
  randomColor,
  getQuestionFromQuestionId,
  isNewPositionValid,
  getUserFromEmail,
  generateQuestion,
} from './helper';

/**
 * Given a particular quiz, permanently remove the quiz
 *
 * @param {string} session - Login identifier for user
 * @param {integer} quizId - Unique identifier for quiz
 *
 * @returns {object}
 *   {string} error - If userId/quizId is invalid or quiz is not owned by user
 * @returns {object} - empty object otherwise
 */

const adminQuizRemove = (session: string, quizId: number): EmptyObj | ErrorObj => {
  const data = getData();
  const user = getUser(session);
  if (!user) return { error: 'Session invalid' };

  if (!getQuizFromQuizId(quizId)) return { error: 'Quiz does not exist' };

  const index = user.ownedQuizzes.indexOf(quizId);

  if (index === -1) return { error: 'Quiz not owned' };

  // Remove from user's owned quizzes
  user.ownedQuizzes.splice(index, 1);

  // Remove from list of quizzes
  data.quizzes = data.quizzes.filter((quiz) => quiz.quizId !== quizId);

  return {};
};

/**
 * Get all of the relevant information about the current quiz
 *
 * @param {string} session - Login identifier for user
 * @param {integer} quizId - Unique identifier for quiz
 *
 * @returns {object} - Object that holds current quiz's information
 */
const adminQuizInfo = (session: string, quizId: number): ErrorObj | QuizObj => {
  const user = getUser(session);
  if (!user) return { error: 'Session invalid' };
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) return { error: 'Quiz does not exist' };

  // Checks if user doesn't own this quiz
  if (!user.ownedQuizzes.includes(quizId)) return { error: 'Quiz not owned' };

  return quiz;
};

/**
 * Update the name of the relevant quiz.
 *
 * @param {string} session - Login identifier for user
 * @param {integer} quizId - Unique identifier for quiz
 * @param {string} name - New name for quiz
 *
 * @returns {object}
 *   {string} error - If userId/quizId/name is invalid or quiz is not owned by user
 *    or name is already used
 * @returns {object} - empty object otherwise
 */
const adminQuizNameUpdate = (
  session: string,
  quizId: number,
  name: string
): EmptyObj | ErrorObj => {
  const data = getData();
  const user = getUser(session);
  const quiz = getQuizFromQuizId(quizId);
  if (!user) return { error: 'Session invalid' };
  if (!quiz) return { error: 'Quiz does not exist' };
  if (!isQuizNameValid(name)) return { error: 'Name invalid' };

  // Checks if user doesn't own this quiz
  if (!user.ownedQuizzes.includes(quizId)) return { error: 'Quiz not owned' };

  // checks for quiz name already being used by this user for another quiz
  const nameUsed = data.quizzes.some(
    (quiz) =>
      quiz.quizId !== quizId && quiz.name === name && user.ownedQuizzes.includes(quiz.quizId)
  );
  if (nameUsed) return { error: 'Name already used' };

  const timeLastEdited = getCurrentTime();
  quiz.timeLastEdited = timeLastEdited;
  quiz.name = name;

  return {};
};

/**
 * Update the description of the relevant quiz.
 *
 * @param {string} session - Login identifier for user
 * @param {integer} quizId - Unique identifier for quiz
 * @param {string} description - New description for quiz
 *
 * @returns {object}
 */

const adminQuizDescriptionUpdate = (
  session: string,
  quizId: number,
  description: string
): ErrorObj | EmptyObj => {
  const user = getUser(session);
  if (!user) {
    return { error: 'Session invalid' };
  }
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    return { error: 'Quiz does not exist' };
  }
  const index = user.ownedQuizzes.indexOf(quizId);
  if (index === -1) {
    return { error: 'Quiz not owned' };
  }
  if (description.length > 100) {
    return { error: 'Description too long' };
  }
  const timeLastEdited = getCurrentTime();
  quiz.description = description;
  quiz.timeLastEdited = timeLastEdited;

  return {};
};

/** Provide a list of all quizzes that are owned by the currently logged in user.
 *
 * @param {string} session
 * @returns {object} - Object that stores info of all quizzes that are owned
 * by the currently logged in user.
 *
 * {integer} quizId - Unique identifier for quiz
 * {string} name - Quiz name
 *
 */
const adminQuizList = (session: string): ErrorObj | QuizListObj => {
  const user = getUser(session);

  if (!user) return { error: 'User does not exist!' };

  const data = getData();
  const quizzes = [];

  for (const quizId of user.ownedQuizzes) {
    const quiz = data.quizzes.find((q) => q.quizId === quizId);

    quizzes.push({
      quizId: quiz.quizId,
      name: quiz.name,
    });
  }

  return { quizzes };
};

/** Given basic details about a new quiz, create one for the logged in user.
 *
 * @param {string} session
 * @param {string} name
 * @param {string} description
 *
 * @returns {integer} quizId
 *
 * {integer} quizId - Unique identifier for quiz
 */

const adminQuizCreate = (
  session: string,
  name: string,
  description: string
): ErrorObj | QuizIdObj => {
  const user = getUser(session);
  if (!user) {
    return { error: 'Session invalid' };
  }
  const data = getData();
  if (!isQuizNameValid(name)) {
    return { error: 'Quiz name is invalid' };
  }

  if (description.length > 100) {
    return { error: 'Description is too long' };
  }

  // Iterates through user's ownedQuizzes to check if there is overlap in quiz names
  for (const i of user.ownedQuizzes) {
    const quiz = data.quizzes.find((q) => q.quizId === i);
    if (quiz.name === name) {
      return { error: 'Quiz name already exists' };
    }
  }

  const quizId = data.quizzes.length ? Math.max(...data.quizzes.map((quiz) => quiz.quizId)) + 1 : 1;
  const timeCreated = getCurrentTime();

  const quiz: QuizObj = {
    name: name,
    quizId: quizId,
    description: description,
    timeCreated: timeCreated,
    timeLastEdited: timeCreated,
    numQuestions: 0,
    questions: [],
    timeLimit: 0,
  };

  // Pushes quizId to user's ownedQuizzes array
  user.ownedQuizzes.push(quizId);

  // Pushes quiz to quizzes array
  data.quizzes.push(quiz);

  return { quizId: quizId };
};

/** Given details about a question, creates and pushes a question into a specified quiz
 *
 * @param {string} session - Identifies the logged-in user
 * @param {integer} quizId - Identifies the quiz the user wants to make a question for
 * @param {object} questionBody - Holds information about the question
 *  {string} question - Question being asked
 *  {integer} timeLimit - How long players have to answer the question before the next
 *  question is present
 *  {integer} points - How many points the player(s) will get for getting the question correct
 *  {array} answerOptions - Array of OptionObj
 *
 * @returns {object} ErrorObj - If any errors are encounters| QuestionIdObj -
 * Unique identifier for the quest made
 */
const adminQuizQuestionCreate = (
  session: string,
  quizId: number,
  questionBody: QuestionObj
): ErrorObj | QuestionIdObj => {
  const user = getUser(session);
  if (!user) {
    return { error: 'Session invalid' };
  }
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    return { error: 'Quiz does not exist' };
  }
  if (!user.ownedQuizzes.includes(quizId)) {
    return { error: 'Quiz not owned' };
  }
  if (
    !isQuestionValid(
      quizId,
      questionBody.question,
      questionBody.timeLimit,
      questionBody.points,
      questionBody.answerOptions
    )
  ) {
    return { error: 'One or more question elements invalid' };
  }

  // Assign colours and answerId to each answer option
  const randomColors = randomColor(questionBody.answerOptions.length);
  const answerOptions = questionBody.answerOptions;
  for (let i = 0; i < questionBody.answerOptions.length; i++) {
    answerOptions[i].answerId = i;
    answerOptions[i].colour = randomColors[i];
  }
  // Creating question to be pushed
  const questionId = quiz.questions.length
    ? Math.max(...quiz.questions.map((question) => question.questionId)) + 1
    : 1;
  const question: QuestionObj = {
    questionId: questionId,
    question: questionBody.question,
    timeLimit: questionBody.timeLimit,
    points: questionBody.points,
    answerOptions: answerOptions,
  };

  // Updating the quiz based on the new question
  quiz.questions.push(question);
  quiz.timeLastEdited = getCurrentTime();
  quiz.numQuestions++;
  quiz.timeLimit += questionBody.timeLimit;

  return { questionId: questionId };
};

/** This function updates the question based on the given questionId.
 * @param {number} quizId
 * @param {number} questionId
 * @param {string} session
 * @param {QuestionObj} questionBody
 * @returns {EmptyObj | ErrorObj}
 */
const adminQuizQuestionUpdate = (
  quizId: number,
  questionId: number,
  session: string,
  questionBody: QuestionObj
): ErrorObj | EmptyObj => {
  const user = getUser(session);
  if (!user) return { error: 'Session invalid!' };

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) return { error: 'Quiz does not exist!' };
  if (!user.ownedQuizzes.includes(quizId)) return { error: 'Quiz not owned!' };

  const ques = quiz.questions.find((ques) => ques.questionId === questionId);
  if (!ques) return { error: 'Question does not exists!' };

  const answerOptions = questionBody.answerOptions;
  quiz.timeLimit -= ques.timeLimit;
  if (
    !isQuestionValid(
      quizId,
      questionBody.question,
      questionBody.timeLimit,
      questionBody.points,
      answerOptions
    )
  ) {
    quiz.timeLimit += ques.timeLimit;
    return { error: 'Question Invalid!' };
  }

  ques.question = questionBody.question;
  ques.timeLimit = questionBody.timeLimit;
  ques.points = questionBody.points;

  const randomColors = randomColor(answerOptions.length);
  for (let i = 0; i < answerOptions.length; i++) {
    answerOptions[i].answerId = i;
    answerOptions[i].colour = randomColors[i];
  }
  ques.answerOptions = answerOptions;
  quiz.timeLastEdited = getCurrentTime();
  quiz.timeLimit += questionBody.timeLimit;
  return {};
};

/** Moves chosen question within quiz to a new, specified position
 *
 * @param {string} session - Identifies the logged-in user
 * @param {integer} quizId - Identifies the quiz the user wants to move a question within
 * @param {integer} questionId - Identifies the question the user wants to move
 * @param {integer} newPosition - New position user wants to move specified question into
 *
 * @returns {object} EmptyObj - If question successfully moved  | ErrorObj - if error encountered
 */
const adminQuizQuestionMove = (
  session: string,
  quizId: number,
  questionId: number,
  newPosition: number
): EmptyObj | ErrorObj => {
  const user = getUser(session);
  if (!user) {
    return { error: 'Session invalid' };
  }
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    return { error: 'Quiz does not exist' };
  }
  if (!user.ownedQuizzes.includes(quizId)) {
    return { error: 'Quiz not owned' };
  }
  const question = getQuestionFromQuestionId(quizId, questionId);
  if (!question) {
    return { error: 'Question does not exist' };
  }
  if (!isNewPositionValid(quizId, questionId, newPosition)) {
    return { error: 'New position invalid' };
  }

  const oldIndex = quiz.questions.indexOf(question);
  quiz.questions.splice(oldIndex, 1);
  quiz.questions.splice(newPosition, 0, question);
  quiz.timeLastEdited = getCurrentTime();

  return {};
};

/**
 * Delete a particular question from a quiz
 *
 * @param {string} session - Identifies the logged-in user
 * @param {number} quizId - Identifies the quiz the user wants to delete a question from
 * @param {number} questionId - Identifies the question to be deleted
 *
 * @returns {EmptyObj | ErrorObj}
 */

const adminQuizQuestionDelete = (
  session: string,
  quizId: number,
  questionId: number
): EmptyObj | ErrorObj => {
  // Validate session
  const currentUser = getUser(session);
  if (!currentUser) {
    return { error: 'Session is empty or invalid' };
  }

  // Validate quiz
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    return { error: 'Quiz does not exist' };
  }

  // Check if the current user owns the quiz
  if (!currentUser.ownedQuizzes.includes(quizId)) {
    return { error: 'You are not an owner of this quiz!' };
  }

  // Validate question
  const question = getQuestionFromQuestionId(quizId, questionId);
  if (!question) {
    return { error: 'Question Id does not refer to a valid question within this quiz' };
  }

  // Remove the question
  quiz.questions = quiz.questions.filter((q) => q.questionId !== questionId);

  // Update quiz metadata
  quiz.numQuestions--;
  quiz.timeLimit = quiz.questions.reduce((total, q) => total + q.timeLimit, 0);
  quiz.timeLastEdited = getCurrentTime();

  return {};
};

/**
 * Transfer ownership of a quiz to a different user based on their email
 *
 * @param {string} session - session Id of the user
 * @param {number} quizId - Id of the quiz to be transferred
 * @param {string} userEmail - new owner's email
 *
 * @returns {EmptyObj | ErrorObj}
 */
const adminQuizTransfer = (
  session: string,
  quizId: number,
  userEmail: string
): EmptyObj | ErrorObj => {
  const data = getData();

  // checking if session is valid
  const currentUser = getUser(session);
  if (!currentUser) {
    return { error: 'Session is empty or invalid' };
  }

  // check if userEmail is valid
  const newOwner = getUserFromEmail(userEmail);
  if (!newOwner) {
    return { error: 'userEmail invalid' };
  }

  // Check if userEmail is the same as the current user
  if (currentUser.email === userEmail) {
    return { error: 'You cannot transfer a quiz to yourself' };
  }

  // check for valid quiz based on quizId
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    return { error: 'This quiz does not exist!' };
  }

  // Check if the quiz is owned by the current user
  if (!currentUser.ownedQuizzes.includes(quizId)) {
    return { error: 'You are not an owner of this quiz!' };
  }

  // Check if the target user already has a quiz with the same name
  const duplicateQuiz = data.quizzes.find(
    (q) => newOwner.ownedQuizzes.includes(q.quizId) && q.name === quiz.name
  );

  if (duplicateQuiz) {
    return { error: 'The target user already has a quiz with the same name' };
  }

  // transfer ownership
  quiz.timeLastEdited = getCurrentTime();
  currentUser.ownedQuizzes = currentUser.ownedQuizzes.filter((id) => id !== quizId);
  newOwner.ownedQuizzes.push(quizId);
  return {};
};

/**
 * Given a quiz, generate a question based on its title and description using LLM API
 *
 * @param {string} session - Login identifier for user
 * @param {integer} quizId - Unique identifier for quiz
 *
 * @returns {object}
 *   {string} error - If userId/quizId is invalid or quiz is not owned by user
 * @returns {object}
 *   {string} question - generated question otherwise
 */
const adminQuizQuestionSuggestion = (
  session: string,
  quizId: number
): QuestionStringObj | ErrorObj => {
  const user = getUser(session);
  if (!user) return { error: 'Session invalid' };

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) return { error: 'Quiz does not exist' };

  if (!user.ownedQuizzes.includes(quizId)) return { error: 'Quiz not owned' };

  const question = generateQuestion(quiz.name, quiz.description);

  return { question };
};

export {
  adminQuizCreate,
  adminQuizRemove,
  adminQuizList,
  adminQuizInfo,
  adminQuizNameUpdate,
  adminQuizDescriptionUpdate,
  adminQuizQuestionCreate,
  adminQuizQuestionUpdate,
  adminQuizQuestionMove,
  adminQuizQuestionDelete,
  adminQuizTransfer,
  adminQuizQuestionSuggestion,
};
