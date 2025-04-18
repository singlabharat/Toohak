import {
  getUser,
  getQuizFromQuizId,
  userOwnsQuiz,
  isQuestionValid,
  randomColor,
  getCurrentTime,
  getQuestionFromQuestionId,
} from './helper';
import { QuestionObj, QuestionIdObj, EmptyObj } from './interface';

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
 *  {string} thumbnail - thumbnail for the question
 * @returns {object} Unique identifier for the question made
 */
const adminQuizQuestionCreateOld = (
  session: string,
  quizId: number,
  questionBody: QuestionObj
): QuestionIdObj => {
  const user = getUser(session);
  if (!user) {
    throw new Error('Session invalid');
  }
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist');
  }
  if (!userOwnsQuiz(user, quizId)) {
    throw new Error('Quiz not owned');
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
    throw new Error('One or more question elements invalid');
  }
  const randomColors = randomColor(questionBody.answerOptions.length);
  const answerOptions = questionBody.answerOptions;
  for (let i = 0; i < questionBody.answerOptions.length; i++) {
    answerOptions[i].answerId = i;
    answerOptions[i].colour = randomColors[i];
  }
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
const adminQuizQuestionUpdateOld = (
  quizId: number,
  questionId: number,
  session: string,
  questionBody: QuestionObj
): EmptyObj => {
  const user = getUser(session);
  if (!user) throw new Error('Session invalid!');

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) throw new Error('Quiz does not exist!');
  if (!userOwnsQuiz(user, quizId)) throw new Error('Quiz not owned!');

  const ques = getQuestionFromQuestionId(quizId, questionId);
  if (!ques) throw new Error('Question does not exists!');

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
    throw new Error('Question Invalid!');
  }
  ques.question = questionBody.question;
  ques.timeLimit = questionBody.timeLimit;
  ques.points = questionBody.points;
  const randomColors = randomColor(answerOptions.length);
  for (const i in answerOptions) {
    answerOptions[i].answerId = Number(i);
    answerOptions[i].colour = randomColors[i];
  }
  ques.answerOptions = answerOptions;
  quiz.timeLastEdited = getCurrentTime();
  quiz.timeLimit += questionBody.timeLimit;
  return {};
};

/**
 * Delete a particular question from a quiz
 *
 * @param {string} session - Identifies the logged-in user
 * @param {number} quizId - Identifies the quiz the user wants to delete a question from
 * @param {number} questionId - Identifies the question to be deleted
 *
 * @returns {EmptyObj}
 */

const adminQuizQuestionDeleteOld = (
  session: string,
  quizId: number,
  questionId: number
): EmptyObj => {
  // Validate session
  const currentUser = getUser(session);
  if (!currentUser) {
    throw new Error('Session is empty or invalid');
  }

  // Validate quiz
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist');
  }

  // Check if the current user owns the quiz
  if (!userOwnsQuiz(currentUser, quizId)) {
    throw new Error('You are not an owner of this quiz!');
  }

  // Validate question
  const question = getQuestionFromQuestionId(quizId, questionId);
  if (!question) {
    throw new Error('Question Id does not refer to a valid question within this quiz');
  }

  // Remove the question
  quiz.questions = quiz.questions.filter((q) => q.questionId !== questionId);

  // Update quiz metadata
  quiz.numQuestions--;
  quiz.timeLimit = quiz.questions.reduce((total, q) => total + q.timeLimit, 0);
  quiz.timeLastEdited = getCurrentTime();

  return {};
};
export { adminQuizQuestionCreateOld, adminQuizQuestionUpdateOld, adminQuizQuestionDeleteOld };
