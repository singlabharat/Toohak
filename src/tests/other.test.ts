import { del, post, get } from '../helper';

describe('clear', () => {
  test('Clear resets user data, allowing re-registration with same email', () => {
    del('/v1/clear', {});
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
        email: 'maanit@gmail.com',
        password: 'Apple@123',
        nameFirst: 'Maanit',
        nameLast: 'Goyal',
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

  test('Resets users and quizzes to empty arrays', () => {
    const user1 = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'maanit@gmail.com',
        password: 'Apple@123',
        nameFirst: 'Maanit',
        nameLast: 'Goyal',
      }
    );
    const user2 = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'maanit2@gmail.com',
        password: 'Applee@1231100',
        nameFirst: 'Maruthi',
        nameLast: 'Goyal',
      }
    );
    post(
      '/v1/admin/quiz',
      {
        session: user1.body.session,
      },
      {
        name: 'Random quiz name',
        description: 'Random quiz description',
      }
    );
    post(
      '/v1/admin/quiz',
      {
        session: user2.body.session,
      },
      {
        name: 'Random',
        description: 'Random',
      }
    );
    const res = del('/v1/clear', {});
    expect(res.statusCode).toBe(200);
    expect(res.body).toStrictEqual({});
  });

  test('After clearing, new users and quizzes can be created', () => {
    post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'maanit@gmail.com',
        password: 'Apple@123',
        nameFirst: 'Maanit',
        nameLast: 'Goyal',
      }
    );
    post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'maanit2@gmail.com',
        password: 'Applee@1231100',
        nameFirst: 'Maruthi',
        nameLast: 'Goyal',
      }
    );
    del('/v1/clear', {});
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
    const session = user.body.session;
    const quiz = post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Quiz1',
        description: 'Random quiz description',
      }
    );
    const res = get('/v1/admin/quiz/list', { session });
    expect(res.statusCode).toBe(200);
    expect(res.body).toStrictEqual({
      quizzes: [{ quizId: quiz.body.quizId, name: 'Quiz1' }],
    });
  });

  test('After clearing, fetching quiz list should return empty for any user', () => {
    del('/v1/clear', {});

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
    const res = get('/v1/admin/quiz/list', { session: user.body.session });
    expect(res.statusCode).toBe(200);
    expect(res.body).toStrictEqual({ quizzes: [] });
  });
});
