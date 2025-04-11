import { EmptyObj, ErrorObj, QuestionObj, QuestionIdObj, QuestionStringObj } from './interface';

import {
  getCurrentTime,
  getUser,
  getQuizFromQuizId,
  isQuestionValid,
  randomColor,
  getQuestionFromQuestionId,
  isNewPositionValid,
  generateQuestion,
} from './helper';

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
  adminQuizQuestionCreate,
  adminQuizQuestionUpdate,
  adminQuizQuestionMove,
  adminQuizQuestionDelete,
  adminQuizQuestionSuggestion,
};
