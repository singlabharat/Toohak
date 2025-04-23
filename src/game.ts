import { getData } from './dataStore';
import {
  GameStatusObj,
  GameIdObj,
  GameObj,
  EmptyObj,
  PlayerIdObj,
  PlayerObj,
  PlayerStatusObj,
  PlayerQuestionInfoObj,
  QuestionResultObj,
  GameFinalResultObj,
} from './interface';
import { Game, Actions } from './enum';
import {
  getUser,
  getQuizFromQuizId,
  userOwnsQuiz,
  generateGameId,
  isAlphaNumSpace,
  isPlayerInGame,
  getGameFromGameId,
  generatePlayerName,
  getPlayer,
  getCurrentTime,
  rankUsers,
  createQuesResult,
} from './helper';
import { getGameTimer, clearGameTimer } from './gameTimers';

/**
 * Starts a new game for a quiz.
 *
 * @param {string} session - the session ID of the user
 * @param {number} quizId - the ID of the quiz
 * @param {number} autoStartNum - the number of players required to auto-start the game
 *
 * @returns {object} - an object containing the gameId
 */

const adminQuizGameStart = (
  session: string,
  quizId: number,
  autoStartNum: number
): GameIdObj => {
  const data = getData();
  const user = getUser(session);

  if (!user) {
    throw new Error('Session invalid!');
  }

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist!');
  }

  if (!userOwnsQuiz(user, quizId)) {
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

  const quizCopy = JSON.parse(JSON.stringify(quiz));
  const newGameId = generateGameId();
  const newGame: GameObj = {
    gameId: newGameId,
    state: Game.LOBBY,
    players: [],
    atQuestion: 0,
    metadata: quizCopy,
  };
  data.games.push(newGame);
  return { gameId: newGameId };
};

/** Given a valid session, quizId, and gameId, returns info about the state of a game,
 * given the quiz is owned
 *
 * @param {string} session - Identifies the logged-in user
 * @param {integer} quizId - Identifies the quiz the user wants to make a question for
 * @param {object} gameId - Identifies the current Game
 *
 * @returns {object} GameStatusObj - Info about the current game
 */
const adminQuizGameStatus = (
  session: string,
  quizId: number,
  gameId: number
): GameStatusObj => {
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

  const data = getData();
  const game = data.games.find(
    (game) => game.gameId === gameId && game.metadata.quizId === quizId
  );
  if (!game) {
    throw new Error('Game does not exist');
  }

  return {
    state: game.state,
    atQuestion: game.atQuestion,
    players: game.players,
    metadata: game.metadata,
  };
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

  if (!userOwnsQuiz(user, quizId)) {
    throw new Error('You are not an owner of this Quiz!');
  }

  const game = data.games.find((game) => game.gameId === gameId);
  if (!game) {
    throw new Error('Game ID does not refer to a valid game within this quiz!');
  }

  if (!Object.values(Actions).includes(action as Actions)) {
    throw new Error('Invalid action entered!');
  }
  const actionEnum = action as Actions;

  switch (actionEnum) {
    case Actions.NEXT_QUESTION: {
      if (
        game.state !== Game.LOBBY &&
        game.state !== Game.ANSWER_SHOW &&
        game.state !== Game.QUESTION_CLOSE
      ) {
        throw new Error(
          'Cannot move to the next question from the current state!'
        );
      }
      if (game.atQuestion >= game.metadata.questions.length) {
        throw new Error('No more questions are available!');
      }

      const timer = getGameTimer(gameId);
      // if (timer.countdownTimer) {
      //   clearTimeout(timer.countdownTimer);
      //   timer.countdownTimer = null;
      // }

      game.atQuestion += 1;
      game.state = Game.QUESTION_COUNTDOWN;

      timer.countdownTimer = setTimeout(() => {
        if (game.state === Game.QUESTION_COUNTDOWN) {
          game.state = Game.QUESTION_OPEN;

          const question = game.metadata.questions[game.atQuestion - 1];
          question.startTime = getCurrentTime();

          timer.questionOpenTimer = setTimeout(() => {
            if (game.state === Game.QUESTION_OPEN) {
              game.state = Game.QUESTION_CLOSE;
            }
          }, game.metadata.questions[game.atQuestion - 1].timeLimit * 1000);
        }
      }, 3000);
      break;
    }

    case Actions.SKIP_COUNTDOWN: {
      if (game.state !== Game.QUESTION_COUNTDOWN) {
        throw new Error('Cannot skip countdown from the current state!');
      }
      const timer = getGameTimer(gameId);
      if (timer.countdownTimer) {
        clearTimeout(timer.countdownTimer);
        timer.countdownTimer = null;
      }
      game.state = Game.QUESTION_OPEN;

      const question = game.metadata.questions[game.atQuestion - 1];
      question.startTime = getCurrentTime();

      timer.questionOpenTimer = setTimeout(() => {
        if (game.state === Game.QUESTION_OPEN) {
          game.state = Game.QUESTION_CLOSE;
        }
      }, question.timeLimit * 1000);

      break;
    }

    case Actions.GO_TO_ANSWER: {
      if (game.state === Game.ANSWER_SHOW) {
        throw new Error('Already in ANSWER_SHOW state!');
      }
      if (
        game.state !== Game.QUESTION_OPEN &&
        game.state !== Game.QUESTION_CLOSE
      ) {
        throw new Error('Cannot go to answer from the current state!');
      }
      game.state = Game.ANSWER_SHOW;
      break;
    }

    case Actions.GO_TO_FINAL_RESULTS: {
      if (game.state === Game.FINAL_RESULTS) {
        throw new Error('Already in FINAL_RESULTS state!');
      }
      if (
        game.state !== Game.ANSWER_SHOW &&
        game.state !== Game.QUESTION_CLOSE
      ) {
        throw new Error('Cannot go to final results from the current state!');
      }
      if (game.atQuestion < game.metadata.questions.length) {
        throw new Error('Cannot go to final results before the last question!');
      }
      game.state = Game.FINAL_RESULTS;
      break;
    }

    case Actions.END: {
      clearGameTimer(gameId);
      game.state = Game.END;
      break;
    }
  }
  return {};
};

/**
 * Retrieves active and inactive game IDs for a quiz.
 *
 * @param {string} session - session ID of the user.
 * @param {number} quizId - ID of the quiz.
 *
 * @returns {object} - object containing arrays of active and inactive game IDs.
 */
const adminQuizGameView = (
  session: string,
  quizId: number
): { activeGames: number[]; inactiveGames: number[] } => {
  const data = getData();
  const user = getUser(session);

  if (!user) {
    throw new Error('Session is empty or invalid');
  }

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist');
  }

  if (!userOwnsQuiz(user, quizId)) {
    throw new Error('You are not an owner of this Quiz');
  }

  const activeGames = data.games
    .filter(
      (game) => game.metadata.quizId === quizId && game.state !== Game.END
    )
    .map((game) => game.gameId);

  const inactiveGames = data.games
    .filter(
      (game) => game.metadata.quizId === quizId && game.state === Game.END
    )
    .map((game) => game.gameId);

  return { activeGames, inactiveGames };
};

/**
 * Adds a player to the current game in LOBBY state
 *
 * @param {number} gameId - Id of the game
 * @param {string} playerName - Name of player
 *
 * @returns {object} - Returns player Id
 */
const adminQuizGameJoin = (playerName: string, gameId: number): PlayerIdObj => {
  const game = getGameFromGameId(gameId);

  if (!game) {
    throw new Error('Game does not exist');
  }

  if (game.state !== Game.LOBBY) {
    throw new Error('Game not joinable');
  }

  if (!playerName) {
    playerName = generatePlayerName();
  }

  if (!isAlphaNumSpace(playerName)) {
    throw new Error('Player name not Alphanumeric');
  }

  if (isPlayerInGame(playerName, gameId)) {
    throw new Error('Player name not unique');
  }

  // Using similar logic to quizzes to assign player Id's assuming (like Kahoot) players
  // can leave and join prior to the game starting
  const data = getData();
  const playerId = game.players.length
    ? Math.max(...data.players.map((player) => player.playerId)) + 1
    : 1;
  const newPlayer: PlayerObj = {
    playerId: playerId,
    playerName: playerName,
    score: 0,
    gameId: gameId,
  };
  data.players.push(newPlayer);
  game.players.push(playerName);

  return { playerId: playerId };
};

/**
 * Get the status of a player that has already joined a game
 *
 * @param {number} playerId - Id of the player
 *
 * @returns {object} PlayerStatusObj - Info about player in game
 */

const adminPlayerStatus = (playerId: number): PlayerStatusObj => {
  const player = getPlayer(playerId);
  if (!player) {
    throw new Error('Player does not exist');
  }

  const game = getGameFromGameId(player.gameId);
  const status: PlayerStatusObj = {
    state: game.state,
    numQuestions: game.metadata.numQuestions,
    atQuestion: game.atQuestion,
  };
  return status;
};

/**
 * Allow the current player to submit answer(s) to the currently active question
 *
 * @param {number} playerId - Id of the player
 * @param {number[]} answerIds - answer options selected by player
 * @param {number} questionposition - index of the question in the game (starts at 1)
 *
 * @returns {object} empty object
 */
const adminPlayerSubmission = (
  playerId: number,
  questionposition: number,
  answerIds: number[]
): EmptyObj => {
  const player = getPlayer(playerId);
  if (!player) {
    throw new Error('Player does not exist');
  }

  const game = getGameFromGameId(player.gameId);
  if (questionposition < 1 || questionposition > game.metadata.numQuestions) {
    throw new Error('Invalid question position');
  }

  if (game.state !== Game.QUESTION_OPEN) {
    throw new Error('Game not in QUESTION_OPEN state');
  }

  if (game.atQuestion !== questionposition) {
    throw new Error('Game not at this question');
  }

  if (answerIds.length === 0) {
    throw new Error('No answers given');
  }

  const hasDuplicates = new Set(answerIds).size !== answerIds.length;
  if (hasDuplicates) {
    throw new Error('Duplicate answers are not allowed');
  }

  const question = game.metadata.questions[questionposition - 1];

  const allAnswerIds = question.answerOptions.map((answer) => answer.answerId);

  const correctAnswerIds = question.answerOptions
    .filter((answer) => answer.correct)
    .map((answer) => answer.answerId);

  if (answerIds.some((id) => !allAnswerIds.includes(id))) {
    throw new Error('Invalid answerIds');
  }

  // check if all answers are correct
  const isCorrect =
    correctAnswerIds.length === answerIds.length &&
    correctAnswerIds.every((id) => answerIds.includes(id));

  // Handle resubmission by the same player
  const wasCorrect = question.playersCorrect.includes(player.playerName);
  const wasWrong = question.playersWrong.includes(player.playerName);

  if (isCorrect) {
    question.playersWrong = question.playersWrong.filter(
      (name) => name !== player.playerName
    );
    if (!wasCorrect) {
      question.playersCorrect.push(player.playerName);
      const scalingFactor = 1 / question.playersCorrect.length;
      player.score += Math.round(question.points * scalingFactor);
    }
  } else {
    question.playersCorrect = question.playersCorrect.filter(
      (name) => name !== player.playerName
    );
    if (!wasWrong) {
      question.playersWrong.push(player.playerName);
    }
  }

  question.answerTimes.push(getCurrentTime() - question.startTime);

  return {};
};

/**
 * Get the status of a player that has already joined a game
 *
 * @param {number} playerId - Id of the player
 * @param {number} questionPosition - question that the player wants info of
 *
 * @returns {object} PlayerQuestionInfoObj - Info about question
 */
const adminPlayerQuestionInfo = (
  playerId: number,
  questionPosition: number
): PlayerQuestionInfoObj => {
  const player = getPlayer(playerId);

  if (!player) {
    throw new Error('Player does not exist');
  }

  const game = getGameFromGameId(player.gameId);

  if (
    game.state === Game.LOBBY ||
    game.state === Game.QUESTION_COUNTDOWN ||
    game.state === Game.FINAL_RESULTS ||
    game.state === Game.END
  ) {
    throw new Error('Invalid state');
  }

  if (
    questionPosition < 1 ||
    questionPosition > game.metadata.questions.length
  ) {
    throw new Error('Invalid question position');
  }

  if (game.atQuestion !== questionPosition) {
    throw new Error('Game currently not at specified question');
  }

  const question = game.metadata.questions[questionPosition - 1];
  const answers = question.answerOptions.map(
    ({ correct, ...answers }) => answers
  );
  const quesInfo: PlayerQuestionInfoObj = {
    questionId: question.questionId,
    question: question.question,
    timeLimit: question.timeLimit,
    points: question.points,
    thumbnailUrl: question.thumbnailUrl,
    answerOptions: answers,
  };
  return quesInfo;
};

/**
 * Get the results for a particular question of the game a player is playing in
 *
 * @param {number} playerId - Id of the player
 * @param {number} questionposition - index of the question in the game (starts at 1)
 *
 * @returns {object} empty object
 */
const adminPlayerQuestionResults = (
  playerId: number,
  questionposition: number
): QuestionResultObj => {
  const player = getPlayer(playerId);
  if (!player) {
    throw new Error('Player does not exist');
  }

  const game = getGameFromGameId(player.gameId);
  if (questionposition < 1 || questionposition > game.metadata.numQuestions) {
    throw new Error('Invalid question position');
  }

  if (game.state !== Game.ANSWER_SHOW) {
    throw new Error('Game not in ANSWER_SHOW state');
  }

  if (game.atQuestion !== questionposition) {
    throw new Error('Game not at this question');
  }

  const question = game.metadata.questions[questionposition - 1];
  const quesRes = createQuesResult(question);
  return quesRes;
};

/**
 * Get the results for a game
 *
 * @param {number} quizId - Id of the quiz
 * @param {number} gameId - Id of the game
 * @param {string} session - session ID of the user.
 *
 * @returns {object} GameFinalResultObj - Final results of the game
 */

const adminGameFinalResults = (
  quizId: number,
  gameId: number,
  session: string
): GameFinalResultObj => {
  const user = getUser(session);

  if (!user) {
    throw new Error('Session is empty or invalid');
  }

  const quiz = getQuizFromQuizId(quizId);
  if (!quiz) {
    throw new Error('Quiz does not exist');
  }

  if (!userOwnsQuiz(user, quizId)) {
    throw new Error('You are not an owner of this Quiz');
  }

  const game = getGameFromGameId(gameId);
  if (!game) {
    throw new Error('Game does not exist');
  }

  if (game.state !== Game.FINAL_RESULTS) {
    throw new Error('Game not in FINAL_RESULTS state');
  }

  const usersRankedByScore = rankUsers(gameId);
  const questionResults: QuestionResultObj[] = [];

  for (const question of game.metadata.questions) {
    const quesRes = createQuesResult(question);
    questionResults.push(quesRes);
  }

  return {
    usersRankedByScore,
    questionResults,
  };
};

/**
 * Get the results for a game as a player
 *
 * @param {number} playerId - Id of the player
 *
 * @returns {object} GameFinalResultObj - Final results of the game
 */

const adminPlayerFinalResults = (playerId: number): GameFinalResultObj => {
  const player = getPlayer(playerId);
  if (!player) {
    throw new Error('Player does not exist');
  }

  const game = getGameFromGameId(player.gameId);
  if (game.state !== Game.FINAL_RESULTS) {
    throw new Error('Game not in FINAL_RESULTS state');
  }

  const usersRankedByScore = rankUsers(game.gameId);
  const questionResults: QuestionResultObj[] = [];

  for (const question of game.metadata.questions) {
    const quesRes = createQuesResult(question);
    questionResults.push(quesRes);
  }

  return {
    usersRankedByScore,
    questionResults,
  };
};

export {
  adminQuizGameStart,
  adminQuizGameStatus,
  adminQuizGameStateUpdate,
  adminQuizGameView,
  adminQuizGameJoin,
  adminPlayerQuestionInfo,
  adminPlayerStatus,
  adminPlayerSubmission,
  adminPlayerQuestionResults,
  adminGameFinalResults,
  adminPlayerFinalResults,
};
