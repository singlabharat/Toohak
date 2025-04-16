import { del, post, get, put, getCurrentTime } from '../helper';

beforeEach(() => {
  del('/v1/clear', {});
});

// --------------------------------------
// Testing for adminQuizGameStatus
// --------------------------------------

describe('adminQuizGameStatus', () => {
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
    post(
      `/v2/admin/quiz/${quizId}/question`,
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
          thumbnailUrl: 'http://google.com/some/image/path.jpg',
        },
      }
    );
    const gameRes = post(`/v1/admin/quiz/${quizId}/game/start`, { session }, { autoStartNum: 5 });
    gameId = gameRes.body.gameId;
  });
  describe('Success Case', () => {
    test('Successfully Retrieves Status of a Particular game', () => {});
  });
});
