import { del, post } from '../helper';

describe('clear', () => {
  test('Clear resets user data, allowing re-registration with same email', () => {
    const res1 = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'maanit@gmail.com',
        password: 'Apple@123',
        nameFirst: 'Maanit',
        nameLast: 'Goyal',
      }
    );
    expect(res1.statusCode).toBe(200);
    expect(res1.body).toHaveProperty('session');
    const clearRes = del('/v1/clear', {});
    expect(clearRes.statusCode).toBe(200);
    expect(clearRes.body).toStrictEqual({});
    const res2 = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'maanit@gmail.com',
        password: 'Apple@123',
        nameFirst: 'Maanit',
        nameLast: 'Goyal',
      }
    );
    expect(res2.statusCode).toBe(200);
    expect(res2.body).toHaveProperty('session');
  });

  test('Calling clear before register allows fresh user creation', () => {
    const clearRes = del('/v1/clear', {});
    expect(clearRes.statusCode).toBe(200);
    expect(clearRes.body).toStrictEqual({});
    const registerRes = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'freshstart@gmail.com',
        password: 'CleanPass123',
        nameFirst: 'Fresh',
        nameLast: 'Start',
      }
    );
    expect(registerRes.statusCode).toBe(200);
    expect(registerRes.body).toHaveProperty('session');
  });

  test('Calling clear multiple times does not cause errors', () => {
    const res1 = del('/v1/clear', {});
    expect(res1.statusCode).toBe(200);
    expect(res1.body).toStrictEqual({});

    const res2 = del('/v1/clear', {});
    expect(res2.statusCode).toBe(200);
    expect(res2.body).toStrictEqual({});
  });

  // test('Resets users and quizzes to empty arrays', () => {
  //   const id1 = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
  //   const id2 = adminAuthRegister('maanit2@gmail.com', 'Applee@1231100', 'Maruthi', 'Goyal');

  //   adminQuizCreate(id1.userId, 'quiz1', 'created quiz1');
  //   adminQuizCreate(id2.userId, 'quiz2', 'created quiz2');

  //   expect(clear()).toStrictEqual({});
  // });

  // test('After clearing, new users and quizzes can be created', () => {
  //   adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
  //   adminAuthRegister('maanit2@gmail.com', 'Applee@1231100', 'Maruthi', 'Goyal');

  //   clear();

  //   const user3 = adminAuthRegister('newuser@gmail.com', 'NewPass@123', 'Muthal', 'Goyal');
  //   const quiz = adminQuizCreate(user3.userId, 'new quiz', 'testing quiz creation');

  //   const quizzes = adminQuizList(user3.userId);

  //   expect(quizzes).toStrictEqual({
  //     quizzes: [{ quizId: quiz.quizId, name: 'new quiz' }],
  //   });
  // });

  // test('After clearing, fetching quiz list should return empty for any user', () => {
  //   clear();

  //   const id = adminAuthRegister('testuser@gmail.com', 'Test@1234', 'Maharani', 'Goyal');

  //   expect(adminQuizList(id.userId)).toStrictEqual({ quizzes: [] });
  // });
});
