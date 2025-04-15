import { getData } from './dataStore';
import { EmptyObj, QuizObj, QuizListObj, QuizIdObj, GameIdObj, GameObj } from './interface';
import { Game, Actions } from './enum';

import {
  getCurrentTime,
  getUser,
  isQuizNameValid,
  getQuizFromQuizId,
  getUserFromEmail,
  checkThumbnail,
  generateGameId,
  ifUserOwnsQuiz,
} from './helper';
// import { string } from 'yaml/dist/schema/common/string';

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

const adminQuizRemove = (session: string, quizId: number): EmptyObj => {
  const data = getData();
  const user = getUser(session);
  if (!user) throw new Error('Session invalid');

  if (!getQuizFromQuizId(quizId)) throw new Error('Quiz does not exist');

  const index = user.ownedQuizzes.indexOf(quizId);

  if (index === -1) throw new Error('Quiz not owned');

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
const adminQuizInfo = (session: string, quizId: number): QuizObj => {
  const user = getUser(session);
  if (!user) throw new Error('Session invalid');
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) throw new Error('Quiz does not exist');

  // Checks if user doesn't own this quiz
  if (!ifUserOwnsQuiz(user, quizId)) throw new Error('Quiz not owned');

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
const adminQuizNameUpdate = (session: string, quizId: number, name: string): EmptyObj => {
  const data = getData();
  const user = getUser(session);
  const quiz = getQuizFromQuizId(quizId);

  if (!user) throw new Error('Session invalid');
  if (!quiz) throw new Error('Quiz does not exist');
  if (!isQuizNameValid(name)) throw new Error('Name invalid');

  // Checks if user doesn't own this quiz
  if (!ifUserOwnsQuiz(user, quizId)) throw new Error('Quiz not owned');

  // checks for quiz name already being used by this user for another quiz
  const nameUsed = data.quizzes.some(
    (quiz) =>
      quiz.quizId !== quizId && quiz.name === name && ifUserOwnsQuiz(user, quizId)
  );
  if (nameUsed) throw new Error('Name already used');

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
): EmptyObj => {
  const user = getUser(session);
  if (!user) {
    throw new Error('Session invalid');
  }
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist');
  }
  const index = user.ownedQuizzes.indexOf(quizId);
  if (index === -1) {
    throw new Error('Quiz not owned');
  }
  if (description.length > 100) {
    throw new Error('Description too long');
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
const adminQuizList = (session: string): QuizListObj => {
  const user = getUser(session);

  if (!user) throw new Error('Session invalid!');

  const quizzes = [];

  for (const quizId of user.ownedQuizzes) {
    const quiz = getQuizFromQuizId(quizId);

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

const adminQuizCreate = (session: string, name: string, description: string): QuizIdObj => {
  const user = getUser(session);
  if (!user) {
    throw new Error('Session invalid');
  }
  const data = getData();
  if (!isQuizNameValid(name)) {
    throw new Error('Quiz name is invalid');
  }

  if (description.length > 100) {
    throw new Error('Description is too long');
  }

  // Iterates through user's ownedQuizzes to check if there is overlap in quiz names
  for (const i of user.ownedQuizzes) {
    const quiz = data.quizzes.find((q) => q.quizId === i);
    if (quiz.name === name) {
      throw new Error('Quiz name already exists');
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
    thumbnailUrl: '',
  };

  // Pushes quizId to user's ownedQuizzes array
  user.ownedQuizzes.push(quizId);

  // Pushes quiz to quizzes array
  data.quizzes.push(quiz);

  return { quizId: quizId };
};

/**
 * Transfer ownership of a quiz to a different user based on their email
 *
 * @param {string} session - session Id of the user
 * @param {number} quizId - Id of the quiz to be transferred
 * @param {string} userEmail - new owner's email
 *
 * @returns {EmptyObj}
 */
const adminQuizTransfer = (session: string, quizId: number, userEmail: string): EmptyObj => {
  const data = getData();

  // checking if session is valid
  const currentUser = getUser(session);
  if (!currentUser) {
    throw new Error('Session is empty or invalid');
  }

  // check if userEmail is valid
  const newOwner = getUserFromEmail(userEmail);
  if (!newOwner) {
    throw new Error('userEmail invalid');
  }

  // Check if userEmail is the same as the current user
  if (currentUser.email === userEmail) {
    throw new Error('You cannot transfer a quiz to yourself');
  }

  // check for valid quiz based on quizId
  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('This quiz does not exist!');
  }

  // Check if the quiz is owned by the current user
  if (!ifUserOwnsQuiz(currentUser, quizId)) {
    throw new Error('You are not an owner of this quiz!');
  }

  // Check if the target user already has a quiz with the same name
  const duplicateQuiz = data.quizzes.find(
    (q) => ifUserOwnsQuiz(newOwner, q.quizId) && q.name === quiz.name
  );

  if (duplicateQuiz) {
    throw new Error('The target user already has a quiz with the same name');
  }

  // transfer ownership
  quiz.timeLastEdited = getCurrentTime();
  currentUser.ownedQuizzes = currentUser.ownedQuizzes.filter((id) => id !== quizId);
  newOwner.ownedQuizzes.push(quizId);
  return {};
};

/**
 * Change the thumbnail of the quiz
 *
 * @param {string} session
 * @param {number} quizId
 * @param {string} thumbnail
 *
 * @returns {EmptyObj}
 */
const adminQuizThumbnailUpdate = (session: string, quizId: number, thumbnail: string): EmptyObj => {
  const user = getUser(session);
  if (!user) throw new Error('Session invalid!');

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) throw new Error('Quiz does not exist!');
  if (!ifUserOwnsQuiz(user, quizId)) throw new Error('Quiz is not owned by user!');
  if (!checkThumbnail(thumbnail)) throw new Error('Invalid thumbnail!');
  quiz.thumbnailUrl = thumbnail;
  quiz.timeLastEdited = getCurrentTime();
  return {};
};

/**
 * Starts a new game for a quiz.
 *
 * @param {string} session - the session ID of the user
 * @param {number} quizId - the ID of the quiz
 * @param {number} autoStartNum - the number of players required to auto-start the game
 *
 * @returns {object} - an object containing the gameId
 */

const adminQuizGameStart = (session: string, quizId: number, autoStartNum: number): GameIdObj => {
  const data = getData();
  const user = getUser(session);

  if (!user) {
    throw new Error('Session invalid!');
  }

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist!');
  }

  if (!ifUserOwnsQuiz(user, quizId)) {
    throw new Error('You are not an owner of this Quiz!');
  }

  if (autoStartNum > 50) {
    throw new Error('autoStartNum cannot be greater than 50!');
  }

  if (quiz.questions.length === 0) {
    throw new Error('This quiz does not have any questions in it!');
  }

  const activeGames = data.games.filter(
    (game) => game.metadata.quizId === quizId && game.state !== Game.END
  );

  if (activeGames.length >= 10) {
    throw new Error('Cannot have more than 10 active games for this quiz!');
  }

  // copying a quiz for the game
  const quizCopy = JSON.parse(JSON.stringify(quiz));
  const newGameId = generateGameId();
  const newGame: GameObj = {
    gameId: newGameId,
    state: Game.LOBBY,
    players: [],
    atQuestion: 0,
    metadata: quizCopy,
  };
  // should return gameId if successful
  data.games.push(newGame);
  return { gameId: newGameId };
};

/**
 * Updates the state of a quiz game based on the provided action.
 *
 * @param {string} session - session ID of the user
 * @param {number} quizId - ID of the quiz
 * @param {number} gameId - ID of the game
 * @param {string} action - action to perform
 *
 */
const adminQuizGameStateUpdate = (
  session: string,
  quizId: number,
  gameId: number,
  action: Actions
): EmptyObj => {
  const data = getData();
  const user = getUser(session);

  if (!user) {
    throw new Error('Session invalid!');
  }

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist!');
  }

  if (!ifUserOwnsQuiz(user, quizId)) {
    throw new Error('You are not an owner of this Quiz!');
  }

  const game = data.games.find((g) => g.gameId === gameId && g.metadata.quizId === quizId);
  if (!game) {
    throw new Error('Game ID does not refer to a valid game within this quiz!');
  }

  if (!Object.values(Actions).includes(action as Actions)) {
    throw new Error('invalid action entered!');
  }
  const actionEnum = action as Actions;

  switch (actionEnum) {
    case Actions.NEXT_QUESTION: {
      if (game.state !== Game.LOBBY && game.state !== Game.ANSWER_SHOW &&
        game.state !== Game.QUESTION_CLOSE) {
        throw new Error('Cannot move to the next question from the current state!');
      }
      if (game.atQuestion >= game.metadata.questions.length) {
        throw new Error('No more questions are available!');
      }
      game.state = Game.QUESTION_COUNTDOWN;
      game.atQuestion += 1;

      const countdownTimer = setTimeout(() => {
        if (game.state === Game.QUESTION_COUNTDOWN) {
          game.state = Game.QUESTION_OPEN;
          const questionOpenTimer = setTimeout(() => {
            if (game.state === Game.QUESTION_OPEN) {
              game.state = Game.QUESTION_CLOSE;
            }
          }, game.metadata.questions[game.atQuestion - 1].timeLimit * 1000);
          game.questionOpenTimer = questionOpenTimer;
        }
      }, 3000);
      game.countdownTimer = countdownTimer;
      break;
    }

    case Actions.SKIP_COUNTDOWN: {
      if (game.state !== Game.QUESTION_COUNTDOWN) {
        throw new Error('Cannot skip countdown from the current state!');
      }
      if (game.countdownTimer) {
        clearTimeout(game.countdownTimer);
        game.countdownTimer = null;
      }
      game.state = Game.QUESTION_OPEN;

      const questionOpenTimer = setTimeout(() => {
        if (game.state === Game.QUESTION_OPEN) {
          game.state = Game.QUESTION_CLOSE;
        }
      }, game.metadata.questions[game.atQuestion - 1].timeLimit * 1000);
      game.questionOpenTimer = questionOpenTimer;
      break;
    }
    
    case Actions.GO_TO_ANSWER: {
      if (game.state !== Game.QUESTION_OPEN && game.state !== Game.QUESTION_CLOSE) {
        throw new Error('Cannot go to answer from the current state!');
      }
      game.state = Game.ANSWER_SHOW;
      break;
    }  

    case Actions.GO_TO_FINAL_RESULTS: {
      if (game.state !== Game.ANSWER_SHOW && game.state !== Game.QUESTION_CLOSE) {
        throw new Error('cannot go to final results from the current state!');
      }
      if (game.atQuestion < game.metadata.questions.length) {
        throw new Error('Cannot go to final results before the last question!');
      }
      game.state = Game.FINAL_RESULTS;
      break;
    }

    case Actions.END: {
      if (game.countdownTimer) {
        clearTimeout(game.countdownTimer);
        game.countdownTimer = null;
      }
      if (game.questionOpenTimer) {
        clearTimeout(game.questionOpenTimer);
        game.questionOpenTimer = null;
      }
      game.state = Game.END;
      break;
    }

    default: {
      throw new Error('invalid state transition!');
    }
  }
  return {};
};

export {
  adminQuizCreate,
  adminQuizRemove,
  adminQuizList,
  adminQuizInfo,
  adminQuizNameUpdate,
  adminQuizDescriptionUpdate,
  adminQuizTransfer,
  adminQuizThumbnailUpdate,
  adminQuizGameStart,
  adminQuizGameStateUpdate,
};
