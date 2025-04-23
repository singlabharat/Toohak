import { del, post, get, put } from './wrapper';
import { getCurrentTime } from '../helper';
beforeEach(() => {
  del('/v1/clear', {});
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
      expect(questionRes.statusCode).toStrictEqual(200);
      expect(questionRes.body).toStrictEqual({ questionId: expect.any(Number) });

      // Sample output when viewing the quiz with new question added
      const infoRes = get(`/v2/admin/quiz/${quizId}`, { session });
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
            playersCorrect: [],
            playersWrong: [],
            answerTimes: [],
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        ],
        timeLimit: 4,
        thumbnailUrl: '',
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
        `/v2/admin/quiz/${quizId}/question`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(403);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Quiz does not exist', () => {
      const questionRes = post(
        `/v2/admin/quiz/${quizId + 1}/question`,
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
      expect(questionRes.statusCode).toStrictEqual(403);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Session is empty', () => {
      const emptySession = '';
      const questionRes = post(
        `/v2/admin/quiz/${quizId}/question`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(401);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Question string too short (< 5 characters)', () => {
      const questionRes = post(
        `/v2/admin/quiz/${quizId}/question`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Question string too lonng (> 50 characters)', () => {
      const questionRes = post(
        `/v2/admin/quiz/${quizId}/question`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Question has more than 6 answers', () => {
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Question has less than 2 answers', () => {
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
            ],
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Question time limit is not positive', () => {
      const questionRes = post(
        `/v2/admin/quiz/${quizId}/question`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Points are less than 1', () => {
      const questionRes = post(
        `/v2/admin/quiz/${quizId}/question`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Points are greater than 10', () => {
      const questionRes = post(
        `/v2/admin/quiz/${quizId}/question`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Any answer string length is less than 1 character', () => {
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Any answer string length is greater than 30 characters', () => {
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Any answer strings are duplicates', () => {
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
                answer: 'Prince Charles',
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
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('No correct answers', () => {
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Quiz time limit exceeds 3 minutes', () => {
      const questionRes = post(
        `/v2/admin/quiz/${quizId}/question`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(questionRes.statusCode).toStrictEqual(400);
      expect(questionRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Thumbnail is not valid', () => {
      const questionRes = post(
        `/v2/admin/quiz/${quizId}/question`,
        { session },
        {
          questionBody: {
            question: 'Who is the Monarch of England?',
            timeLimit: 10,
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
            thumbnailUrl: 'htp:://google.com/some/image/path.jpge',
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
    questionId = ques.body.questionId;
  });

  describe('Succesful cases', () => {
    test('Succesfully updates the quiz question', () => {
      const timeNow = getCurrentTime();

      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );

      expect(update.body).toStrictEqual({});
      expect(update.statusCode).toBe(200);

      const infoRes = get(`/v2/admin/quiz/${quizId}`, { session });
      expect(infoRes.body.questions).toStrictEqual([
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
          playersCorrect: [],
          playersWrong: [],
          answerTimes: [],
          thumbnailUrl: 'http://google.com/some/image/path.jpg',
        },
      ]);

      expect(infoRes.body.timeLastEdited).toBeLessThanOrEqual(timeNow + 1);
      expect(infoRes.body.timeLastEdited).toBeGreaterThanOrEqual(timeNow);
    });
  });

  describe('Failure Cases', () => {
    test('Return error if questionId is not valid', () => {
      const invalid = questionId + 1;
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${invalid}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when question string is of invalid length', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when the question has less than 2 answers', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when the question has more than 6 answers', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when question timeLimit is not a positive number', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when the total of question timeLimits in a quiz exceeds 3 minutes', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Return error when points awarded for the question are less than 1', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Return error when points awarded for the question are greater than 10', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when length of any answer is shorter than 1 character long', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when length of any answer is greater than 30 characters long', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when answer strings are duplicates of one another', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when there are no correct answers', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when thumbnail start is wrong', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Steph Curry',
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
            thumbnailUrl: 'htp://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when thumbnail end is wrong', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Steph Curry',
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
            thumbnailUrl: 'http://google.com/some/image/path.jpge',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when thumbnail is empty', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
        { session },
        {
          questionBody: {
            question: 'Who is the greatest basketball player of all time?',
            timeLimit: 10,
            points: 3,
            answerOptions: [
              {
                answer: 'Steph Curry',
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
            thumbnailUrl: '',
          },
        }
      );
      expect(update.statusCode).toBe(400);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when session is empty', () => {
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(401);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when quiz does not exist', () => {
      const update = put(
        `/v2/admin/quiz/${quizId + 2}/question/${questionId}`,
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        }
      );
      expect(update.statusCode).toBe(403);
      expect(update.body).toStrictEqual({ error: expect.any(String) });
    });
    test('Returns error when user is not an owner of this quiz', () => {
      const user2 = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'maruthi@gmail.com',
          password: 'Apple@12345',
          nameFirst: 'Maruthi',
          nameLast: 'Goyal',
        }
      );
      const session2 = user2.body.session;
      const update = put(
        `/v2/admin/quiz/${quizId}/question/${questionId}`,
        { session: session2 },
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
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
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
    const questionRes = post(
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
      const infoRes = get(`/v2/admin/quiz/${quizId}`, { session });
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
            playersCorrect: [],
            playersWrong: [],
            answerTimes: [],
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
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
            playersCorrect: [],
            playersWrong: [],
            answerTimes: [],
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        ],
        timeLimit: 9,
        thumbnailUrl: '',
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
        `/v1/admin/quiz/${quizId}/question/${questionId}/move`,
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
  let gameId: number;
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
    questionId = questionRes.body.questionId;
    const gameResponse = post(
      `/v1/admin/quiz/${quizId}/game/start`,
      { session },
      { autoStartNum: 5 }
    );
    gameId = gameResponse.body.gameId;
  });

  describe('successful cases', () => {
    test('deletes a question from a quiz successfully', () => {
      put(`/v1/admin/quiz/${quizId}/game/${gameId}`, { session }, { action: 'END' });
      const res = del(`/v2/admin/quiz/${quizId}/question/${questionId}`, { session });
      expect(res.statusCode).toBe(200);
      expect(res.body).toStrictEqual({});

      // double check to see if the question has been deleted
      const quizInfo = get(`/v2/admin/quiz/${quizId}`, { session });
      expect(quizInfo.statusCode).toBe(200);
      expect(quizInfo.body.questions).toHaveLength(0);
    });
  });

  describe('Failure cases', () => {
    test('returns error if session is invalid', () => {
      const res = del(`/v2/admin/quiz/${quizId}/question/${questionId}`, { session: '' });
      expect(res.statusCode).toBe(401);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error if quiz does not exist', () => {
      const res = del(`/v2/admin/quiz/${quizId + 1}/question/${questionId}`, { session });
      expect(res.statusCode).toBe(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('returns error if question does not exist', () => {
      const res = del(`/v2/admin/quiz/${quizId}/question/${questionId + 1}`, { session });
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

      const res = del(`/v2/admin/quiz/${quizId}/question/${questionId}`, {
        session: secondSession,
      });
      expect(res.statusCode).toBe(403);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });
    test('returns error if game is not in end state', () => {
      const res = del(`/v2/admin/quiz/${quizId}/question/${questionId}`, { session });
      expect(res.statusCode).toBe(400);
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

/*
---------------------------------------
Testing for adminQuizQuestionTranslate
---------------------------------------
*/
describe('adminQuizQuestionTranslate', () => {
  let session: string;
  let quizId: number;
  let quesId: number;
  beforeEach(async () => {
    const userResponse = await post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'maanit@gmail.com',
        password: 'Password@123',
        nameFirst: 'Maanit',
        nameLast: 'Goyal',
      }
    );
    session = userResponse.body.session;
    const quizResponse = await post(
      '/v1/admin/quiz',
      { session },
      {
        name: 'Tech Billionaires',
        description: 'Trivia quiz event for first year uni students',
      }
    );
    quizId = quizResponse.body.quizId;
    const ques = await post(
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
          ],
          thumbnailUrl: 'http://google.com/some/image/path.jpg',
        },
      }
    );
    quesId = ques.body.questionId;
  });
  describe('error cases', () => {
    test('invalid session', () => {
      const { body, statusCode } = post(
        `/v1/admin/quiz/${quizId}/question/translate`,
        {
          session: '',
        },
        { language: 'french' }
      );
      expect(statusCode).toBe(401);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('quiz does not exist', () => {
      const { body, statusCode } = post(
        `/v1/admin/quiz/${quizId + 1}/question/translate`,
        {
          session,
        },
        { language: 'french' }
      );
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
      const { body, statusCode } = post(
        `/v1/admin/quiz/${quizId}/question/translate`,
        {
          session: session2,
        },
        { language: 'french' }
      );
      expect(statusCode).toBe(403);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('quiz is empty', () => {
      del(`/v2/admin/quiz/${quizId}/question/${quesId}`, { session });
      const { body, statusCode } = post(
        `/v1/admin/quiz/${quizId}/question/translate`,
        {
          session: session,
        },
        { language: 'french' }
      );
      expect(statusCode).toBe(400);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
    test('language is not available to be translated', () => {
      const { body, statusCode } = post(
        `/v1/admin/quiz/${quizId}/question/translate`,
        {
          session: session,
        },
        { language: 'xyz' }
      );
      expect(statusCode).toBe(400);
      expect(body).toStrictEqual({ error: expect.any(String) });
    });
  });
  describe('success case', () => {
    test('succesfully translate the questions into french', () => {
      const { body, statusCode } = post(
        `/v1/admin/quiz/${quizId}/question/translate`,
        {
          session: session,
        },
        { language: 'french' }
      );
      expect(body).toStrictEqual([
        {
          questionId: quesId,
          question: expect.any(String),
          timeLimit: 4,
          points: 5,
          answerTimes: [],
          playersCorrect: [],
          playersWrong: [],
          answerOptions: [
            {
              answerId: 0,
              answer: expect.any(String),
              colour: expect.any(String),
              correct: true,
            },
            {
              answerId: 1,
              answer: expect.any(String),
              colour: expect.any(String),
              correct: false,
            },
          ],
          thumbnailUrl: 'http://google.com/some/image/path.jpg',
        },
      ]);
      expect(statusCode).toBe(200);
    });
    test('succesfully translate the questions into spanish', () => {
      const { body, statusCode } = post(
        `/v1/admin/quiz/${quizId}/question/translate`,
        {
          session: session,
        },
        { language: 'spanish' }
      );
      expect(body).toStrictEqual([
        {
          questionId: quesId,
          question: expect.any(String),
          timeLimit: 4,
          points: 5,
          answerTimes: [],
          playersCorrect: [],
          playersWrong: [],
          answerOptions: [
            {
              answerId: 0,
              answer: expect.any(String),
              colour: expect.any(String),
              correct: true,
            },
            {
              answerId: 1,
              answer: expect.any(String),
              colour: expect.any(String),
              correct: false,
            },
          ],
          thumbnailUrl: 'http://google.com/some/image/path.jpg',
        },
      ]);
      expect(statusCode).toBe(200);
    });
    test('succesfully translate the questions into german', () => {
      const { body, statusCode } = post(
        `/v1/admin/quiz/${quizId}/question/translate`,
        {
          session: session,
        },
        { language: 'german' }
      );
      expect(body).toStrictEqual([
        {
          questionId: quesId,
          question: expect.any(String),
          timeLimit: 4,
          points: 5,
          answerTimes: [],
          playersCorrect: [],
          playersWrong: [],
          answerOptions: [
            {
              answerId: 0,
              answer: expect.any(String),
              colour: expect.any(String),
              correct: true,
            },
            {
              answerId: 1,
              answer: expect.any(String),
              colour: expect.any(String),
              correct: false,
            },
          ],
          thumbnailUrl: 'http://google.com/some/image/path.jpg',
        },
      ]);
      expect(statusCode).toBe(200);
    });
  });
});
