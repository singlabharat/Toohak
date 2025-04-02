import { del, post, get } from '../helper';

beforeEach(() => {
  del('/v1/clear', {});
});

/*
----------------------------
Testing for adminQuizRemove
----------------------------
*/

describe('adminQuizRemove', () => {
  // let user, quiz;
  // beforeEach(() => {
  //   user = post(
  //     '/v1/admin/auth/register',
  //     {},
  //     {
  //       email: 'brad@gmail.com',
  //       password: 'programmer@123',
  //       nameFirst: 'Brad',
  //       nameLast: 'Smith',
  //     }
  //   ).body;
  //   quiz = post(
  //     '/v1/admin/quiz',
  //     {
  //       session: user.session,
  //     },
  //     {
  //       name: 'Random quiz name',
  //       description: 'Random quiz description',
  //     }
  //   ).body;
  // });
  describe('error cases', () => {
    // test('invalid session', () => {
    //   const { body, statusCode } = del(`/v1/admin/quiz/${quiz.quizId}`, {
    //     session: '',
    //   });
    //   expect(body).toStrictEqual({ error: expect.any(String) });
    //   expect(statusCode).toBe(401);
    // });
    // test('invalid quiz id', () => {
    //   const { body, statusCode } = del(`/v1/admin/quiz/${quiz.quizId + 1}`, {
    //     session: user.session,
    //   });
    //   expect(body).toStrictEqual({ error: expect.any(String) });
    //   expect(statusCode).toBe(403);
    // });
  });
  describe('success cases', () => {
    // test('removes quiz', () => {
    //   del(`/v1/admin/quiz/${quiz.quizId}`, {
    //     session: user.session,
    //   });
    //   const { body, statusCode } = get('/v1/admin/quiz/list', {
    //     session: user.session,
    //   });
    //   expect(body).toStrictEqual({ quizzes: [] });
    //   expect(statusCode).toBe(200);
    // });
  });
});

// /*
// ----------------------------
// Testing for adminQuizList
// ----------------------------
// */

describe('adminQuizList', () => {
  describe('Successfull cases', () => {
    test('Returns empty quiz list for a user with no quizzes', () => {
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
      expect(registerRes.statusCode).toBe(200);
      const session = registerRes.body.session;
      const quizListRes = get('/v1/admin/quiz/list', { session });
      expect(quizListRes.statusCode).toBe(200);
      expect(quizListRes.body).toStrictEqual({ quizzes: [] });
    });
    // test('Provide list of all quizzes based on user id', () => {
    //   const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
    //   const quiz = adminQuizCreate(user.userId, 'First Quiz', 'This is a test description');
    //   const quiz2 = adminQuizCreate(user.userId, 'Second Quiz', 'This is the test description.');
    //   expect(adminQuizList(user.userId)).toStrictEqual({
    //     quizzes: [
    //       {
    //         quizId: quiz.quizId,
    //         name: expect.any(String),
    //       },
    //       {
    //         quizId: quiz2.quizId,
    //         name: expect.any(String),
    //       },
    //     ],
    //   });
    // });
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
      const res = get('/v1/admin/quiz/list', { session: 'abcdefgh' });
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
  let session;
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
      const longName =
        'super long quiz name that is way too long and not allowed';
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
  let user;
  beforeEach(() => {
    user = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'email@sample.com',
        password: 'Password@123',
        nameFirst: 'Bharat',
        nameLast: 'Singla',
      }
    ).body;
  });
  describe('error cases', () => {
    // test('invalid session', () => {
    //   const quiz = post(
    //     '/v1/admin/quiz',
    //     { session: user.session },
    //     {
    //       name: 'My Quiz Name',
    //       description: 'A description of my quiz',
    //     }
    //   ).body;
    //   const { body, statusCode } = get(`/v1/admin/quiz/${quiz.quizId}`, { session: '' });
    //   expect(statusCode).toBe(401);
    //   expect(body).toStrictEqual({ error: expect.any(String) });
    // });
    test('invalid quiz id', () => {
      const { body, statusCode } = get('/v1/admin/quiz/0', {
        session: user.session,
      });
      expect(statusCode).toBe(403);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
  });
  describe('success cases', () => {
    // test('gives quiz info', () => {
    //   const user1 = post(
    //     '/v1/admin/auth/register',
    //     {},
    //     {
    //       email: 'email@sample.com',
    //       password: 'Password@123',
    //       nameFirst: 'Bharat',
    //       nameLast: 'Singla',
    //     }
    //   ).body;
    //   post(
    //     '/v1/admin/auth/register',
    //     {},
    //     {
    //       email: 'email2@sample.com',
    //       password: 'Password@12345',
    //       nameFirst: 'Brad',
    //       nameLast: 'Singla',
    //     }
    //   );
    //   const quiz1 = post(
    //     '/v1/admin/quiz',
    //     { session: user1.session },
    //     {
    //       name: 'First Quiz',
    //       description: 'This is a test description',
    //     }
    //   ).body;
    //   const quiz2 = post(
    //     '/v1/admin/quiz',
    //     { session: user1.session },
    //     {
    //       name: 'Second Quiz',
    //       description: '',
    //     }
    //   ).body;
    //   const { body1, statusCode1 } = get(`/v1/admin/quiz/${quiz1.quizId}`, {
    //     session: user1.session,
    //   });
    //   expect(statusCode1).toBe(200);
    //   expect(body1).toStrictEqual({
    //     quizId: quiz1.quizId,
    //     name: 'First Quiz',
    //     timeCreated: expect.any(Number),
    //     timeLastEdited: expect.any(Number),
    //     description: 'This is a test description',
    //     numQuestions: 0,
    //     questions: [],
    //     timeLimit: 0,
    //   });
    //   const { body2, statusCode2 } = get(`/v1/admin/quiz/${quiz2.quizId}`, {
    //     session: user1.session,
    //   });
    //   expect(statusCode2).toBe(200);
    //   expect(body2).toStrictEqual({
    //     quizId: quiz2.quizId,
    //     name: 'Second Quiz',
    //     timeCreated: expect.any(Number),
    //     timeLastEdited: expect.any(Number),
    //     description: '',
    //     numQuestions: 0,
    //     questions: [],
    //     timeLimit: 0,
    //   });
    // });
  });
});

// /*
// -------------------------------
// Testing for adminQuizNameUpdate
// -------------------------------
// */

// describe('adminQuizNameUpdate', () => {
//   describe('Error cases', () => {
//     const INF = 1000000000;
//     test('invalid userId', () => {
//       const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
//       const quiz = adminQuizCreate(user.userId, 'Quiz', 'Test');
//       expect(adminQuizNameUpdate(INF, quiz.quizId, 'New Name')).toEqual({
//         error: expect.any(String),
//       });
//     });

//     test('invalid quizId', () => {
//       const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
//       adminQuizCreate(user.userId, 'Quiz', 'Test');
//       expect(adminQuizNameUpdate(user.userId, INF, 'New Name')).toEqual({
//         error: expect.any(String),
//       });
//     });

//     test('quiz not owned', () => {
//       const user1 = adminAuthRegister('email1@sample.com', 'Password@123', 'Bharat', 'Singla');
//       const user2 = adminAuthRegister('email2@sample.com', 'Password@123', 'Rahul', 'Gandhi');
//       const quiz = adminQuizCreate(user1.userId, 'Quiz', 'Test');
//       expect(adminQuizNameUpdate(user2.userId, quiz.quizId, 'New Name')).toEqual({
//         error: expect.any(String),
//       });
//     });

//     test('invalid quiz name', () => {
//       const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
//       const quiz = adminQuizCreate(user.userId, 'Quiz', 'Test');
//       expect(adminQuizNameUpdate(user.userId, quiz.quizId, 'Will-not-work!')).toEqual({
//         error: expect.any(String),
//       });
//     });

//     test('quiz name already in use', () => {
//       const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
//       adminQuizCreate(user.userId, 'Quiz', 'Test');
//       const quiz2 = adminQuizCreate(user.userId, 'Quiz 2', '');
//       expect(adminQuizNameUpdate(user.userId, quiz2.quizId, 'Quiz')).toEqual({
//         error: expect.any(String),
//       });
//     });
//   });

//   describe('Successful cases', () => {
//     test('updates quiz name', () => {
//       const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharti', 'Singlu');
//       const quiz = adminQuizCreate(user.userId, 'Quiz', 'Random description');
//       adminQuizNameUpdate(user.userId, quiz.quizId, 'New Name');
//       expect(adminQuizInfo(user.userId, quiz.quizId)).toEqual({
//         quizId: quiz.quizId,
//         name: 'New Name',
//         timeCreated: expect.any(Number),
//         timeLastEdited: expect.any(Number),
//         description: 'Random description',
//       });
//     });
//   });
// });

// /*
// ----------------------------
// Testing for adminQuizDescriptionUpdate
// ----------------------------
// */
describe('adminQuizDescriptionUpdate', () => {
  let user;
  let quiz;
  beforeEach(() => {
    user = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'email@sample.com',
        password: 'Password@123',
        nameFirst: 'Vidumini',
        nameLast: 'Malalagama',
      }
    );
    quiz = post(
      '/v1/admin/quiz',
      { session: user.session },
      {
        name: 'Quiz',
        description: 'Description',
      }
    );
  });
  describe('Successful cases', () => {
    test('updates description', () => {
      const res = put(
        `/v1/admin/quiz/${quiz.quizId}/description`,
        { session: user.session },
        {
          description: 'New Description',
        }
      );
      expect(res.statusCode).toBe(200);
      const quizInfo = get(`/v1/admin/quiz/${quiz.quizId}`, {
        session: user.session,
      });
      expect(quizInfo.statusCode).toBe(200);
      expect(quizInfo.body).toStrictEqual({
        quizId: quiz.quizId,
        name: 'Quiz',
        timeCreated: expect.any(Number),
        timeLastEdited: expect.any(Number),
        description: 'New Description',
        numQuestions: 0,
        questions: [],
        timeLimit: 0,
      });
    });
    test('updates empty string for description', () => {
      const res = put(
        `/v1/admin/quiz/${quiz.quizId}/description`,
        { session: user.session },
        {
          description: '',
        }
      );
      expect(res.statusCode).toBe(200);
      const quizInfo = get(`/v1/admin/quiz/${quiz.quizId}`, {
        session: user.session,
      });
      expect(quizInfo.statusCode).toBe(200);
      expect(quizInfo.body).toStrictEqual({
        quizId: quiz.quizId,
        name: 'Quiz',
        timeCreated: expect.any(Number),
        timeLastEdited: expect.any(Number),
        description: '',
        numQuestions: 0,
        questions: [],
        timeLimit: 0,
      });
    });
  });
  describe('Error cases', () => {
    test('Returns error for invalid session', () => {
      const invalidId = 'invalid'.repeat(100);
      const quizDescUpdateRes = put(
        `/v1/admin/quiz/${quiz.quizId}/description`,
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
        `/v1/admin/quiz/${quiz.quizId}/description`,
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
      const quizDescUpdateRes = put(
        `/v1/admin/quiz/${quiz.quizId}/description`,
        { session: user2.session },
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
        { session: user.session },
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
        `/v1/admin/quiz/${quiz.quizId}/description`,
        { session: user.session },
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

// describe('adminQuizDescriptionUpdate', () => {
//   let user;
//   let quiz;
//   beforeEach(() => {
//     user = adminAuthRegister('email@sample.com', 'Password@123', 'Vidumini', 'Malalagama');
//     quiz = adminQuizCreate(user.userId, 'Quiz', 'Description');
//   });
//   describe('Error cases', () => {
//     const invalidId = 999999;
//     const longDescription = `super long quiz description
//       aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa`;
//     test('invalid userId', () => {
//       expect(adminQuizDescriptionUpdate(invalidId, quiz.quizId, 'New Description')).toEqual({
//         error: expect.any(String),
//       });
//     });

//     test('invalid quizId', () => {
//       expect(adminQuizDescriptionUpdate(user.userId, invalidId, 'New Description')).toEqual({
//         error: expect.any(String),
//       });
//     });

//     test('quiz not owned', () => {
//       const user2 = adminAuthRegister(
//         'email2@sample.com',
//         'Password@123',
//         'not Vidumini',
//         'Malalagama'
//       );
//       expect(adminQuizDescriptionUpdate(user2.userId, quiz.quizId, 'New Description')).toEqual({
//         error: expect.any(String),
//       });
//     });

//     test('description length too long', () => {
//       expect(adminQuizDescriptionUpdate(user.userId, quiz.quizId, longDescription)).toEqual({
//         error: expect.any(String),
//       });
//     });
//   });

//   describe('Successful cases', () => {
//     test('updates quiz description', () => {
//       adminQuizDescriptionUpdate(user.userId, quiz.quizId, 'New Description');
//       expect(adminQuizInfo(user.userId, quiz.quizId)).toEqual({
//         quizId: quiz.quizId,
//         name: 'Quiz',
//         timeCreated: expect.any(Number),
//         timeLastEdited: expect.any(Number),
//         description: 'New Description',
//       });
//     });

//     test('updates quiz description with empty string', () => {
//       adminQuizDescriptionUpdate(user.userId, quiz.quizId, '');
//       expect(adminQuizInfo(user.userId, quiz.quizId)).toEqual({
//         quizId: quiz.quizId,
//         name: 'Quiz',
//         timeCreated: expect.any(Number),
//         timeLastEdited: expect.any(Number),
//         description: '',
//       });
//     });
//   });
// });
