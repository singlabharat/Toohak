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
  ques.thumbnailUrl = questionBody.thumbnailUrl;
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

export { adminQuizQuestionCreateOld, adminQuizQuestionUpdateOld };
