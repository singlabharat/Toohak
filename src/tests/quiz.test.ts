import { info } from 'console';
import { del, post, get, put, getCurrentTime } from '../helper';

beforeEach(() => {
  del('/v1/clear', {});
});

/*
----------------------------
Testing for adminQuizRemove
----------------------------
*/

describe('adminQuizRemove', () => {
  let session: string;
  let quizId: number;
  beforeEach(() => {
    const userResponse = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'brad@gmail.com',
        password: 'programmer@123',
        nameFirst: 'Brad',
        nameLast: 'Smith',
      }
    );
    session = userResponse.body.session;
    const quizResponse = post(
      '/v1/admin/quiz',
      {
        session: session,
      },
      {
        name: 'Random quiz name',
        description: 'Random quiz description',
      }
    );
    quizId = quizResponse.body.quizId;
  });
  describe('error cases', () => {
    test('invalid session', () => {
      const { body, statusCode } = del(`/v1/admin/quiz/${quizId}`, { session: '' });
      expect(body).toStrictEqual({ error: expect.any(String) });
      expect(statusCode).toBe(401);
    });
    test('invalid quiz id', () => {
      const { body, statusCode } = del(`/v1/admin/quiz/${quizId + 1}`, { session });
      expect(body).toStrictEqual({ error: expect.any(String) });
      expect(statusCode).toBe(403);
    });
    test('quiz not owned by given user', () => {
      const userResponse2 = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'mirchi@gmail.com',
          password: 'yoyo@123',
          nameFirst: 'Baharat',
          nameLast: 'Singial',
        }
      );
      const session2 = userResponse2.body.session;
      const { body, statusCode } = del(`/v1/admin/quiz/${quizId}`, { session: session2 });
      expect(body).toStrictEqual({ error: expect.any(String) });
      expect(statusCode).toBe(403);
    });
  });
  describe('success cases', () => {
    test('removes quiz', () => {
      del(`/v1/admin/quiz/${quizId}`, { session });
      const { body, statusCode } = get('/v1/admin/quiz/list', { session });
      expect(body).toStrictEqual({ quizzes: [] });
      expect(statusCode).toBe(200);
    });
  });
});

// /*
// ----------------------------
// Testing for adminQuizList
// ----------------------------
// */

describe('adminQuizList', () => {
  let session: string;
  beforeEach(() => {
    const registerRes = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'maanit@example.com',
        password: 'Apple@123',
        nameFirst: 'Maanit',
        nameLast: 'Goyal',
      }
    );
    session = registerRes.body.session;
  });
  describe('Successfull cases', () => {
    test('Returns empty quiz list for a user with no quizzes', () => {
      const quizListRes = get('/v1/admin/quiz/list', { session });
      expect(quizListRes.statusCode).toBe(200);
      expect(quizListRes.body).toStrictEqual({ quizzes: [] });
    });
    test('Provide list of all quizzes based on user id', () => {
      const quiz1 = post(
        '/v1/admin/quiz',
        { session },
        {
          name: 'Quiz1',
          description: 'Description',
        }
      );
      const quiz2 = post(
        '/v1/admin/quiz',
        { session },
        {
          name: 'Quiz2',
          description: 'Description',
        }
      );
      const res = get('/v1/admin/quiz/list', { session });
      expect(res.statusCode).toBe(200);
      expect(res.body).toStrictEqual({
        quizzes: [
          {
            quizId: quiz1.body.quizId,
            name: 'Quiz1',
          },
          {
            quizId: quiz2.body.quizId,
            name: 'Quiz2',
          },
        ],
      });
    });
  });
  describe('Failure cases', () => {
    test('Return error for invalid session', () => {
      post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'mgoyal@gmail.com',
          password: 'Apple@12345',
          nameFirst: 'Maanit',
          nameLast: 'Goyal',
        }
      );
      const res = get('/v1/admin/quiz/list', { session: '' });
      expect(res.statusCode).toBe(401);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});
// /*
// ----------------------------
// Testing for adminQuizCreate
// ----------------------------
// */

describe('adminQuizCreate', () => {
  let session: string;
  beforeEach(() => {
    const res = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'email@sample.com',
        password: 'Password@123',
        nameFirst: 'Vidumini',
        nameLast: 'Malalagama',
      }
    );
    session = res.body.session;
  });
  describe('Successful cases', () => {
    test('Returns quizId when a quiz is successfully created', () => {
      const quizCreateRes = post(
        '/v1/admin/quiz',
        { session },
        {
          name: 'Quiz',
          description: 'Description',
        }
      );
      expect(quizCreateRes.statusCode).toBe(200);
      expect(quizCreateRes.body).toStrictEqual({ quizId: expect.any(Number) });
    });
    test('Returns quizId when a quiz is created with empty description', () => {
      const quizCreateRes = post(
        '/v1/admin/quiz',
        { session },
        {
          name: 'Quiz',
          description: '',
        }
      );
      expect(quizCreateRes.statusCode).toBe(200);
      expect(quizCreateRes.body).toStrictEqual({ quizId: expect.any(Number) });
    });
  });
  describe('Failure cases', () => {
    test('Returns error for invalid session', () => {
      const invalidId = 'invalid'.repeat(100);
      const quizCreateRes = post(
        '/v1/admin/quiz',
        { session: invalidId },
        {
          name: 'Quiz',
          description: 'Description',
        }
      );
      expect(quizCreateRes.statusCode).toBe(401);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error for empty session', () => {
      const emptySession = '';
      const quizCreateRes = post(
        '/v1/admin/quiz',
        { session: emptySession },
        {
          name: 'Quiz',
          description: 'Description',
        }
      );
      expect(quizCreateRes.statusCode).toBe(401);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error for invalid quiz name', () => {
      const invalidName = 'badName$$';
      const quizCreateRes = post(
        '/v1/admin/quiz',
        { session },
        {
          name: invalidName,
          description: 'Description',
        }
      );
      expect(quizCreateRes.statusCode).toBe(400);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error for short quiz name', () => {
      const shortName = 'no';
      const quizCreateRes = post(
        '/v1/admin/quiz',
        { session },
        {
          name: shortName,
          description: 'Description',
        }
      );
      expect(quizCreateRes.statusCode).toBe(400);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error for long quiz name', () => {
      const longName = 'super long quiz name that is way too long and not allowed';
      const quizCreateRes = post(
        '/v1/admin/quiz',
        { session },
        {
          name: longName,
          description: 'Description',
        }
      );
      expect(quizCreateRes.statusCode).toBe(400);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error for long quiz description', () => {
      const quizCreateRes = post(
        '/v1/admin/quiz',
        { session },
        {
          name: 'Quiz',
          description: 'long'.repeat(30),
        }
      );
      expect(quizCreateRes.statusCode).toBe(400);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error for quiz name already in-use', () => {
      post(
        '/v1/admin/quiz',
        { session },
        {
          name: 'Quiz',
          description: 'Description',
        }
      );
      const quizCreateRes = post(
        '/v1/admin/quiz',
        { session },
        {
          name: 'Quiz',
          description: 'duplicate name',
        }
      );
      expect(quizCreateRes.statusCode).toBe(400);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

/*
----------------------------
Testing for adminQuizInfo
----------------------------
*/

describe('adminQuizInfo', () => {
  let session: string;
  let quizId: number;
  beforeEach(() => {
    const userResponse = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'email@sample.com',
        password: 'Password@123',
        nameFirst: 'Bharat',
        nameLast: 'Singla',
      }
    );
    session = userResponse.body.session;
    const quizResponse = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'My Quiz Name',
        description: 'A description of my quiz',
      }
    );
    quizId = quizResponse.body.quizId;
  });
  describe('error cases', () => {
    test('invalid session', () => {
      const { body, statusCode } = get(`/v1/admin/quiz/${quizId}`, { session: '' });
      expect(statusCode).toBe(401);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('invalid quiz id', () => {
      const { body, statusCode } = get(`/v1/admin/quiz/${quizId + 1}`, { session });
      expect(statusCode).toBe(403);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
  });
  describe('success cases', () => {
    test('gives quiz info', () => {
      const userResponse2 = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'email2@sample.com',
          password: 'Password@12345',
          nameFirst: 'Brad',
          nameLast: 'Singla',
        }
      );
      const session2 = userResponse2.body.session;
      const quizResponse1 = post(
        '/v1/admin/quiz',
        { session },
        {
          name: 'First Quiz',
          description: 'This is a test description',
        }
      );
      const quizId1 = quizResponse1.body.quizId;
      const quizResponse2 = post(
        '/v1/admin/quiz',
        { session: session2 },
        {
          name: 'Second Quiz',
          description: '',
        }
      );
      const quizId2 = quizResponse2.body.quizId;
      const res1 = get(`/v1/admin/quiz/${quizId1}`, { session });
      expect(res1.statusCode).toBe(200);
      expect(res1.body).toStrictEqual({
        quizId: quizId1,
        name: 'First Quiz',
        timeCreated: expect.any(Number),
        timeLastEdited: expect.any(Number),
        description: 'This is a test description',
        numQuestions: 0,
        questions: [],
        timeLimit: 0,
      });
      const res2 = get(`/v1/admin/quiz/${quizId2}`, { session: session2 });
      expect(res2.statusCode).toBe(200);
      expect(res2.body).toStrictEqual({
        quizId: quizId2,
        name: 'Second Quiz',
        timeCreated: expect.any(Number),
        timeLastEdited: expect.any(Number),
        description: '',
        numQuestions: 0,
        questions: [],
        timeLimit: 0,
      });
    });
  });
});

/*
-------------------------------
Testing for adminQuizNameUpdate
-------------------------------
*/

describe('adminQuizNameUpdate', () => {
  let session: string;
  let quizId: number;

  beforeEach(() => {
    const userResponse = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'email@sample.com',
        password: 'Password@123',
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
        description: 'Test',
      }
    );
    quizId = quizResponse.body.quizId;
  });

  describe('Error cases', () => {
    test('invalid session', () => {
      const res = put(`/v1/admin/quiz/${quizId}/name`, { session: '' }, { name: 'New Name' });
      expect(res.statusCode).toBe(401);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('invalid quizId', () => {
      const res = put(`/v1/admin/quiz/${quizId + 1}/name`, { session }, { name: 'New Name' });
      expect(res.statusCode).toBe(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('quiz not owned', () => {
      const userResponse2 = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'email2@sample.com',
          password: 'Password@123',
          nameFirst: 'Rahul',
          nameLast: 'Gandhi',
        }
      );
      const session2 = userResponse2.body.session;
      const res = put(`/v1/admin/quiz/${quizId}/name`, { session: session2 }, { name: 'New Name' });
      expect(res.statusCode).toBe(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('invalid quiz name', () => {
      const res = put(`/v1/admin/quiz/${quizId}/name`, { session }, { name: 'Will-not-work!' });
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('quiz name already in use', () => {
      const quizResponse2 = post(
        '/v1/admin/quiz',
        { session },
        {
          name: 'Quiz 2',
          description: '',
        }
      );
      const quizId2 = quizResponse2.body.quizId;
      const { body, statusCode } = put(
        `/v1/admin/quiz/${quizId2}/name`,
        { session },
        { name: 'Quiz' }
      );
      expect(statusCode).toBe(400);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
  });

  describe('Successful cases', () => {
    test.only('updates quiz name', () => {
      // Checking if update response within 1-second time window
      const timeNow = getCurrentTime();

      put(`/v1/admin/quiz/${quizId}/name`, { session }, { name: 'New Name' });
      const { body, statusCode } = get(`/v1/admin/quiz/${quizId}`, { session });
      expect(statusCode).toBe(200);
      expect(body).toStrictEqual({
        quizId,
        name: 'New Name',
        timeCreated: expect.any(Number),
        timeLastEdited: expect.any(Number),
        description: 'Test',
        numQuestions: 0,
        questions: [],
        timeLimit: 0,
      });
      expect(body.timeLastEdited).toBeLessThanOrEqual(timeNow + 1);
      expect(body.timeLastEdited).toBeGreaterThanOrEqual(timeNow);
    });
  });
});

// /*
// ----------------------------
// Testing for adminQuizDescriptionUpdate
// ----------------------------
// */
describe('adminQuizDescriptionUpdate', () => {
  let session: string;
  let quizId: number;
  beforeEach(() => {
    const res = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'email@sample.com',
        password: 'Password@123',
        nameFirst: 'Vidumini',
        nameLast: 'Malalagama',
      }
    );
    session = res.body.session;
    const quizRes = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Quiz',
        description: 'Description',
      }
    );
    quizId = quizRes.body.quizId;
  });
  describe('Successful cases', () => {
    test('updates description', () => {
      const res = put(
        `/v1/admin/quiz/${quizId}/description`,
        { session },
        {
          description: 'New Description',
        }
      );
      expect(res.statusCode).toBe(200);
    });
    test('updates empty string for description', () => {
      const res = put(
        `/v1/admin/quiz/${quizId}/description`,
        { session },
        {
          description: '',
        }
      );
      expect(res.statusCode).toBe(200);
    });
  });
  describe('Error cases', () => {
    test('Returns error for invalid session', () => {
      const invalidId = 'invalid'.repeat(100);
      const quizDescUpdateRes = put(
        `/v1/admin/quiz/${quizId}/description`,
        { session: invalidId },
        {
          description: 'Description',
        }
      );
      expect(quizDescUpdateRes.statusCode).toBe(401);
      expect(quizDescUpdateRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });
    test('Returns error for empty session', () => {
      const emptySession = '';
      const quizDescUpdateRes = put(
        `/v1/admin/quiz/${quizId}/description`,
        { session: emptySession },
        {
          description: 'Description',
        }
      );
      expect(quizDescUpdateRes.statusCode).toBe(401);
      expect(quizDescUpdateRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });
    test('Returns error for quiz valid but not owned by user', () => {
      const user2 = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'email2@sample.com',
          password: 'Password@123',
          nameFirst: 'not Vidumini',
          nameLast: 'Malalagama',
        }
      );
      const session2 = user2.body.session;
      const quizDescUpdateRes = put(
        `/v1/admin/quiz/${quizId}/description`,
        { session: session2 },
        {
          description: 'New Description',
        }
      );
      expect(quizDescUpdateRes.statusCode).toBe(403);
      expect(quizDescUpdateRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });
    test('Returns error for quiz does not exist', () => {
      const invalidId = 'invalid'.repeat(100);
      const quizDescUpdateRes = put(
        `/v1/admin/quiz/${invalidId}/description`,
        { session },
        {
          description: 'New Description',
        }
      );
      expect(quizDescUpdateRes.statusCode).toBe(403);
      expect(quizDescUpdateRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });
    test('Returns error for invalid description change', () => {
      const invalid = 'invalid'.repeat(100);
      const quizDescUpdateRes = put(
        `/v1/admin/quiz/${quizId}/description`,
        { session },
        {
          description: invalid,
        }
      );
      expect(quizDescUpdateRes.statusCode).toBe(400);
      expect(quizDescUpdateRes.body).toStrictEqual({
        error: expect.any(String),
      });
    });
  });
});

// -----------------------------------
// Testing for adminQuizQuestionCreate
// -----------------------------------
// */
describe('adminQuizQuestionCreate', () => {
  let session: string;
  let quizId: number;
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
  });

  describe('Successful Cases', () => {
    test('Successfully Creates a Questions', () => {
      const timeNow = getCurrentTime();
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(200);
      expect(questionRes.body).toStrictEqual({ questionId: expect.any(Number) });

      // Sample output when viewing the quiz with new question added
      const infoRes = get(`/v1/admin/quiz/${quizId}`, { session });
      expect(infoRes.statusCode).toStrictEqual(200);
      expect(infoRes.body).toStrictEqual({
        quizId: quizId,
        name: 'Quiz',
        timeCreated: expect.any(Number),
        timeLastEdited: expect.any(Number),
        description: 'Description',
        numQuestions: 1,
        questions: [
          {
            questionId: expect.any(Number),
            question: 'Who is the Monarch of England?',
            timeLimit: 4,
            points: 5,
            answerOptions: [
              {
                answer: 'Prince Charles',
                answerId: expect.any(Number),
                colour: expect.any(String),
                correct: true,
              },
              {
                answer: 'Queen Elizabeth',
                answerId: expect.any(Number),
                colour: expect.any(String),
                correct: false,
              },
              {
                answer: 'Prince William',
                answerId: expect.any(Number),
                colour: expect.any(String),
                correct: false,
              },
            ],
          },
        ],
        timeLimit: 4,
      });
      expect(infoRes.body.timeLastEdited).toBeLessThanOrEqual(timeNow + 1);
      expect(infoRes.body.timeLastEdited).toBeGreaterThanOrEqual(timeNow);
    });
  });

  describe('Failure Cases', () => {
    test('User does not own quiz', () => {
      const userSecondSession = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'email@sample2.com',
          password: 'sample2Password123',
          nameFirst: 'Ronald',
          nameLast: 'McDonald',
        }
      );
      const secondSession = userSecondSession.body.session;
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
        { session: secondSession },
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(403);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Quiz does not exist', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId + 1}/question`,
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(403);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Session is empty', () => {
      const emptySession = '';
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
        { session: emptySession },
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(401);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Question string too short (< 5 characters)', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
        { session },
        {
          questionBody: {
            question: 'Who',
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Question string too lonng (> 50 characters)', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
        { session },
        {
          questionBody: {
            question: 'Who is the Monarch of England?'.repeat(20),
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Question has more than 6 answers', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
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
                answer: 'Bronny James',
                correct: false,
              },
              {
                answer: 'Prince William',
                correct: false,
              },
              {
                answer: 'Prince Henry',
                correct: false,
              },
              {
                answer: 'Princess Diana',
                correct: false,
              },
              {
                answer: 'LeBron James',
                correct: false,
              },
            ],
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Question has less than 2 answers', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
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
            ],
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Question time limit is not positive', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
        { session },
        {
          questionBody: {
            question: 'Who is the Monarch of England?',
            timeLimit: -10,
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Points are less than 1', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
        { session },
        {
          questionBody: {
            question: 'Who is the Monarch of England?',
            timeLimit: 4,
            points: 0,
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Points are greater than 10', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
        { session },
        {
          questionBody: {
            question: 'Who is the Monarch of England?',
            timeLimit: 4,
            points: 20,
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Any answer string length is less than 1 character', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
        { session },
        {
          questionBody: {
            question: 'Who is the Monarch of England?',
            timeLimit: 4,
            points: 5,
            answerOptions: [
              {
                answer: '',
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Any answer string length is greater than 30 characters', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
        { session },
        {
          questionBody: {
            question: 'Who is the Monarch of England?',
            timeLimit: 4,
            points: 5,
            answerOptions: [
              {
                answer: 'Prince Charles'.repeat(20),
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Any answer strings are duplicates', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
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
                answer: 'Prince Charles',
                correct: false,
              },
              {
                answer: 'Prince William',
                correct: false,
              },
            ],
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('No correct answers', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
        { session },
        {
          questionBody: {
            question: 'Who is the Monarch of England?',
            timeLimit: 4,
            points: 5,
            answerOptions: [
              {
                answer: 'Prince Charles',
                correct: false,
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Quiz time limit exceeds 3 minutes', () => {
      const questionRes = post(
        `/v1/admin/quiz/${quizId}/question`,
        { session },
        {
          questionBody: {
            question: 'Who is the Monarch of England?',
            timeLimit: 200,
            points: 5,
            answerOptions: [
              {
                answer: 'Prince Charles',
                correct: false,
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
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

describe('adminQuizQuestionUpdate', () => {
  let session: string;
  let quizId: number;
  let questionId: number;
  beforeEach(() => {
    const user = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'maanit@gmail.com',
        password: 'Apple@12345',
        nameFirst: 'Maanit',
        nameLast: 'Goyal',
      }
    );
    session = user.body.session;
    const quiz = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Quiz',
        description: 'Description',
      }
    );
    quizId = quiz.body.quizId;
    const ques = post(
      `/v1/admin/quiz/${quizId}/question`,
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
        },
      }
    );
    questionId = ques.body.questionId;
  });

  describe('Succesful cases', () => {
    test('Succesfully updates the quiz question', () => {
      const timeNow = getCurrentTime();

      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: 'Lebron James',
                correct: false,
              },
              {
                answer: 'Michael Jordan',
                correct: false,
              },
            ],
          },
        }
      );

      expect(update.body).toStrictEqual({});
      expect(update.statusCode).toBe(200);

      const infoRes = get(`/v1/admin/quiz/${quizId}`, { session });
      expect(infoRes.statusCode).toStrictEqual(200);
      expect(infoRes.body).toStrictEqual({
        quizId: quizId,
        name: 'Quiz',
        timeCreated: expect.any(Number),
        timeLastEdited: expect.any(Number),
        description: 'Description',
        numQuestions: 1,
        questions: [
          {
            questionId: expect.any(Number),
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                answerId: expect.any(Number),
                colour: expect.any(String),
                correct: true,
              },
              {
                answer: 'Lebron James',
                answerId: expect.any(Number),
                colour: expect.any(String),
                correct: false,
              },
              {
                answer: 'Michael Jordan',
                answerId: expect.any(Number),
                colour: expect.any(String),
                correct: false,
              },
            ],
          },
        ],
        timeLimit: 10,
      });

      expect(infoRes.body.timeLastEdited).toBeLessThanOrEqual(timeNow + 1);
      expect(infoRes.body.timeLastEdited).toBeGreaterThanOrEqual(timeNow);
    });
  });

  describe('Failure Cases', () => {
    test('Return error if questionId is not valid', () => {
      const invalid = questionId + 1;
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${invalid}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: 'Lebron James',
                correct: false,
              },
              {
                answer: 'Michael Jordan',
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when question string is of invalid length', () => {
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?'.repeat(50),
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: 'Lebron James',
                correct: false,
              },
              {
                answer: 'Michael Jordan',
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when the question has less than 2 answers', () => {
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when the question has more than 6 answers', () => {
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: 'Lebron James',
                correct: false,
              },
              {
                answer: 'Michael Jordan',
                correct: false,
              },
              {
                answer: 'Kobe Bryant',
                correct: false,
              },
              {
                answer: 'Kevin Durant',
                correct: false,
              },
              {
                answer: 'Magic Johnson',
                correct: false,
              },
              {
                answer: 'Bronny James',
                correct: false,
              },
              {
                answer: 'Nikola Jokic',
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when question timeLimit is not a positive number', () => {
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: -25,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: 'Lebron James',
                correct: false,
              },
              {
                answer: 'Michael Jordan',
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when the total of question timeLimits in a quiz exceeds 3 minutes', () => {
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 200,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: 'Lebron James',
                correct: false,
              },
              {
                answer: 'Michael Jordan',
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Return error when points awarded for the question are less than 1', () => {
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: -1,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: 'Lebron James',
                correct: false,
              },
              {
                answer: 'Michael Jordan',
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Return error when points awarded for the question are greater than 10', () => {
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 20,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: 'Lebron James',
                correct: false,
              },
              {
                answer: 'Michael Jordan',
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when length of any answer is shorter than 1 character long', () => {
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: '',
                correct: false,
              },
              {
                answer: '',
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when length of any answer is greater than 30 characters long', () => {
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: 'L'.repeat(50),
                correct: false,
              },
              {
                answer: 'M'.repeat(100),
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when answer strings are duplicates of one another', () => {
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: 'L'.repeat(50),
                correct: false,
              },
              {
                answer: 'L'.repeat(50),
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when there are no correct answers', () => {
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Kevin Durant',
                correct: false,
              },
              {
                answer: 'Lebron James',
                correct: false,
              },
              {
                answer: 'Michael Jordan',
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when session is empty', () => {
      const update = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}`,
        { session: '' },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: 'Lebron James',
                correct: false,
              },
              {
                answer: 'Michael Jordan',
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(401);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('user is not an owner of this quiz or quiz doesnot exist', () => {
      const update = put(
        `/v1/admin/quiz/${quizId + 2}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Stephen Curry',
                correct: true,
              },
              {
                answer: 'Lebron James',
                correct: false,
              },
              {
                answer: 'Michael Jordan',
                correct: false,
              },
            ],
          },
        }
      );
      expect(update.statusCode).toBe(403);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

/*
// -----------------------------------
// Testing for adminQuizQuestionMove
// -----------------------------------
// */
describe('adminQuizQuestionMove', () => {
  let session: string;
  let quizId: number;
  let questionId: number;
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
      `/v1/admin/quiz/${quizId}/question`,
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
        },
      }
    );
    const questionRes = post(
      `/v1/admin/quiz/${quizId}/question`,
      { session },
      {
        questionBody: {
          question: 'Finish this line: "Once I make my move, then -"',
          timeLimit: 5,
          points: 8,
          answerOptions: [
            {
              answer: 'No, Ron, no!',
              correct: false,
            },
            {
              answer: "you're free to check the king.",
              correct: true,
            },
            {
              answer: 'There must be another way!',
              correct: false,
            },
          ],
        },
      }
    );
    questionId = questionRes.body.questionId;
  });

  describe('Successful Case', () => {
    test('Question chosen successful moves position', () => {
      const timeNow = getCurrentTime();
      const moveRes = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}/move`,
        { session },
        {
          newPosition: 0,
        }
      );
      expect(moveRes.statusCode).toStrictEqual(200);
      expect(moveRes.body).toStrictEqual({});

      // Sample output when viewing quiz after question is moved
      const infoRes = get(`/v1/admin/quiz/${quizId}`, { session });
      expect(infoRes.statusCode).toStrictEqual(200);
      expect(infoRes.body).toStrictEqual({
        quizId: quizId,
        name: 'Quiz',
        timeCreated: expect.any(Number),
        timeLastEdited: expect.any(Number),
        description: 'Description',
        numQuestions: 2,
        questions: [
          {
            questionId: expect.any(Number),
            question: 'Finish this line: "Once I make my move, then -"',
            timeLimit: 5,
            points: 8,
            answerOptions: [
              {
                answer: 'No, Ron, no!',
                answerId: expect.any(Number),
                colour: expect.any(String),
                correct: false,
              },
              {
                answer: "you're free to check the king.",
                answerId: expect.any(Number),
                colour: expect.any(String),
                correct: true,
              },
              {
                answer: 'There must be another way!',
                answerId: expect.any(Number),
                colour: expect.any(String),
                correct: false,
              },
            ],
          },
          {
            questionId: expect.any(Number),
            question: 'Who is the Monarch of England?',
            timeLimit: 4,
            points: 5,
            answerOptions: [
              {
                answer: 'Prince Charles',
                answerId: expect.any(Number),
                colour: expect.any(String),
                correct: true,
              },
              {
                answer: 'Queen Elizabeth',
                answerId: expect.any(Number),
                colour: expect.any(String),
                correct: false,
              },
              {
                answer: 'Prince William',
                answerId: expect.any(Number),
                colour: expect.any(String),
                correct: false,
              },
            ],
          },
        ],
        timeLimit: 9,
      });
      expect(infoRes.body.timeLastEdited).toBeLessThanOrEqual(timeNow + 1);
      expect(infoRes.body.timeLastEdited).toBeGreaterThanOrEqual(timeNow);
    });
  });
  describe('Failure cases', () => {
    test('Invalid session', () => {
      const emptySess = '';
      const moveRes = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}/move`,
        { session: emptySess },
        {
          newPosition: 0,
        }
      );
      expect(moveRes.statusCode).toStrictEqual(401);
      expect(moveRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Quiz does not exist', () => {
      const moveRes = put(
        `/v1/admin/quiz/${quizId + 1}/question/${questionId}/move`,
        { session },
        {
          newPosition: 0,
        }
      );
      expect(moveRes.statusCode).toStrictEqual(403);
      expect(moveRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Quiz not owned', () => {
      const userSecondSession = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'email@sample2.com',
          password: 'sample2Password123',
          nameFirst: 'Ronald',
          nameLast: 'McDonald',
        }
      );
      const secondSession = userSecondSession.body.session;
      const moveRes = put(
        `/v1/admin/quiz/${quizId + 1}/question/${questionId}/move`,
        { session: secondSession },
        {
          newPosition: 0,
        }
      );
      expect(moveRes.statusCode).toStrictEqual(403);
      expect(moveRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Invalid questionId', () => {
      const moveRes = put(
        `/v1/admin/quiz/${quizId}/question/${questionId + 1}/move`,
        { session },
        {
          newPosition: 0,
        }
      );
      expect(moveRes.statusCode).toStrictEqual(400);
      expect(moveRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('New position less than 0', () => {
      const moveRes = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}/move`,
        { session },
        {
          newPosition: -1,
        }
      );
      expect(moveRes.statusCode).toStrictEqual(400);
      expect(moveRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('New position is the current position', () => {
      const moveRes = put(
        `/v1/admin/quiz/${quizId}/question/${questionId}/move`,
        { session },
        {
          newPosition: 1,
        }
      );
      expect(moveRes.statusCode).toStrictEqual(400);
      expect(moveRes.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

// -----------------------------------
// Testing for adminQuizQuestionDelete
// -----------------------------------
describe('adminQuizQuestionDelete', () => {
  let session: string;
  let quizId: number;
  let questionId: number;

  beforeEach(() => {
    del('/v1/clear', {});

    // Registering a user and creating a quiz
    const userRes = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'yumnazaheed@gmail.com',
        password: 'Password@1234',
        nameFirst: 'yumna',
        nameLast: 'zaheed',
      }
    );
    session = userRes.body.session;

    const quizRes = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Test Quiz',
        description: 'This is a quiz for testing',
      }
    );
    quizId = quizRes.body.quizId;

    // Add a question to the quiz
    const questionRes = post(
      `/v1/admin/quiz/${quizId}/question`,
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
        },
      }
    );
    questionId = questionRes.body.questionId;
  });

  describe('successful cases', () => {
    test('deletes a question from a quiz successfully', () => {
      const res = del(`/v1/admin/quiz/${quizId}/question/${questionId}`, { session });
      expect(res.statusCode).toBe(200);
      expect(res.body).toStrictEqual({});

      // double check to see if the question has been deleted
      const quizInfo = get(`/v1/admin/quiz/${quizId}`, { session });
      expect(quizInfo.statusCode).toBe(200);
      expect(quizInfo.body.questions).toHaveLength(0);
    });
  });

  describe('Failure cases', () => {
    test('returns error if session is invalid', () => {
      const res = del(`/v1/admin/quiz/${quizId}/question/${questionId}`, { session: '' });
      expect(res.statusCode).toBe(401);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error if quiz does not exist', () => {
      const res = del(`/v1/admin/quiz/${quizId + 1}/question/${questionId}`, { session });
      expect(res.statusCode).toBe(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error if question does not exist', () => {
      const res = del(`/v1/admin/quiz/${quizId}/question/${questionId + 1}`, { session });
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error if user does not own the quiz', () => {
      // Register a second user
      const secondUserRes = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'seconduser@gmail.com',
          password: 'Password@123',
          nameFirst: 'Second',
          nameLast: 'User',
        }
      );
      const secondSession = secondUserRes.body.session;

      const res = del(`/v1/admin/quiz/${quizId}/question/${questionId}`, {
        session: secondSession,
      });
      expect(res.statusCode).toBe(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

// -----------------------------------
// Testing for adminQuizTransfer
// -----------------------------------

describe('adminQuizTransfer', () => {
  let session: string;
  let quizId: number;

  beforeEach(() => {
    del('/v1/clear', {});

    // Create the current user
    const registerRes = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'yumnazaheed@gmail.com',
        password: 'Password@2025',
        nameFirst: 'Yumna',
        nameLast: 'Zaheed',
      }
    );
    session = registerRes.body.session;

    // Create a quiz
    const quizRes = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'quizTest',
        description: 'this is a quiz used for testing adminQuizTransfer',
      }
    );
    quizId = quizRes.body.quizId;

    // Create a new owner
    post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'janedoe@gmail.com',
        password: 'AnotherPassword@1234',
        nameFirst: 'Jane',
        nameLast: 'Doe',
      }
    );
  });

  describe('success cases', () => {
    test('successfully transfers ownership of a quiz', () => {
      const res = post(
        `/v1/admin/quiz/${quizId}/transfer`,
        { session },
        { userEmail: 'janedoe@gmail.com' }
      );
      expect(res.statusCode).toStrictEqual(200);
      expect(res.body).toStrictEqual({});
    });
  });

  describe('failure cases', () => {
    test('returns error if the userEmail is not valid', () => {
      const res = post(
        `/v1/admin/quiz/${quizId}/transfer`,
        { session },
        { userEmail: 'nonexistentemail@gmail.com' }
      );
      expect(res.statusCode).toStrictEqual(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error if userEmail is the currently logged-in user', () => {
      const res = post(
        `/v1/admin/quiz/${quizId}/transfer`,
        { session },
        { userEmail: 'yumnazaheed@gmail.com' }
      );
      expect(res.statusCode).toStrictEqual(400);
      expect(res.body).toStrictEqual({ error: 'You cannot transfer a quiz to yourself' });
    });

    test('returns error if quiz does not exist', () => {
      const res = post(
        '/v1/admin/quiz/-1/transfer',
        { session },
        { userEmail: 'janedoe@gmail.com' }
      );
      expect(res.statusCode).toStrictEqual(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error if quiz is not owned by the current user', () => {
      // Create a quiz with a different session
      const otherUserSession = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'otheruser@gmail.com',
          password: 'Password@1234',
          nameFirst: 'Other',
          nameLast: 'User',
        }
      ).body.session;

      const otherQuiz = post(
        '/v1/admin/quiz',
        { session: otherUserSession },
        {
          name: 'other quiz',
          description: 'this is a quiz owned by another user',
        }
      ).body.quizId;

      // Attempt to transfer the quiz using the current user's session
      const res = post(
        `/v1/admin/quiz/${otherQuiz}/transfer`,
        { session },
        { userEmail: 'janedoe@gmail.com' }
      );

      expect(res.statusCode).toStrictEqual(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error if quiz name is already used by the target user', () => {
      // Create a quiz for the new owner with the same name
      const newOwnerSession = post(
        '/v1/admin/auth/login',
        {},
        {
          email: 'janedoe@gmail.com',
          password: 'AnotherPassword@1234',
        }
      ).body.session;

      post(
        '/v1/admin/quiz',
        { session: newOwnerSession },
        {
          name: 'quizTest',
          description: 'duplicating the quiz test one',
        }
      );

      const res = post(
        `/v1/admin/quiz/${quizId}/transfer`,
        { session },
        { userEmail: 'janedoe@gmail.com' }
      );

      expect(res.statusCode).toStrictEqual(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

/*
---------------------------------------
Testing for adminQuizQuestionSuggestion
---------------------------------------
*/

describe('adminQuizQuestionSuggestion', () => {
  let session: string;
  let quizId: number;
  beforeEach(() => {
    const userResponse = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'email@sample.com',
        password: 'Password@123',
        nameFirst: 'Bharat',
        nameLast: 'Singla',
      }
    );
    session = userResponse.body.session;
    const quizResponse = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Tech Billionaires',
        description: 'Trivia quiz event for first year uni students',
      }
    );
    quizId = quizResponse.body.quizId;
  });
  describe('error cases', () => {
    test('invalid session', () => {
      const { body, statusCode } = get(`/v1/admin/quiz/${quizId}/question/suggestion`, {
        session: '',
      });
      expect(statusCode).toBe(401);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('quiz does not exist', () => {
      const { body, statusCode } = get(`/v1/admin/quiz/${quizId + 1}/question/suggestion`, {
        session,
      });
      expect(statusCode).toBe(403);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('quiz not owned by given user', () => {
      const userResponse2 = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'email2@sample.com',
          password: 'Hehe@12345',
          nameFirst: 'Brad',
          nameLast: 'Sinclair',
        }
      );
      const session2 = userResponse2.body.session;
      const { body, statusCode } = get(`/v1/admin/quiz/${quizId}/question/suggestion`, {
        session: session2,
      });
      expect(statusCode).toBe(403);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
  });
  describe('success cases', () => {
    test('generates a valid question', () => {
      const { body, statusCode } = get(`/v1/admin/quiz/${quizId}/question/suggestion`, { session });
      expect(statusCode).toBe(200);
      expect(body).toStrictEqual({ question: expect.any(String) });
      expect(body.question.length).toBeGreaterThanOrEqual(5);
      expect(body.question.length).toBeLessThanOrEqual(50);
    });
  });
});
