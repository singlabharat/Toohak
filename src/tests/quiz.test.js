// import {
//   adminQuizCreate,
//   adminQuizRemove,
//   adminQuizList,
//   adminQuizInfo,
//   adminQuizNameUpdate,
//   adminQuizDescriptionUpdate,
// } from '../quiz';

import { del, post, get } from '../helper';

beforeEach(() => {
  del('/v1/clear', {});
});

// /*
// ----------------------------
// Testing for adminQuizRemove
// ----------------------------
// */

// describe('adminQuizRemove', () => {
//   describe('error cases', () => {
//     const INF = 1000000000;
//     test('invalid user id', () => {
//       expect(adminQuizRemove(INF, 1)).toEqual({ error: expect.any(String) });
//     });
//     test('invalid quiz id', () => {
//       expect(adminQuizRemove(1, INF)).toEqual({ error: expect.any(String) });
//     });
//   });
//   describe('success cases', () => {
//     test('removes quiz', () => {
//       const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
//       const quiz = adminQuizCreate(user.userId, 'First Quiz', 'This is a test description');
//       adminQuizRemove(user.userId, quiz.quizId);
//       expect(adminQuizList(user.userId)).toEqual({ quizzes: [] });
//     });
//   });
// });

// /*
// ----------------------------
// Testing for adminQuizList
// ----------------------------
// */

describe('adminQuizList', () => {
  describe('Successfull cases', () => {
    test('Returns empty quiz list for a user with no quizzes', () => {
      const registerRes = post('/v1/admin/auth/register', {
        email: 'maanit@example.com',
        password: 'Apple@123',
        nameFirst: 'Maanit',
        nameLast: 'Goyal',
      });
      expect(registerRes.statusCode).toBe(200);
      const sessionId = registerRes.body.sessionId;
      const quizListRes = get('/v1/admin/quiz/list', { sessionId });
      expect(quizListRes.statusCode).toBe(200);
      expect(quizListRes.body).toStrictEqual({ quizzes: [] });
    });
  //   test('Provide list of all quizzes based on user id', () => {
  //     const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
  //     const quiz = adminQuizCreate(user.userId, 'First Quiz', 'This is a test description');
  //     const quiz2 = adminQuizCreate(user.userId, 'Second Quiz', 'This is the test description.');
  //     expect(adminQuizList(user.userId)).toStrictEqual({
  //       quizzes: [
  //         {
  //           quizId: quiz.quizId,
  //           name: expect.any(String),
  //         },
  //         {
  //           quizId: quiz2.quizId,
  //           name: expect.any(String),
  //         },
  //       ],
  //     });
  //   });
  });
  describe('Failure cases', () => {
    test('Return error for invalid sessionId', () => {
      post('/v1/admin/auth/register', {
        email: 'mgoyal@gmail.com',
        password: 'Apple@12345',
        nameFirst: 'Maanit',
        nameLast: 'Goyal',
      });
      const res = get('/v1/admin/quiz/list', { sessionId: 'abcdefgh' });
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
  let sessionId;
  beforeEach(() => {
    const res = post('/v1/admin/auth/register', {
      email: 'email@sample.com',
      password: 'Password@123',
      nameFirst: 'Vidumini',
      nameLast: 'Malalagama',
    });
    sessionId = res.body.sessionId;
  });
  describe('Successful cases', () => {
    test('Returns quizId when a quiz is successfully created', () => {
      const quizCreateRes = post('/v1/admin/quiz', {
        sessionId,
        name: 'Quiz',
        description: 'Description',
      });
      expect(quizCreateRes.statusCode).toBe(200);
      expect(quizCreateRes.body).toStrictEqual({ quizId: expect.any(Number) });
    });
    test('Returns quizId when a quiz is created with empty description', () => {
      const quizCreateRes = post('/v1/admin/quiz', {
        sessionId,
        name: 'Quiz',
        description: '',
      });
      expect(quizCreateRes.statusCode).toBe(200);
      expect(quizCreateRes.body).toStrictEqual({ quizId: expect.any(Number) });
    });
  });
  describe('Failure cases', () => {
    test('Returns error for invalid sessionId', () => {
      const invalidId = '99999999';
      const quizCreateRes = post('/v1/admin/quiz', {
        invalidId,
        name: 'Quiz',
        description: 'Description',
      });
      expect(quizCreateRes.statusCode).toBe(401);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error for empty sessionId', () => {
      const emptyId = '';
      const quizCreateRes = post('/v1/admin/quiz', {
        emptyId,
        name: 'Quiz',
        description: 'Description',
      });
      expect(quizCreateRes.statusCode).toBe(401);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error for invalid quiz name', () => {
      const invalidName = 'badName$$';
      const quizCreateRes = post('/v1/admin/quiz', {
        sessionId,
        name: invalidName,
        description: 'Description',
      });
      expect(quizCreateRes.statusCode).toBe(400);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error for short quiz name', () => {
      const shortName = 'no';
      const quizCreateRes = post('/v1/admin/quiz', {
        sessionId,
        name: shortName,
        description: 'Description',
      });
      expect(quizCreateRes.statusCode).toBe(400);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error for long quiz name', () => {
      const longName = 'super long quiz name that is way too long and not allowed';
      const quizCreateRes = post('/v1/admin/quiz', {
        sessionId,
        name: longName,
        description: 'Description',
      });
      expect(quizCreateRes.statusCode).toBe(400);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error for long quiz description', () => {
      const longDescription = `super long quiz description 
      aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa`;
      const quizCreateRes = post('/v1/admin/quiz', {
        sessionId,
        name: 'Quiz',
        description: longDescription,
      });
      expect(quizCreateRes.statusCode).toBe(400);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error for quiz name already in-use', () => {
      post('/v1/admin/quiz', {
        sessionId,
        name: 'Quiz',
        description: 'Description',
      });
      const quizCreateRes = post('/v1/admin/quiz', {
        sessionId,
        name: 'Quiz',
        description: 'duplicate name',
      });
      expect(quizCreateRes.statusCode).toBe(400);
      expect(quizCreateRes.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

// /*
// ----------------------------
// Testing for adminQuizInfo
// ----------------------------
// */

// describe('adminQuizInfo', () => {
//   describe('error cases', () => {
//     const INF = 1000000000;
//     test('invalid user id', () => {
//       expect(adminQuizInfo(INF, 1)).toEqual({ error: expect.any(String) });
//     });
//     test('invalid quiz id', () => {
//       const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
//       expect(adminQuizInfo(user.userId, INF)).toEqual({ error: expect.any(String) });
//     });
//   });

//   describe('success cases', () => {
//     test('gives quiz info', () => {
//       const user1 = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
//       adminAuthRegister('email2@sample.com', 'Password@12345', 'Brad', 'Singla');
//       const quiz1 = adminQuizCreate(user1.userId, 'First Quiz', 'This is a test description');
//       const quiz2 = adminQuizCreate(user1.userId, 'Second Quiz', '');

//       expect(adminQuizInfo(user1.userId, quiz1.quizId)).toEqual({
//         quizId: quiz1.quizId,
//         name: 'First Quiz',
//         timeCreated: expect.any(Number),
//         timeLastEdited: expect.any(Number),
//         description: 'This is a test description',
//       });

//       expect(adminQuizInfo(user1.userId, quiz2.quizId)).toEqual({
//         quizId: quiz2.quizId,
//         name: 'Second Quiz',
//         timeCreated: expect.any(Number),
//         timeLastEdited: expect.any(Number),
//         description: '',
//       });
//     });
//   });
// });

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
