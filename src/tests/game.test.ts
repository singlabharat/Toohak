import { del, post, get, put } from '../helper';

beforeEach(() => {
  del('/v1/clear', {});
});

// --------------------------------------
// Testing for adminQuizGameStatus
// --------------------------------------

describe('adminQuizGameStatus', () => {
  let session: string;
  let quizId: number;
  let questionId: number;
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
    const questionRes = post(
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
    questionId = questionRes.body.questionId;
    put(
      `/v1/admin/quiz/${quizId}/thumbnail`,
      { session },
      {
        thumbnailUrl: 'http://google.com/some/image/path.jpg',
      }
    );
    const gameRes = post(`/v1/admin/quiz/${quizId}/game/start`, { session }, { autoStartNum: 5 });
    gameId = gameRes.body.gameId;
  });
  describe('Success Case', () => {
    test('Successfully Retrieves Status of a newly made game', () => {
      const statusRes = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
      expect(statusRes.body).toStrictEqual({
        state: 'LOBBY',
        atQuestion: 0,
        players: [],
        metadata: {
          quizId: quizId,
          name: 'Quiz',
          description: 'Description',
          timeCreated: expect.any(Number),
          timeLastEdited: expect.any(Number),
          numQuestions: 1,
          questions: [
            {
              questionId: questionId,
              question: 'Who is the Monarch of England?',
              timeLimit: 4,
              points: 5,
              thumbnailUrl: 'http://google.com/some/image/path.jpg',
              answerOptions: [
                {
                  answer: 'Prince Charles',
                  correct: true,
                  answerId: expect.any(Number),
                  colour: expect.any(String),
                },
                {
                  answer: 'Queen Elizabeth',
                  correct: false,
                  answerId: expect.any(Number),
                  colour: expect.any(String),
                },
                {
                  answer: 'Prince William',
                  correct: false,
                  answerId: expect.any(Number),
                  colour: expect.any(String),
                },
              ],
            },
          ],
          timeLimit: 4,
          thumbnailUrl: 'http://google.com/some/image/path.jpg',
        },
      });
    });
  });

  describe('Failure Case', () => {
    test('Invalid gameId', () => {
      const statusRes = get(`/v1/admin/quiz/${quizId}/game/${gameId + 1}`, { session });
      expect(statusRes.statusCode).toStrictEqual(400);
      expect(statusRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Invalid session', () => {
      const invalidSess = '';
      const statusRes = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session: invalidSess });
      expect(statusRes.statusCode).toStrictEqual(401);
      expect(statusRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Quiz does not Exist', () => {
      const statusRes = get(`/v1/admin/quiz/${quizId + 1}/game/${gameId}`, { session });
      expect(statusRes.statusCode).toStrictEqual(403);
      expect(statusRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Quiz not owned', () => {
      const newUser = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'email@sample2.com',
          password: 'sample2Password123',
          nameFirst: 'Ronald',
          nameLast: 'McDonald',
        }
      );
      const newSession = newUser.body.session;
      const statusRes = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session: newSession });
      expect(statusRes.statusCode).toStrictEqual(403);
      expect(statusRes.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});
