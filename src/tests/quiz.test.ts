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
      const { body, statusCode } = get(`/v2/admin/quiz/${quizId}`, { session: '' });
      expect(statusCode).toBe(401);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('invalid quiz id', () => {
      const { body, statusCode } = get(`/v2/admin/quiz/${quizId + 1}`, { session });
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
      put(
        `/v1/admin/quiz/${quizId1}/thumbnail`,
        { session },
        {
          thumbnailUrl: 'http://google.com/some/image/path.jpg'
        }
      );
      const quizResponse2 = post(
        '/v1/admin/quiz',
        { session: session2 },
        {
          name: 'Second Quiz',
          description: '',
        }
      );
      const quizId2 = quizResponse2.body.quizId;
      const res1 = get(`/v2/admin/quiz/${quizId1}`, { session });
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
        thumbnailUrl: 'http://google.com/some/image/path.jpg',
      });
      const res2 = get(`/v2/admin/quiz/${quizId2}`, { session: session2 });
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
        thumbnailUrl: '',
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
    test('updates quiz name', () => {
      // Checking if update response within 1-second time window
      const timeNow = getCurrentTime();

      put(`/v1/admin/quiz/${quizId}/name`, { session }, { name: 'New Name' });
      const { body, statusCode } = get(`/v2/admin/quiz/${quizId}`, { session });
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
        thumbnailUrl: '',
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

      // checking that the new owner owns the quiz
      // logging in first
      const newOwnerSession = post(
        '/v1/admin/auth/login',
        {},
        {
          email: 'janedoe@gmail.com',
          password: 'AnotherPassword@1234',
        }
      ).body.session;

      const quizInfo = get(`/v2/admin/quiz/${quizId}`, { session: newOwnerSession });
      expect(quizInfo.statusCode).toBe(200);
      expect(quizInfo.body).toStrictEqual({
        quizId,
        name: 'quizTest',
        timeCreated: expect.any(Number),
        timeLastEdited: expect.any(Number),
        description: 'this is a quiz used for testing adminQuizTransfer',
        numQuestions: 0,
        questions: [],
        timeLimit: 0,
        thumbnailUrl: '',
      });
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

// --------------------------------------
// Testing for adminQuizThumbnailUpdate
// --------------------------------------
describe('adminQuizThumbnailUpdate', () => {
  let session: string;
  let quizId: number;
  beforeEach(() => {
    const user = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'maanit@gmail.com',
        password: 'Apple@123',
        nameFirst: 'Maanit',
        nameLast: 'Goyal',
      }
    );
    session = user.body.session;
    const quiz = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Australia',
        description: 'Quiz about Australia.',
      }
    );
    quizId = quiz.body.quizId;
  });
  describe('Successful cases', () => {
    test('Succesfully updates the thumbnail of the quiz.', () => {
      const timeNow = getCurrentTime();
      const res = put(
        `/v1/admin/quiz/${quizId}/thumbnail`,
        { session },
        {
          thumbnailUrl: 'http://google.com/some/image/path.jpg'
        }
      );
      expect(res.body).toStrictEqual({});
      expect(res.statusCode).toStrictEqual(200);

      const quizInfo = get(
        `/v2/admin/quiz/${quizId}`,
        { session }
      );
      expect(quizInfo.body.thumbnailUrl).toStrictEqual('http://google.com/some/image/path.jpg');
      expect(quizInfo.body.timeLastEdited).toBeLessThanOrEqual(timeNow + 1);
      expect(quizInfo.body.timeLastEdited).toBeGreaterThanOrEqual(timeNow);
    });
  });
  describe('Failure cases', () => {
    test('Returns error when thumbnailUrl does not end with jpg, jpeg, png', () => {
      const res = put(
        `/v1/admin/quiz/${quizId}/thumbnail`,
        { session },
        {
          thumbnailUrl: 'http://google.com/some/image/path.balle'
        }
      );
      expect(res.body).toStrictEqual({ error: expect.any(String) });
      expect(res.statusCode).toStrictEqual(400);
    });
    test('Returns error when thumbnailUrl does not begin with http:// or https://', () => {
      const res = put(
        `/v1/admin/quiz/${quizId}/thumbnail`,
        { session },
        {
          thumbnailUrl: 'htp://google.com/some/image/path.jpg'
        }
      );
      expect(res.body).toStrictEqual({ error: expect.any(String) });
      expect(res.statusCode).toStrictEqual(400);
    });
    test('Returns error when session is empty', () => {
      const res = put(
        `/v1/admin/quiz/${quizId}/thumbnail`,
        { session: '' },
        {
          thumbnailUrl: 'http://google.com/some/image/path.jpg'
        }
      );
      expect(res.body).toStrictEqual({ error: expect.any(String) });
      expect(res.statusCode).toStrictEqual(401);
    });
    test('Returns error when quizId is not valid', () => {
      const res = put(
        `/v1/admin/quiz/${quizId + 1}/thumbnail`,
        { session },
        {
          thumbnailUrl: 'http://google.com/some/image/path.jpg'
        }
      );
      expect(res.body).toStrictEqual({ error: expect.any(String) });
      expect(res.statusCode).toStrictEqual(403);
    });
  });
});

// --------------------------------------
// Testing for adminQuizGameStart
// --------------------------------------

describe('adminQuizGameStart', () => {
  let session: string;
  let quizId: number;

  beforeEach(() => {
    del('/v1/clear', {});

    // setting up a new user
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
        name: 'new quiz',
        description: 'this is a quiz description for new quiz',
      }
    );
    quizId = quizResponse.body.quizId;

    // creating a new question for our new quiz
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
          thumbnailUrl: 'http://google.com/some/image/path.jpg',
        },
      }
    );
  });

  describe('success cases', () => {
    test('successfully begins a new game', () => {
      const res = post(`/v1/admin/quiz/${quizId}/game/start`, { session }, { autoStartNum: 5 });
      expect(res.statusCode).toBe(200);
      expect(res.body).toStrictEqual({ gameId: expect.any(Number) });
    });
  });

  describe('failure cases', () => {
    test('returns an error for an invalid session', () => {
      const res = post(`/v1/admin/quiz/${quizId}/game/start`, { session: '' }, { autoStartNum: 5 });
      expect(res.statusCode).toBe(401);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns an error if the quiz does not exist', () => {
      const res = post(`/v1/admin/quiz/${quizId + 1}/game/start`, { session }, { autoStartNum: 5 });
      expect(res.statusCode).toBe(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns an error if the user does not own the quiz', () => {
      const secondUserResponse = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'anotheremail@gmail.com',
          password: 'Password@123',
          nameFirst: 'another',
          nameLast: 'user',
        }
      );
      const secondSession = secondUserResponse.body.session;

      const res = post(`/v1/admin/quiz/${quizId}/game/start`, { session: secondSession },
        { autoStartNum: 5 });
      expect(res.statusCode).toBe(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns an error if the quiz does not have any questions', () => {
      const emptyQuizResponse = post(
        '/v1/admin/quiz',
        { session },
        {
          name: 'empty Quiz',
          description: 'no questions in this quiz',
        }
      );
      const emptyQuizId = emptyQuizResponse.body.quizId;

      const res = post(`/v1/admin/quiz/${emptyQuizId}/game/start`, { session },
        { autoStartNum: 5 });
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error if autoStartNum is greater than 50', () => {
      const res = post(`/v1/admin/quiz/${quizId}/game/start`, { session }, { autoStartNum: 51 });
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns an error if there are already 10 active games', () => {
      for (let i = 0; i < 10; i++) {
        post(`/v1/admin/quiz/${quizId}/game/start`, { session }, { autoStartNum: 5 });
      }

      const res = post(`/v1/admin/quiz/${quizId}/game/start`, { session }, { autoStartNum: 5 });
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

// --------------------------------------
// Testing for adminQuizGameStateUpdate
// --------------------------------------
describe('adminQuizGameStateUpdate', () => {
  let session: string;
  let quizId: number;
  let gameId: number;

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

    const gameResponse = post(`/v1/admin/quiz/${quizId}/game/start`, { session },
      { autoStartNum: 5 });
    gameId = gameResponse.body.gameId;
  });

  describe('Success cases', () => {
    test('NEXT_QUESTION transitions from LOBBY to QUESTION_COUNTDOWN', () => {
      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session },
        { action: 'NEXT_QUESTION' });
      expect(res.statusCode).toStrictEqual(200);
      expect(res.body).toStrictEqual({});

      const gameInfo = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
      expect(gameInfo.body.state).toBe('QUESTION_COUNTDOWN');
    });

    test('SKIP_COUNTDOWN transitions from QUESTION_COUNTDOWN to QUESTION_OPEN', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });

      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session },
        { action: 'SKIP_COUNTDOWN' });
      expect(res.statusCode).toStrictEqual(200);
      expect(res.body).toStrictEqual({});

      const gameInfo = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
      expect(gameInfo.body.state).toBe('QUESTION_OPEN');
    });

    test('GO_TO_ANSWER transitions from QUESTION_OPEN to ANSWER_SHOW', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });

      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session },
        { action: 'GO_TO_ANSWER' });
      expect(res.statusCode).toStrictEqual(200);
      expect(res.body).toStrictEqual({});

      const gameInfo = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
      expect(gameInfo.body.state).toBe('ANSWER_SHOW');
    });

    test('GO_TO_FINAL_RESULTS transitions from ANSWER_SHOW to FINAL_RESULTS', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'GO_TO_ANSWER' });

      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session },
        { action: 'GO_TO_FINAL_RESULTS' });
      expect(res.statusCode).toStrictEqual(200);
      expect(res.body).toStrictEqual({});

      const gameInfo = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
      expect(gameInfo.body.state).toBe('FINAL_RESULTS');
    });

    test('END transitions from any state to END', () => {
      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'END' });
      expect(res.statusCode).toStrictEqual(200);
      expect(res.body).toStrictEqual({});

      const gameInfo = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
      expect(gameInfo.body.state).toBe('END');
    });

    test('END clears all timers and transitions to END state', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
    
      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'END' });
      expect(res.statusCode).toStrictEqual(200);
    
      const gameInfo = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
      expect(gameInfo.body.state).toBe('END');
    
      expect(gameInfo.body.countdownTimer).toBeNull();
      expect(gameInfo.body.questionOpenTimer).toBeNull();
    });

    test('NEXT_QUESTION transitions to QUESTION_COUNTDOWN, then QUESTION_OPEN after 3 seconds',
      async () => {
        const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session },
          { action: 'NEXT_QUESTION' });
        expect(res.statusCode).toStrictEqual(200);

        let gameInfo = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
        expect(gameInfo.body.state).toBe('QUESTION_COUNTDOWN');
        await new Promise((resolve) => setTimeout(resolve, 3000));

        gameInfo = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
        expect(gameInfo.body.state).toBe('QUESTION_OPEN');
    });

    test('QUESTION_OPEN transitions to QUESTION_CLOSE after timeLimit', async () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
      
      let gameInfo = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
      expect(gameInfo.body.state).toBe('QUESTION_OPEN');
      
      const timeLimit = gameInfo.body.metadata.questions[gameInfo.body.atQuestion - 1].timeLimit;
      await new Promise((resolve) => setTimeout(resolve, timeLimit * 1000));
      
      gameInfo = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
      expect(gameInfo.body.state).toBe('QUESTION_CLOSE');
    });

    test('SKIP_COUNTDOWN transitions to QUESTION_OPEN immediately', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });

      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session },
        { action: 'SKIP_COUNTDOWN' });
      expect(res.statusCode).toStrictEqual(200);

      const gameInfo = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
      expect(gameInfo.body.state).toBe('QUESTION_OPEN');
    });
  });

  describe('Failure cases', () => {
    test('returns error for invalid session', () => {
      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session: '' },
        { action: 'NEXT_QUESTION' });
      expect(res.statusCode).toStrictEqual(401);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error if quiz does not exist', () => {
      const res = put(`/v1/admin/quiz/${quizId + 1}/game/${gameId}`, { session },
        { action: 'NEXT_QUESTION' });
      expect(res.statusCode).toStrictEqual(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error when user is not the owner of the quiz', () => {
      const secondUserResponse = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'anotheruser@example.com',
          password: 'Password@1234',
          nameFirst: 'Another',
          nameLast: 'User',
        }
      );
      const secondSession = secondUserResponse.body.session;
      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session: secondSession },
        { action: 'NEXT_QUESTION' });
      expect(res.statusCode).toStrictEqual(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error for invalid gameId', () => {
      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId + 1}`, { session },
        { action: 'NEXT_QUESTION' });
      expect(res.statusCode).toStrictEqual(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error for invalid action', () => {
      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session },
        { action: 'INVALID_ACTION' });
      expect(res.statusCode).toStrictEqual(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error when state transition is not possible from a particular state', () => {
      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session },
        { action: 'SKIP_COUNTDOWN' });
      expect(res.statusCode).toStrictEqual(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error for NEXT_QUESTION when no more questions are available', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'NEXT_QUESTION' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'SKIP_COUNTDOWN' });
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'GO_TO_ANSWER' });

      const res = put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session },
        { action: 'NEXT_QUESTION' });
      expect(res.statusCode).toStrictEqual(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });

      const gameInfo = get(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session });
      expect(gameInfo.body.state).toBe('ANSWER_SHOW');
    });
  });
});
