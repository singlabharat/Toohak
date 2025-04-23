import { OptionObj } from '../interface';
import { get, post, put, del } from './wrapper';

beforeEach(() => {
  del('/v1/clear', {});
});

// --------------------------------------
// Testing for playerGameJoin
// --------------------------------------

describe('playerGameJoin', () => {
  let session: string;
  let quizId: number;
  let gameId: number;
  beforeEach(() => {
    const userRes = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'email@sample.com',
        password: 'samplePassword123',
        nameFirst: 'Franz',
        nameLast: 'Goseco',
      }
    );
    session = userRes.body.session;
    const quizCreateRes = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Quiz',
        description: 'Description',
      }
    );
    quizId = quizCreateRes.body.quizId;
    post(
      `/v2/admin/quiz/${quizId}/question`,
      { session },
      {
        questionBody: {
          question: 'Who is the Monarch of England?',
          timeLimit: 4,
          points: 5,
          answerOptions: [
            {
              answer: 'Prince Charles',
              correct: true,
            },
            {
              answer: 'Queen Elizabeth',
              correct: false,
            },
            {
              answer: 'Prince William',
              correct: false,
            },
          ],
          thumbnailUrl: 'http://google.com/some/image/path.jpg',
        },
      }
    );
    put(
      `/v1/admin/quiz/${quizId}/thumbnail`,
      { session },
      {
        thumbnailUrl: 'http://google.com/some/image/path.jpg',
      }
    );
    const gameRes = post(`/v1/admin/quiz/${quizId}/game/start`, { session }, { autoStartNum: 3 });
    gameId = gameRes.body.gameId;
  });

  describe('Success Case', () => {
    test('One player successfully joins', () => {
      const playerRes = post(
        '/v1/player/join',
        {},
        {
          gameId,
          playerName: 'Franz',
        }
      );

      expect(playerRes.statusCode).toStrictEqual(200);
      expect(playerRes.body).toStrictEqual({
        playerId: expect.any(Number),
      });
      // When viewing the game, expect to see players
      const statusRes = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, {
        session,
      });
      expect(statusRes.body.players).toStrictEqual(['Franz']);
    });

    test('Game autostarts when autoStartNum players join', () => {
      const player1Res = post(
        '/v1/player/join',
        {},
        {
          gameId,
          playerName: 'Franz',
        }
      );
      expect(player1Res.statusCode).toStrictEqual(200);
      expect(player1Res.body).toStrictEqual({
        playerId: expect.any(Number),
      });

      const player2Res = post(
        '/v1/player/join',
        {},
        {
          gameId,
          playerName: 'Stephen',
        }
      );
      expect(player2Res.statusCode).toStrictEqual(200);
      expect(player2Res.body).toStrictEqual({
        playerId: expect.any(Number),
      });

      const player3Res = post(
        '/v1/player/join',
        {},
        {
          gameId,
          playerName: 'Lebron',
        }
      );
      expect(player3Res.statusCode).toStrictEqual(200);
      expect(player3Res.body).toStrictEqual({
        playerId: expect.any(Number),
      });

      // When viewing the game, expect to see players
      const statusRes = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, {
        session,
      });
      expect(statusRes.body.players).toStrictEqual(['Franz', 'Stephen', 'Lebron']);
      expect(statusRes.body.state).toStrictEqual('QUESTION_COUNTDOWN');
    });

    test('Empty playerName gets successfully generated', () => {
      const playerRes = post(
        '/v1/player/join',
        {},
        {
          gameId,
          playerName: '',
        }
      );

      expect(playerRes.statusCode).toStrictEqual(200);
      expect(playerRes.body).toStrictEqual({
        playerId: expect.any(Number),
      });
      // When viewing the game, expect to see players
      const statusRes = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, {
        session,
      });
      expect(statusRes.body.players).toStrictEqual([expect.any(String)]);
    });
  });

  describe('Failure Cases', () => {
    test('Invalid gameId', () => {
      const playerRes = post(
        '/v1/player/join',
        {},
        {
          gameId: gameId + 1,
          playerName: 'Franz',
        }
      );

      expect(playerRes.statusCode).toStrictEqual(400);
      expect(playerRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });

    test('Game NOT in LOBBY state', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      const playerRes = post(
        '/v1/player/join',
        {},
        {
          gameId: gameId,
          playerName: 'Franz',
        }
      );

      expect(playerRes.statusCode).toStrictEqual(400);
      expect(playerRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });

    test('Name contains invalid characters', () => {
      const playerRes = post(
        '/v1/player/join',
        {},
        {
          gameId: gameId,
          playerName: 'Fr$nz@#',
        }
      );

      expect(playerRes.statusCode).toStrictEqual(400);
      expect(playerRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });

    test('Name not unique - Name the same as someone else already in the game', () => {
      post(
        '/v1/player/join',
        {},
        {
          gameId: gameId,
          playerName: 'Franz',
        }
      );
      const player2Res = post(
        '/v1/player/join',
        {},
        {
          gameId: gameId,
          playerName: 'Franz',
        }
      );
      expect(player2Res.statusCode).toStrictEqual(400);
      expect(player2Res.body).toStrictEqual({
        error: expect.any(String),
      });
    });
    test('Already maximum number of players', () => {
      post(
        '/v1/player/join',
        {},
        {
          gameId,
          playerName: 'Franz',
        }
      );
      post(
        '/v1/player/join',
        {},
        {
          gameId,
          playerName: 'Stephen',
        }
      );
      post(
        '/v1/player/join',
        {},
        {
          gameId,
          playerName: 'Lebron',
        }
      );
      const playerRes = post(
        '/v1/player/join',
        {},
        {
          gameId,
          playerName: 'Michael',
        }
      );
      expect(playerRes.statusCode).toStrictEqual(400);
      expect(playerRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });
  });
});

/*
----------------------------
Testing for playerStatus
----------------------------
**/

describe('playerStatus', () => {
  let playerId: number;
  let session: string;
  let quizId: number;
  let gameId: number;
  beforeEach(() => {
    const userResponse = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'vidumini@gmail.com',
        password: 'Password@1234',
        nameFirst: 'Vidumini',
        nameLast: 'Malalagama',
      }
    );
    session = userResponse.body.session;
    const quizResponse = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Quiz',
        description: 'Description for quiz',
      }
    );
    quizId = quizResponse.body.quizId;

    post(
      `/v2/admin/quiz/${quizId}/question`,
      { session },
      {
        questionBody: {
          question: 'What is 2 + 2?',
          timeLimit: 10,
          points: 5,
          answerOptions: [
            { answer: '4', correct: true },
            { answer: '3', correct: false },
          ],
          thumbnailUrl: 'http://example.com/image.jpg',
        },
      }
    );

    post(
      `/v2/admin/quiz/${quizId}/question`,
      { session },
      {
        questionBody: {
          question: 'What is 3 + 3?',
          timeLimit: 10,
          points: 5,
          answerOptions: [
            { answer: '6', correct: true },
            { answer: '9', correct: false },
          ],
          thumbnailUrl: 'http://example.com/image2.jpg',
        },
      }
    );

    const gameResponse = post(
      `/v1/admin/quiz/${quizId}/game/start`,
      { session },
      { autoStartNum: 5 }
    );
    gameId = gameResponse.body.gameId;

    const player = post(
      '/v1/player/join',
      {},
      {
        gameId,
        playerName: 'Player 1',
      }
    );

    playerId = player.body.playerId;
  });
  describe('Success Cases', () => {
    test('Get status of player in lobby', () => {
      const statusRes = get(`/v1/player/${playerId}`, {});
      expect(statusRes.statusCode).toStrictEqual(200);
      expect(statusRes.body).toStrictEqual({
        state: 'LOBBY',
        numQuestions: expect.any(Number),
        atQuestion: expect.any(Number),
      });
    });

    test('Get status of player in countdown', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      const statusRes = get(`/v1/player/${playerId}`, {});
      expect(statusRes.statusCode).toStrictEqual(200);
      expect(statusRes.body).toStrictEqual({
        state: 'QUESTION_COUNTDOWN',
        numQuestions: expect.any(Number),
        atQuestion: expect.any(Number),
      });
    });
  });
  describe('Failure Cases', () => {
    test('Player does not exist', () => {
      const statusRes = get(`/v1/player/${playerId + 1}`, {});
      expect(statusRes.statusCode).toStrictEqual(400);
      expect(statusRes.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

/*
----------------------------------
Testing for playerQuestionInfo
----------------------------------
**/

describe('playerQuestionInfo', () => {
  let session: string;
  let quizId: number;
  let gameId: number;
  let playerId: number;
  beforeEach(() => {
    del('/v1/clear', {});
    const userResponse = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'yumnazaheed@gmail.com',
        password: 'Password@1234',
        nameFirst: 'Yumna',
        nameLast: 'Zaheed',
      }
    );
    session = userResponse.body.session;
    const quizResponse = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Test Quiz',
        description: 'This is a description for a test quiz',
      }
    );
    quizId = quizResponse.body.quizId;

    post(
      `/v2/admin/quiz/${quizId}/question`,
      { session },
      {
        questionBody: {
          question: 'What is 2 + 2?',
          timeLimit: 10,
          points: 5,
          answerOptions: [
            { answer: '4', correct: true },
            { answer: '3', correct: false },
          ],
          thumbnailUrl: 'http://example.com/image.jpg',
        },
      }
    );
    post(
      `/v2/admin/quiz/${quizId}/question`,
      { session },
      {
        questionBody: {
          question: 'What is the square root of 4?',
          timeLimit: 10,
          points: 5,
          answerOptions: [
            { answer: '4', correct: false },
            { answer: '2', correct: true },
          ],
          thumbnailUrl: 'http://example.com/image.jpg',
        },
      }
    );

    const gameResponse = post(
      `/v1/admin/quiz/${quizId}/game/start`,
      { session },
      { autoStartNum: 5 }
    );
    gameId = gameResponse.body.gameId;
    const playerRes = post(
      '/v1/player/join',
      {},
      {
        gameId,
        playerName: 'Franz',
      }
    );
    playerId = playerRes.body.playerId;
  });
  describe('Success Cases', () => {
    test('Shows info of first question', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
      const infoRes = get(`/v1/player/${playerId}/question/1`, {});
      expect(infoRes.statusCode).toStrictEqual(200);
      expect(infoRes.body).toStrictEqual({
        questionId: expect.any(Number),
        question: 'What is 2 + 2?',
        timeLimit: 10,
        points: 5,
        answerOptions: [
          {
            answer: '4',
            answerId: expect.any(Number),
            colour: expect.any(String),
          },
          {
            answer: '3',
            answerId: expect.any(Number),
            colour: expect.any(String),
          },
        ],
        thumbnailUrl: 'http://example.com/image.jpg',
      });
    });

    test('Shows info of second question', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'GO_TO_ANSWER' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
      const infoRes = get(`/v1/player/${playerId}/question/2`, {});
      expect(infoRes.statusCode).toStrictEqual(200);
      expect(infoRes.body).toStrictEqual({
        questionId: expect.any(Number),
        question: 'What is the square root of 4?',
        timeLimit: 10,
        points: 5,
        answerOptions: [
          {
            answer: '4',
            answerId: expect.any(Number),
            colour: expect.any(String),
          },
          {
            answer: '2',
            answerId: expect.any(Number),
            colour: expect.any(String),
          },
        ],
        thumbnailUrl: 'http://example.com/image.jpg',
      });
    });
  });

  describe('Failure Cases', () => {
    test('Invalid playerId', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
      const infoRes = get(`/v1/player/${playerId + 1}/question/1`, {});
      expect(infoRes.statusCode).toStrictEqual(400);
      expect(infoRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });

    test('Invalid question position', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
      const infoRes = get(`/v1/player/${playerId}/question/10`, {});
      expect(infoRes.statusCode).toStrictEqual(400);
      expect(infoRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });

    test('Game not on specific question', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
      const infoRes = get(`/v1/player/${playerId}/question/2`, {});
      expect(infoRes.statusCode).toStrictEqual(400);
      expect(infoRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });

    test('Game in invalid state - LOBBY', () => {
      const infoRes = get(`/v1/player/${playerId}/question/1`, {});
      expect(infoRes.statusCode).toStrictEqual(400);
      expect(infoRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });

    test('Game in invalid state - QUESTION_COUNTDOWN', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      const infoRes = get(`/v1/player/${playerId}/question/1`, {});
      expect(infoRes.statusCode).toStrictEqual(400);
      expect(infoRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });

    test('Game in invalid state - FINAL_RESULTS', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'GO_TO_ANSWER' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'GO_TO_ANSWER' });
      put(
        `/v1/admin/quiz/${quizId}/game/${gameId}`,
        { session },
        { action: 'GO_TO_FINAL_RESULTS' }
      );
      const infoRes = get(`/v1/player/${playerId}/question/2`, {});
      expect(infoRes.statusCode).toStrictEqual(400);
      expect(infoRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });

    test('Game in invalid state - END', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'END' });
      const infoRes = get(`/v1/player/${playerId}/question/1`, {});
      expect(infoRes.statusCode).toStrictEqual(400);
      expect(infoRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });
  });
});

/*
---------------------------------
Testing for playerAnswerSubmission
---------------------------------
**/

describe('playerAnswerSubmission', () => {
  let playerId: number;
  let session: string;
  let quizId: number;
  let questionId: number;
  let gameId: number;
  let answerIds: number[];
  let correctAnswerIds: number[];
  beforeEach(() => {
    const userResponse = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'singlabharat42@gmail.com',
        password: 'Password@1234',
        nameFirst: 'Bharat',
        nameLast: 'Singla',
      }
    );

    session = userResponse.body.session;
    const quizResponse = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Quiz',
        description: 'Description for quiz',
      }
    );
    quizId = quizResponse.body.quizId;

    const questionRes = post(
      `/v2/admin/quiz/${quizId}/question`,
      { session },
      {
        questionBody: {
          question: 'What is 2 + 2?',
          timeLimit: 10,
          points: 5,
          answerOptions: [
            { answer: '4', correct: true },
            { answer: '3', correct: false },
          ],
          thumbnailUrl: 'http://example.com/image.jpg',
        },
      }
    );
    post(
      `/v2/admin/quiz/${quizId}/question`,
      { session },
      {
        questionBody: {
          question: 'What is 2 + 2?',
          timeLimit: 10,
          points: 5,
          answerOptions: [
            { answer: '4', correct: true },
            { answer: '3', correct: false },
          ],
          thumbnailUrl: 'http://example.com/image.jpg',
        },
      }
    );
    questionId = questionRes.body.questionId;

    const quizDetails = get(`/v2/admin/quiz/${quizId}`, { session });

    answerIds = quizDetails.body.questions[0].answerOptions.map(
      (answer: OptionObj) => answer.answerId
    );

    correctAnswerIds = quizDetails.body.questions[0].answerOptions
      .filter((answer: OptionObj) => answer.correct)
      .map((answer: OptionObj) => answer.answerId);

    const gameResponse = post(
      `/v1/admin/quiz/${quizId}/game/start`,
      { session },
      { autoStartNum: 5 }
    );
    gameId = gameResponse.body.gameId;

    const player = post(
      '/v1/player/join',
      {},
      {
        gameId,
        playerName: 'Player123',
      }
    );

    playerId = player.body.playerId;

    // bring the game to QUESTION_OPEN state
    put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
    put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
  });

  describe('Success cases', () => {
    test('Player answers incorrectly', () => {
      const submitRes = put(`/v1/player/${playerId}/question/1/answer`, {}, { answerIds });
      expect(submitRes.statusCode).toBe(200);
      expect(submitRes.body).toStrictEqual({});

      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'GO_TO_ANSWER' });

      const resultsRes = get(`/v1/player/${playerId}/question/1/results`, {});
      expect(resultsRes.statusCode).toBe(200);
      expect(resultsRes.body).toStrictEqual({
        questionId,
        playersCorrect: [],
        averageAnswerTime: expect.any(Number),
        percentCorrect: 0,
      });
    });
    test('Player answers correctly', () => {
      const submitRes = put(
        `/v1/player/${playerId}/question/1/answer`,
        {},
        { answerIds: correctAnswerIds }
      );
      expect(submitRes.body).toStrictEqual({});
      expect(submitRes.statusCode).toBe(200);

      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'GO_TO_ANSWER' });

      const resultsRes = get(`/v1/player/${playerId}/question/1/results`, {});
      expect(resultsRes.statusCode).toBe(200);
      expect(resultsRes.body).toStrictEqual({
        questionId,
        playersCorrect: ['Player123'],
        averageAnswerTime: expect.any(Number),
        percentCorrect: 100,
      });
    });
    test('Player resubmits correct answer after wrong one', () => {
      const wrongAnswerId = answerIds.find((id) => !correctAnswerIds.includes(id));
      const wrongRes = put(
        `/v1/player/${playerId}/question/1/answer`,
        {},
        { answerIds: [wrongAnswerId] }
      );
      expect(wrongRes.statusCode).toBe(200);
      const correctRes = put(
        `/v1/player/${playerId}/question/1/answer`,
        {},
        { answerIds: correctAnswerIds }
      );
      expect(correctRes.statusCode).toBe(200);
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'GO_TO_ANSWER' });
      const results = get(`/v1/player/${playerId}/question/1/results`, {});
      expect(results.body.playersCorrect).toContain('Player123');
      expect(results.body.percentCorrect).toBe(100);
    });
  });
  describe('Failure Cases', () => {
    test('Player does not exist', () => {
      const { statusCode, body } = put(
        `/v1/player/${playerId + 1}/question/1/answer`,
        {},
        { answerIds }
      );
      expect(statusCode).toStrictEqual(400);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('Invalid question position', () => {
      const { statusCode, body } = put(
        `/v1/player/${playerId}/question/100/answer`,
        {},
        { answerIds }
      );
      expect(statusCode).toStrictEqual(400);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('Game not in QUESTION_OPEN state', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'GO_TO_ANSWER' });

      const { statusCode, body } = put(
        `/v1/player/${playerId}/question/1/answer`,
        {},
        { answerIds }
      );
      expect(statusCode).toStrictEqual(400);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('Empty answerIds', () => {
      const { statusCode, body } = put(
        `/v1/player/${playerId}/question/1/answer`,
        {},
        { answerIds: [] }
      );
      expect(statusCode).toStrictEqual(400);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('Invalid answerIds', () => {
      const { statusCode, body } = put(
        `/v1/player/${playerId}/question/1/answer`,
        {},
        { answerIds: [answerIds[0] + 1, answerIds[1] + 1] }
      );
      expect(statusCode).toStrictEqual(400);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('Duplicate answerIds', () => {
      const { statusCode, body } = put(
        `/v1/player/${playerId}/question/1/answer`,
        {},
        { answerIds: [answerIds[0], answerIds[0]] }
      );
      expect(statusCode).toStrictEqual(400);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('Question position is within limits but not the correct position', () => {
      const { statusCode, body } = put(
        `/v1/player/${playerId}/question/2/answer`,
        {},
        { answerIds: [answerIds[0]] }
      );
      expect(body).toStrictEqual({ error: expect.any(String) });
      expect(statusCode).toStrictEqual(400);
    });
  });
});

/*
--------------------------------------
Testing for playerQuestionResults
--------------------------------------
**/

describe('playerQuestionResults', () => {
  let playerId: number;
  let session: string;
  let quizId: number;
  let gameId: number;
  beforeEach(() => {
    const userResponse = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'singlabharat42@gmail.com',
        password: 'Password@1234',
        nameFirst: 'Brad',
        nameLast: 'Singlala',
      }
    );

    session = userResponse.body.session;
    const quizResponse = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Quiz',
        description: 'Description for my quiz',
      }
    );
    quizId = quizResponse.body.quizId;

    post(
      `/v2/admin/quiz/${quizId}/question`,
      { session },
      {
        questionBody: {
          question: 'What is my name?',
          timeLimit: 10,
          points: 5,
          answerOptions: [
            { answer: 'Bharat', correct: true },
            { answer: 'Leanne', correct: false },
          ],
          thumbnailUrl: 'http://example.com/image.jpg',
        },
      }
    );
    post(
      `/v2/admin/quiz/${quizId}/question`,
      { session },
      {
        questionBody: {
          question: 'What is my name?',
          timeLimit: 10,
          points: 5,
          answerOptions: [
            { answer: 'Bharat', correct: true },
            { answer: 'Leanne', correct: false },
          ],
          thumbnailUrl: 'http://example.com/image.jpg',
        },
      }
    );
    const gameResponse = post(
      `/v1/admin/quiz/${quizId}/game/start`,
      { session },
      { autoStartNum: 5 }
    );
    gameId = gameResponse.body.gameId;

    const player = post(
      '/v1/player/join',
      {},
      {
        gameId,
        playerName: 'Player123',
      }
    );

    playerId = player.body.playerId;

    // bring the game to ANSWER_SHOW state
    put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
    put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
    put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'GO_TO_ANSWER' });
  });

  // Success cases being tested in playerSubmission

  describe('Failure Cases', () => {
    test('Player does not exist', () => {
      const { statusCode, body } = get(`/v1/player/${playerId + 1}/question/1/results`, {});
      expect(statusCode).toStrictEqual(400);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('Invalid question position', () => {
      const { statusCode, body } = get(`/v1/player/${playerId}/question/100/results`, {});
      expect(statusCode).toStrictEqual(400);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('Game not in ANSWER_SHOW state', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'END' });
      const { statusCode, body } = get(`/v1/player/${playerId}/question/1/results`, {});
      expect(statusCode).toStrictEqual(400);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('Question position is within limits but not the correct position', () => {
      const { statusCode, body } = get(`/v1/player/${playerId}/question/2/results`, {});
      expect(body).toStrictEqual({ error: expect.any(String) });
      expect(statusCode).toStrictEqual(400);
    });
  });
});

describe('playerFinalResults', () => {
  let playerId1: number;
  let playerId2: number;
  let session: string;
  let quizId: number;
  let questionId1: number;
  let questionId2: number;
  let gameId: number;
  let answerIds1: number[];
  let correctAnswerIds1: number[];
  let correctAnswerIds2: number[];

  beforeEach(() => {
    const userResponse = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'vidumini@gmail.com',
        password: 'Password@1234',
        nameFirst: 'Vidumini',
        nameLast: 'Malalagama',
      }
    );

    session = userResponse.body.session;
    const quizResponse = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Quiz',
        description: 'Description for quiz',
      }
    );
    quizId = quizResponse.body.quizId;

    const questionRes1 = post(
      `/v2/admin/quiz/${quizId}/question`,
      { session },
      {
        questionBody: {
          question: 'What is 2 + 2?',
          timeLimit: 10,
          points: 5,
          answerOptions: [
            { answer: '4', correct: true },
            { answer: '3', correct: false },
          ],
          thumbnailUrl: 'http://example.com/image.jpg',
        },
      }
    );

    questionId1 = questionRes1.body.questionId;

    const questionRes2 = post(
      `/v2/admin/quiz/${quizId}/question`,
      { session },
      {
        questionBody: {
          question: 'Select all mammals in the following:',
          timeLimit: 10,
          points: 5,
          answerOptions: [
            { answer: 'crocodile', correct: false },
            { answer: 'lizard', correct: false },
            { answer: 'whale', correct: true },
            { answer: 'dolphin', correct: true },
          ],
          thumbnailUrl: 'http://example.com/image2.jpg',
        },
      }
    );

    questionId2 = questionRes2.body.questionId;

    const quizDetails = get(`/v2/admin/quiz/${quizId}`, { session });

    answerIds1 = quizDetails.body.questions[0].answerOptions.map(
      (answer: OptionObj) => answer.answerId
    );

    correctAnswerIds1 = quizDetails.body.questions[0].answerOptions
      .filter((answer: OptionObj) => answer.correct)
      .map((answer: OptionObj) => answer.answerId);

    correctAnswerIds2 = quizDetails.body.questions[1].answerOptions
      .filter((answer: OptionObj) => answer.correct)
      .map((answer: OptionObj) => answer.answerId);

    const gameResponse = post(
      `/v1/admin/quiz/${quizId}/game/start`,
      { session },
      { autoStartNum: 5 }
    );
    gameId = gameResponse.body.gameId;

    const player1 = post(
      '/v1/player/join',
      {},
      {
        gameId,
        playerName: 'Player 1',
      }
    );

    playerId1 = player1.body.playerId;

    const player2 = post(
      '/v1/player/join',
      {},
      {
        gameId,
        playerName: 'Player 2',
      }
    );

    playerId2 = player2.body.playerId;
  });

  describe('Success cases', () => {
    test('Correctly shows final results', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });

      put(`/v1/player/${playerId1}/question/1/answer`, {}, { answerIds: correctAnswerIds1 });
      put(`/v1/player/${playerId2}/question/1/answer`, {}, { answerIds: answerIds1 });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'GO_TO_ANSWER' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });

      put(`/v1/player/${playerId1}/question/2/answer`, {}, { answerIds: correctAnswerIds2 });
      put(`/v1/player/${playerId2}/question/2/answer`, {}, { answerIds: correctAnswerIds2 });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'GO_TO_ANSWER' });
      put(
        `/v1/admin/quiz/${quizId}/game/${gameId}`,
        { session },
        { action: 'GO_TO_FINAL_RESULTS' }
      );

      const finalRes = get(`/v1/player/${playerId1}/results`, {});
      expect(finalRes.statusCode).toStrictEqual(200);
      expect(finalRes.body).toStrictEqual({
        usersRankedByScore: [
          {
            playerName: 'Player 1',
            score: expect.any(Number),
          },
          {
            playerName: 'Player 2',
            score: expect.any(Number),
          },
        ],
        questionResults: [
          {
            questionId: questionId1,
            playersCorrect: ['Player 1'],
            averageAnswerTime: expect.any(Number),
            percentCorrect: expect.any(Number),
          },
          {
            questionId: questionId2,
            playersCorrect: ['Player 1', 'Player 2'],
            averageAnswerTime: expect.any(Number),
            percentCorrect: expect.any(Number),
          },
        ],
      });
    });
  });
  describe('Failure cases', () => {
    test('Player ID does not exist', () => {
      const finalRes = get(`/v1/player/${playerId2 + 1}/results`, {});
      expect(finalRes.statusCode).toStrictEqual(400);
      expect(finalRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Game not in FINAL_RESULTS state', () => {
      const finalRes = get(`/v1/player/${playerId2}/results`, {});
      expect(finalRes.statusCode).toStrictEqual(400);
      expect(finalRes.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});
