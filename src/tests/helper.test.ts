import { adminAuthRegister } from '../auth';
import {
  isEmailValid,
  isEmailExists,
  isAuthNameValid,
  isPasswordValid,
  isPasswordCorrect,
  getUser,
  isQuizNameValid,
  getQuizFromQuizId,
  randomColor,
  isQuestionValid,
  getQuestionFromQuestionId,
  isNewPositionValid,
  // generateQuestion,
  checkThumbnail,
  userOwnsQuiz,
  isAlphaNumSpace,
  getGameFromGameId,
  isPlayerInGame,
  areQuizGamesEnded,
  hashPassword,
} from '../helper';

import { clear } from '../other';
import { adminQuizCreate, adminQuizThumbnailUpdate } from '../quiz';
import { adminQuizQuestionCreate } from '../question';
import { adminQuizGameStart, adminQuizGameStateUpdate, adminQuizGameJoin } from '../game';
import { Actions } from '../enum';

beforeEach(() => {
  clear();
});

describe('Helper Functions', () => {
  describe('isEmailValid', () => {
    describe('Successful Cases', () => {
      test('Returns true for a valid email', () => {
        expect(isEmailValid('maanit@gmail.com')).toStrictEqual(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for an invalid email', () => {
        expect(isEmailValid('maanit-gmail.com')).toStrictEqual(false);
      });
    });
  });

  describe('isEmailExists', () => {
    describe('Successful Cases', () => {
      test('Returns true for an existing email', () => {
        adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
        expect(isEmailExists('maanit@gmail.com')).toStrictEqual(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for a non-existing email', () => {
        adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
        expect(isEmailExists('maanit2@gmail.com')).toStrictEqual(false);
      });
    });
  });

  describe('isAuthNameValid', () => {
    describe('Successful Cases', () => {
      test('Returns true for a valid name', () => {
        expect(isAuthNameValid('Maanit Goyal')).toBe(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for a name with special characters', () => {
        expect(isAuthNameValid('Maanit@Goyal!')).toBe(false);
      });

      test('Returns false for a name that is too short', () => {
        expect(isAuthNameValid('M')).toBe(false);
      });

      test('Returns false for a name that is too long', () => {
        expect(isAuthNameValid('M'.repeat(25))).toBe(false);
      });

      test('Returns false for an empty name', () => {
        expect(isAuthNameValid('')).toBe(false);
      });
    });
  });

  describe('isPasswordValid', () => {
    describe('Successful Cases', () => {
      test('Returns true for a strong valid password', () => {
        expect(isPasswordValid('StrongPass1!')).toBe(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for a password less than 8 characters', () => {
        expect(isPasswordValid('Short1!')).toBe(false);
      });

      test('Returns false for a password without numbers', () => {
        expect(isPasswordValid('NoNumbers!')).toBe(false);
      });

      test('Returns false for a password without letters', () => {
        expect(isPasswordValid('12345678!')).toBe(false);
      });

      test('Returns false for an empty password', () => {
        expect(isPasswordValid('')).toBe(false);
      });
    });
  });

  describe('isPasswordCorrect', () => {
    describe('Successful Cases', () => {
      test('Returns true for a correct password-email combination', () => {
        adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
        expect(isPasswordCorrect('maanit@gmail.com', 'Apple@123')).toStrictEqual(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for an incorrect password', () => {
        adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
        expect(isPasswordCorrect('maanit@gmail.com', 'Apple@1234')).toStrictEqual(false);
      });
    });
  });

  describe('getUser', () => {
    let session: string;
    beforeEach(() => {
      const result = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
      if ('error' in result) return;
      session = result.session;
    });
    describe('Successful Cases', () => {
      test('Returns the correct user for a valid session', () => {
        const hashedPassword = expect.any(String);
        expect(getUser(session)).toStrictEqual({
          userId: 1,
          email: 'maanit@gmail.com',
          password: hashedPassword,
          nameFirst: 'Maanit',
          nameLast: 'Goyal',
          numSuccessfulLogins: 1,
          numFailedPasswordsSinceLastLogin: 0,
          ownedQuizzes: [],
          passwordsUsed: [hashedPassword],
        });
      });
    });
    describe('Failure Cases', () => {
      test('Returns undefined for an invalid session', () => {
        expect(getUser('invalidsession123')).toStrictEqual(undefined);
      });
    });
  });

  describe('isQuizNameValid', () => {
    describe('Successful Cases', () => {
      test('Returns true for a valid quiz name', () => {
        expect(isQuizNameValid('Math Quiz')).toBe(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for a quiz name with invalid characters', () => {
        expect(isQuizNameValid('Math@Quiz!')).toBe(false);
      });

      test('Returns false for a quiz name that is too short', () => {
        expect(isQuizNameValid('M')).toBe(false);
      });

      test('Returns false for a quiz name that is too long', () => {
        expect(isQuizNameValid('Q'.repeat(35))).toBe(false);
      });

      test('Returns false for an empty quiz name', () => {
        expect(isQuizNameValid('')).toBe(false);
      });
    });
  });

  describe('getQuizFromQuizId', () => {
    let session;
    let quizId: number;
    beforeEach(() => {
      session = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
      if ('error' in session) return;
      const quiz = adminQuizCreate(session.session, 'quiz1', 'quiz1');
      if ('error' in quiz) return;
      quizId = quiz.quizId;
    });

    describe('Successful Cases', () => {
      test('Returns quiz for a valid quiz ID', () => {
        expect(getQuizFromQuizId(quizId)).toStrictEqual({
          quizId: quizId,
          name: 'quiz1',
          timeCreated: expect.any(Number),
          timeLastEdited: expect.any(Number),
          description: 'quiz1',
          numQuestions: 0,
          questions: [],
          timeLimit: 0,
          thumbnailUrl: '',
        });
      });
    });

    describe('Failure Cases', () => {
      test('Returns undefined for an invalid quiz ID', () => {
        expect(getQuizFromQuizId(quizId + 1)).toBe(undefined);
      });
    });
  });

  describe('randomColor', () => {
    test('Returns an array of 3 random colors', () => {
      const result = randomColor(3);
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(3);

      result.forEach((color) => {
        expect(typeof color).toBe('string');
      });
    });

    test('Returns an array of 6 random colors', () => {
      const result = randomColor(6);
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(6);

      result.forEach((color) => {
        expect(typeof color).toBe('string');
      });
    });
  });

  describe('isQuestionValid', () => {
    let session;
    let quizId: number;
    beforeEach(() => {
      session = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
      if ('error' in session) return;
      const quiz = adminQuizCreate(session.session, 'quiz1', 'quiz1');
      if ('error' in quiz) return;
      quizId = quiz.quizId;
    });
    describe('Successful cases', () => {
      test('Returns true if the question is valid', () => {
        const question = 'What is the capital of Australia?';
        const timeLimit = 30;
        const points = 5;
        const answerOptions = [
          { answer: 'Canberra', correct: true },
          { answer: 'Sydney', correct: false },
          { answer: 'Melbourne', correct: false },
          { answer: 'Brisbane', correct: false },
        ];
        expect(isQuestionValid(quizId, question, timeLimit, points, answerOptions)).toBe(true);
      });
    });
    describe('Failure Cases', () => {
      test('Fails if question string is too short', () => {
        const question = 'Hi?';
        const timeLimit = 30;
        const points = 5;
        const answerOptions = [
          { answer: 'Yes', correct: true },
          { answer: 'No', correct: false },
        ];
        expect(isQuestionValid(quizId, question, timeLimit, points, answerOptions)).toBe(false);
      });

      test('Fails if there are more than 6 answers', () => {
        const question = 'Choose the correct number?';
        const timeLimit = 30;
        const points = 5;
        const answerOptions = [
          { answer: '1', correct: false },
          { answer: '2', correct: false },
          { answer: '3', correct: true },
          { answer: '4', correct: false },
          { answer: '5', correct: false },
          { answer: '6', correct: false },
          { answer: '7', correct: false },
        ];
        expect(isQuestionValid(quizId, question, timeLimit, points, answerOptions)).toBe(false);
      });

      test('Fails if timeLimit is not a positive number', () => {
        const question = 'What is 2 + 2?';
        const timeLimit = 0;
        const points = 3;
        const answerOptions = [
          { answer: '4', correct: true },
          { answer: '5', correct: false },
        ];
        expect(isQuestionValid(quizId, question, timeLimit, points, answerOptions)).toBe(false);
      });

      test('Fails if points are less than 1 or greater than 10', () => {
        const question = 'What is the boiling point of water?';
        const timeLimit = 30;
        const points = 11;
        const answerOptions = [
          { answer: '100°C', correct: true },
          { answer: '90°C', correct: false },
        ];
        expect(isQuestionValid(quizId, question, timeLimit, points, answerOptions)).toBe(false);
      });

      test('Fails if an answer is longer than 30 characters', () => {
        const question = 'Which of the following is true?';
        const timeLimit = 20;
        const points = 3;
        const answerOptions = [
          {
            answer: 'This answer is longer than thirty characters.',
            correct: true,
          },
          {
            answer: 'Short',
            correct: false,
          },
        ];
        expect(isQuestionValid(quizId, question, timeLimit, points, answerOptions)).toBe(false);
      });

      test('Fails if answers are duplicated', () => {
        const question = 'Pick one:';
        const timeLimit = 10;
        const points = 1;
        const answerOptions = [
          { answer: 'Same', correct: true },
          { answer: 'Same', correct: false },
        ];
        expect(isQuestionValid(quizId, question, timeLimit, points, answerOptions)).toBe(false);
      });

      test('Fails if there are no correct answers', () => {
        const question = 'Is the Earth flat?';
        const timeLimit = 15;
        const points = 2;
        const answerOptions = [
          { answer: 'Yes', correct: false },
          { answer: 'Absolutely', correct: false },
        ];
        expect(isQuestionValid(quizId, question, timeLimit, points, answerOptions)).toBe(false);
      });
    });
  });
  describe('isNewPositionValid', () => {
    let quizId: number;
    let ques2Id: number;
    beforeEach(() => {
      const user = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
      if ('error' in user) return;
      const session = user.session;
      const quiz = adminQuizCreate(session, 'Quiz1', 'Description');
      if ('error' in quiz) return;
      quizId = quiz.quizId;
      adminQuizQuestionCreate(session, quizId, {
        question: 'What is 2+2?',
        timeLimit: 4,
        points: 3,
        answerOptions: [
          { answer: '4', correct: true },
          { answer: '3', correct: false },
        ],
        thumbnailUrl: 'http://google.com/some/image/path.jpg',
      });
      const ques2 = adminQuizQuestionCreate(session, quizId, {
        question: 'What is 3+3?',
        timeLimit: 4,
        points: 3,
        answerOptions: [
          { answer: '6', correct: true },
          { answer: '3', correct: false },
        ],
        thumbnailUrl: 'http://google.com/some/image/path.jpg',
      });
      if ('error' in ques2) return;
      ques2Id = ques2.questionId;
    });
    describe('Successful cases', () => {
      test('Returns true for correct newPosition', () => {
        expect(isNewPositionValid(quizId, ques2Id, 0)).toStrictEqual(true);
      });
    });

    describe('Failure cases', () => {
      test('Returns false when quesId does not refer to a valid question within the quiz', () => {
        expect(isNewPositionValid(quizId, ques2Id + 5, 0)).toStrictEqual(false);
      });
      test('Returns false when newPosition is the position of the current question', () => {
        expect(isNewPositionValid(quizId, ques2Id, 1)).toStrictEqual(false);
      });
      test('Returns false when NewPosition is less than 0', () => {
        expect(isNewPositionValid(quizId, ques2Id, -1)).toStrictEqual(false);
      });
      test('Returns false when NewPosition is greater than number of questions', () => {
        expect(isNewPositionValid(quizId, ques2Id, 100)).toStrictEqual(false);
      });
    });
  });

  describe('checkThumbnail', () => {
    describe('Successful cases', () => {
      test('Returns true for valid thumbnail', () => {
        expect(checkThumbnail('http://google.com/some/image/path.jpg')).toBe(true);
      });
    });
    describe('Failure cases', () => {
      test('Returns false when thumbnail is invalid', () => {
        expect(checkThumbnail('htp://google.com/some/image/path.jpg')).toBe(false);
        expect(checkThumbnail('http://google.com/some/image/path.jg')).toBe(false);
      });
    });
  });

  describe('getQuestionFromQuestionId', () => {
    let quesId: number;
    let quizId: number;
    beforeEach(() => {
      const user = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
      if ('error' in user) return;
      const session = user.session;
      const quiz = adminQuizCreate(session, 'Quiz1', 'Description');
      if ('error' in quiz) return;
      quizId = quiz.quizId;
      const ques = adminQuizQuestionCreate(session, quizId, {
        question: 'What is 2+2?',
        timeLimit: 4,
        points: 3,
        answerOptions: [
          {
            answer: '4',
            correct: true,
          },
          { answer: '3', correct: false },
        ],
        thumbnailUrl: 'http://google.com/some/image/path.jpg',
      });
      if ('error' in ques) return;
      quesId = ques.questionId;
    });
    describe('Successful cases', () => {
      test('Returns question for the respective question id', () => {
        expect(getQuestionFromQuestionId(quizId, quesId)).toStrictEqual({
          questionId: quesId,
          question: 'What is 2+2?',
          timeLimit: 4,
          points: 3,
          answerOptions: [
            {
              answerId: expect.any(Number),
              answer: '4',
              correct: true,
              colour: expect.any(String),
            },
            {
              answerId: expect.any(Number),
              answer: '3',
              correct: false,
              colour: expect.any(String),
            },
          ],
          playersCorrect: [],
          playersWrong: [],
          answerTimes: [],
          thumbnailUrl: 'http://google.com/some/image/path.jpg',
        });
      });
    });

    describe('Failure cases', () => {
      test('Returns undefined for invalid question id', () => {
        expect(getQuestionFromQuestionId(quizId, quesId + 5)).toBe(undefined);
      });
    });
  });

  describe('userOwnsQuiz', () => {
    let session1: string;
    let session2: string;
    let quizId: number;
    beforeEach(() => {
      const user1 = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
      session1 = user1.session;
      const quiz = adminQuizCreate(session1, 'Quiz', 'Quiz');
      quizId = quiz.quizId;
      const user2 = adminAuthRegister('maruthi@gmail.com', 'Apple@12345', 'Maruthi', 'Goyal');
      session2 = user2.session;
    });
    describe('Successful cases', () => {
      test('Returns true if user owns quiz', () => {
        const user1 = getUser(session1);
        expect(userOwnsQuiz(user1, quizId)).toBe(true);
      });
    });
    describe('Failure cases', () => {
      test("Returns false if user doesn't own quiz", () => {
        const user2 = getUser(session2);
        expect(userOwnsQuiz(user2, quizId)).toBe(false);
      });
    });
  });

  describe('areQuizGamesEnded', () => {
    let session: string;
    let quizId: number;
    let gameId: number;
    beforeEach(() => {
      const user = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
      session = user.session;
      const quiz = adminQuizCreate(session, 'Quiz1', 'Test');
      quizId = quiz.quizId;
      adminQuizQuestionCreate(session, quizId, {
        question: 'What is 2+2?',
        timeLimit: 4,
        points: 3,
        answerOptions: [
          { answer: '4', correct: true },
          { answer: '3', correct: false },
        ],
        thumbnailUrl: 'http://google.com/some/image/path.jpg',
      });
      adminQuizThumbnailUpdate(session, quizId, 'http://google.com/some/image/path.jpg');
      const game = adminQuizGameStart(session, quizId, 2);
      gameId = game.gameId;
    });
    describe('Successful cases', () => {
      test('Returns true for all game in end state', () => {
        adminQuizGameStateUpdate(session, quizId, gameId, Actions.END);
        expect(areQuizGamesEnded(quizId)).toBe(true);
      });
    });
    describe('Failure cases', () => {
      test('Returns false when one of the game is not in END state', () => {
        expect(areQuizGamesEnded(quizId)).toBe(false);
      });
    });
  });
  //   describe('generateQuestion', () => {
  //     describe('Success cases', () => {
  //       test('Check correct return type', () => {
  //         expect(generateQuestion('Roman Mythology', 'A quiz on Roman gods')).toStrictEqual(
  //           expect.any(String)
  //         );
  //       });
  //       test('Check if question is within length limits', () => {
  //         const question = generateQuestion(
  //           'Space Exploration',
  //           'A quiz on space missions and astronauts'
  //         );
  //         expect(question.length).toBeGreaterThanOrEqual(5);
  //         expect(question.length).toBeLessThanOrEqual(50);
  //       });
  //     });
  //   });

  describe('isAlphaNumSpace', () => {
    describe('Success Cases', () => {
      test('Only Letters', () => {
        expect(isAlphaNumSpace('Franz')).toStrictEqual(true);
      });

      test('Only Numbers', () => {
        expect(isAlphaNumSpace('01234')).toStrictEqual(true);
      });

      test('Letters, Numbers, and Spaces', () => {
        expect(isAlphaNumSpace('Fr4nz G0seco')).toStrictEqual(true);
      });
    });

    describe('Failure Cases', () => {
      test('Empty string', () => {
        expect(isAlphaNumSpace('')).toStrictEqual(false);
      });

      test('Contains special characters', () => {
        expect(isAlphaNumSpace('Fr$nz #1')).toStrictEqual(false);
      });
    });
  });

  describe('getGameFromGameId', () => {
    let session: string;
    let quizId: number;
    let questionId: number;
    let gameId: number;
    beforeEach(() => {
      const user = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
      session = user.session;
      const quiz = adminQuizCreate(session, 'Quiz', 'Description');
      quizId = quiz.quizId;
      const question = adminQuizQuestionCreate(session, quizId, {
        question: 'Who is the Monarch of England?',
        timeLimit: 4,
        points: 5,
        answerOptions: [
          { answer: 'Prince Charles', correct: true },
          { answer: 'Queen Elizabeth', correct: false },
          { answer: 'Prince William', correct: false },
        ],
        thumbnailUrl: 'http://google.com/some/image/path.jpg',
      });
      questionId = question.questionId;
      adminQuizThumbnailUpdate(session, quizId, 'http://google.com/some/image/path.jpg');
      const game = adminQuizGameStart(session, quizId, 5);
      gameId = game.gameId;
    });

    describe('Successful Case', () => {
      test('Successfully retrieves game from gameId', () => {
        expect(getGameFromGameId(gameId)).toStrictEqual({
          gameId: gameId,
          state: 'LOBBY',
          atQuestion: 0,
          players: [],
          music: 'Off',
          autoStartNum: 5,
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
                playersCorrect: [],
                playersWrong: [],
                answerTimes: [],
              },
            ],
            timeLimit: 4,
            thumbnailUrl: 'http://google.com/some/image/path.jpg',
          },
        });
      });
    });

    describe('Failure case', () => {
      describe('Invalid gameId', () => {
        expect(getGameFromGameId(gameId + 1)).toStrictEqual(undefined);
      });
    });
  });

  describe('isPlayerInGame', () => {
    let session: string;
    let quizId: number;
    let gameId: number;
    beforeEach(() => {
      const user = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
      session = user.session;
      const quiz = adminQuizCreate(session, 'Quiz', 'Description');
      quizId = quiz.quizId;
      adminQuizQuestionCreate(session, quizId, {
        question: 'Who is the Monarch of England?',
        timeLimit: 4,
        points: 5,
        answerOptions: [
          { answer: 'Prince Charles', correct: true },
          { answer: 'Queen Elizabeth', correct: false },
          { answer: 'Prince William', correct: false },
        ],
        thumbnailUrl: 'http://google.com/some/image/path.jpg',
      });
      adminQuizThumbnailUpdate(session, quizId, 'http://google.com/some/image/path.jpg');
      const game = adminQuizGameStart(session, quizId, 5);
      gameId = game.gameId;
      adminQuizGameJoin('Franz', gameId);
    });

    describe('Success Case', () => {
      test('Player in game', () => {
        expect(isPlayerInGame('Franz', gameId)).toStrictEqual(true);
      });
    });

    describe('Failure Case', () => {
      test('Player not in game', () => {
        expect(isPlayerInGame('LeBron', gameId)).toStrictEqual(false);
      });
    });
  });
});

describe('hashPassword', () => {
  describe('successful Cases', () => {
    test('returns the same hash for the same input', () => {
      const password = 'Password@123';
      const hash1 = hashPassword(password);
      const hash2 = hashPassword(password);
      expect(hash1).toBe(hash2);
    });

    test('returns different hashes for different inputs', () => {
      const hash1 = hashPassword('Password@123');
      const hash2 = hashPassword('AnotherPassword@1234');
      expect(hash1).not.toBe(hash2);
    });

    test('handles empty string input', () => {
      const hash = hashPassword('');
      expect(typeof hash).toBe('string');
      expect(hash.length).toBeGreaterThan(0);
    });

    test('hashes are not plain-text passwords', () => {
      const password = 'Password@123';
      const hash = hashPassword(password);
      expect(hash).not.toBe(password);
    });
  });

  describe('failure Cases', () => {
    test('does not produce hash collisions', () => {
      const hash1 = hashPassword('Password@123');
      const hash2 = hashPassword('AnotherPassword@1234');
      expect(hash1).not.toBe(hash2);
    });
  });
});
