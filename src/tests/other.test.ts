import { del, post, get } from './wrapper';

describe('clear', () => {
  test('Clear resets user data, allowing re-registration with same email', () => {
    del('/v1/clear', {});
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
    const clearRes = del('/v1/clear', {});
    expect(clearRes.statusCode).toBe(200);
    expect(clearRes.body).toStrictEqual({});
    const res = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'maanit@gmail.com',
        password: 'Apple@123',
        nameFirst: 'Maanit',
        nameLast: 'Goyal',
      }
    );
    expect(res.statusCode).toBe(200);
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
    del('/v1/clear', {});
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
    del('/v1/clear', {});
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
    expect(res.body).toStrictEqual({ quizzes: [] });
  });
});

describe('changeMusicStatus', () => {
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
  });
  describe('Successful cases', () => {
    test('Succesfully changes the status of music from off to on', () => {
      const res = post(
        `/v1/change/music/status/${gameId}`,
        {},
        {
          music: 'On',
        }
      );
      expect(res.statusCode).toBe(200);
      expect(res.body).toStrictEqual({
        gameId: gameId,
        music: 'On',
      });
    });
    test('Successfully changeds the status of music from on to off', () => {
      post(
        `/v1/change/music/status/${gameId}`,
        {},
        {
          music: 'On',
        }
      );
      const res = post(
        `/v1/change/music/status/${gameId}`,
        {},
        {
          music: 'Off',
        }
      );
      expect(res.statusCode).toBe(200);
      expect(res.body).toStrictEqual({
        gameId: gameId,
        music: 'Off',
      });
    });
  });
  describe('Failure Cases', () => {
    test("Game id doesn't exists", () => {
      const res = post(
        `/v1/change/music/status/${gameId + 1}`,
        {},
        {
          music: 'On',
        }
      );
      expect(res.statusCode).toBe(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Music status is already the one that is provided in input', () => {
      const res = post(
        `/v1/change/music/status/${gameId}`,
        {},
        {
          music: 'Off',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Input is something other than on/off', () => {
      const res = post(
        `/v1/change/music/status/${gameId}`,
        {},
        {
          music: 'Fan',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});
