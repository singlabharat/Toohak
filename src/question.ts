import { EmptyObj, QuestionObj, QuestionIdObj, QuestionStringObj } from './interface';

import {
  getCurrentTime,
  getUser,
  getQuizFromQuizId,
  isQuestionValid,
  randomColor,
  getQuestionFromQuestionId,
  isNewPositionValid,
  generateQuestion,
  checkThumbnail,
  userOwnsQuiz,
  areQuizGamesEnded,
  translateString,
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
 *  {string} thumbnail - thumbnail for the question
 * @returns {object} Unique identifier for the question made
 */
const adminQuizQuestionCreate = (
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
  if (!checkThumbnail(questionBody.thumbnailUrl)) throw new Error('Invalid thumbnail');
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
    thumbnailUrl: questionBody.thumbnailUrl,
    playersCorrect: [],
    playersWrong: [],
    answerTimes: [],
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
const adminQuizQuestionUpdate = (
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
  if (!checkThumbnail(questionBody.thumbnailUrl)) throw new Error('Thumbnail not valid!');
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

/** Moves chosen question within quiz to a new, specified position
 *
 * @param {string} session - Identifies the logged-in user
 * @param {integer} quizId - Identifies the quiz the user wants to move a question within
 * @param {integer} questionId - Identifies the question the user wants to move
 * @param {integer} newPosition - New position user wants to move specified question into
 *
 * @returns {object} EmptyObj - If question successfully moved
 */
const adminQuizQuestionMove = (
  session: string,
  quizId: number,
  questionId: number,
  newPosition: number
): EmptyObj => {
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
  const question = getQuestionFromQuestionId(quizId, questionId);
  if (!question) {
    throw new Error('Question does not exist');
  }
  if (!isNewPositionValid(quizId, questionId, newPosition)) {
    throw new Error('New position invalid');
  }

  const oldIndex = quiz.questions.indexOf(question);
  quiz.questions.splice(oldIndex, 1);
  if (newPosition < oldIndex) newPosition--;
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
 * @returns {EmptyObj}
 */

const adminQuizQuestionDelete = (session: string, quizId: number, questionId: number): EmptyObj => {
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
  if (!areQuizGamesEnded(quizId)) throw new Error('One of the games has not Ended!');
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
 * @returns {object}
 *   {string} question - generated question otherwise
 */
const adminQuizQuestionSuggestion = (session: string, quizId: number): QuestionStringObj => {
  const user = getUser(session);
  if (!user) throw new Error('Session invalid');

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) throw new Error('Quiz does not exist');

  if (!userOwnsQuiz(user, quizId)) throw new Error('Quiz not owned');

  const question = generateQuestion(quiz.name, quiz.description);

  return { question };
};

/**
 * Given a quiz, translates all the questions in that quiz.
 *
 * @param {string} session - Login identifier for user
 * @param {number} quizId - Unique identifier for quiz
 * @param {string} language - Target language to translate to (e.g. "french")
 * @returns {QuestionObj[]} - Array of translated question objects
 */
const adminQuizQuestionTranslate = (
  session: string,
  quizId: number,
  language: string
): QuestionObj[] => {
  const user = getUser(session);
  if (!user) throw new Error('Session invalid');

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) throw new Error('Quiz does not exist');

  if (!userOwnsQuiz(user, quizId)) throw new Error('Quiz not owned');
  if (quiz.questions.length === 0) throw new Error('No questions!');

  const languages: Record<string, string> = {
    french: 'fr',
    spanish: 'es',
    german: 'de',
    hindi: 'hi',
    arabic: 'ar',
    chinese: 'zh',
  };

  language = language.toLowerCase();
  const code = languages[language];
  if (!code) throw new Error('The questions cannot be translated!');

  const res: QuestionObj[] = [];

  for (const ques of quiz.questions) {
    const temp = structuredClone(ques);

    temp.question = translateString(code, ques.question);
    temp.answerOptions = ques.answerOptions.map((ans) => ({
      ...ans,
      answer: translateString(code, ans.answer),
    }));
    res.push(temp);
  }

  return res;
};

export {
  adminQuizQuestionCreate,
  adminQuizQuestionUpdate,
  adminQuizQuestionMove,
  adminQuizQuestionDelete,
  adminQuizQuestionSuggestion,
  adminQuizQuestionTranslate,
};
