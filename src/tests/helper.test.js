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
  // isQuestionValid,
  // isNewPositionValid,
  // getQuestionFromQuestionId,
} from '../helper';
import { clear } from '../other';
import { adminQuizCreate } from '../quiz';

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
    let session;
    beforeEach(() => {
      const result = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
      session = result.session;
    });
    describe('Successful Cases', () => {
      test('Returns the correct user for a valid session', () => {
        expect(getUser(session)).toStrictEqual({
          userId: 1,
          email: 'maanit@gmail.com',
          password: 'Apple@123',
          nameFirst: 'Maanit',
          nameLast: 'Goyal',
          numSuccessfulLogins: 1,
          numFailedPasswordsSinceLastLogin: 0,
          ownedQuizzes: [],
          passwordsUsed: ['Apple@123'],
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
    let quiz;
    beforeEach(() => {
      session = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal');
      quiz = adminQuizCreate(session.session, 'quiz1', 'quiz1');
    });

    describe('Successful Cases', () => {
      test('Returns quiz for a valid quiz ID', () => {
        expect(getQuizFromQuizId(quiz.quizId)).toStrictEqual({
          quizId: quiz.quizId,
          name: 'quiz1',
          timeCreated: expect.any(Number),
          timeLastEdited: expect.any(Number),
          description: 'quiz1',
          numQuestions: 0,
          questions: [],
          timeLimit: 0
        });
      });
    });

    describe('Failure Cases', () => {
      test('Returns undefined for an invalid quiz ID', () => {
        expect(getQuizFromQuizId(quiz.quizId + 1)).toBe(undefined);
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

  // describe('isQuestionValid', () => {
  //   let color;
  //   beforeEach(() => {
  //     color = randomColor();
  //   });
  //   describe('Successful cases', () => {
  //     test('Returns true if the question is valid', () => {
  //       const validQuestion = {
  //         question: 'What is the capital of Australia?',
  //         timeLimit: 30,
  //         points: 5,
  //         answerOptions: [
  //           { answerId: 1, answer: 'Canberra', colour: color[0], correct: true },
  //           { answerId: 2, answer: 'Sydney', colour: color[1], correct: false },
  //           { answerId: 3, answer: 'Melbourne', colour: color[2], correct: false },
  //           { answerId: 4, answer: 'Brisbane', colour: color[3], correct: false },
  //         ],
  //       };
  //       expect(isQuestionValid(validQuestion)).toBe(true);
  //     });
  //   });

  //   describe('Failure Cases', () => {
  //     test('Fails if question string is too short', () => {
  //       const invalidQuestion = {
  //         question: 'Hi?',
  //         timeLimit: 30,
  //         points: 5,
  //         answerOptions: [
  //           { answerId: 1, answer: 'Yes', colour: color[0], correct: true },
  //           { answerId: 2, answer: 'No', colour: color[1], correct: false },
  //         ],
  //       };
  //       expect(isQuestionValid(invalidQuestion)).toBe(false);
  //     });
  //     test('Fails if there are more than 6 answers', () => {
  //       const invalidQuestion = {
  //         question: 'Choose the correct number?',
  //         timeLimit: 30,
  //         points: 5,
  //         answerOptions: [
  //           { answerId: 1, answer: '1', colour: color[0], correct: false },
  //           { answerId: 2, answer: '2', colour: color[1], correct: false },
  //           { answerId: 3, answer: '3', colour: color[2], correct: true },
  //           { answerId: 4, answer: '4', colour: color[3], correct: false },
  //           { answerId: 5, answer: '5', colour: color[0], correct: false },
  //           { answerId: 6, answer: '6', colour: color[1], correct: false },
  //           { answerId: 7, answer: '7', colour: color[2], correct: false },
  //         ],
  //       };
  //       expect(isQuestionValid(invalidQuestion)).toBe(false);
  //     });
  //     test('Fails if timeLimit is not a positive number', () => {
  //       const invalidQuestion = {
  //         question: 'What is 2 + 2?',
  //         timeLimit: 0,
  //         points: 3,
  //         answerOptions: [
  //           { answerId: 1, answer: '4', colour: color[0], correct: true },
  //           { answerId: 2, answer: '5', colour: color[1], correct: false },
  //         ],
  //       };
  //       expect(isQuestionValid(invalidQuestion)).toBe(false);
  //     });
  //     test('Fails if points are less than 1 or greater than 10', () => {
  //       const invalidQuestion = {
  //         question: 'What is the boiling point of water?',
  //         timeLimit: 30,
  //         points: 11,
  //         answerOptions: [
  //           { answerId: 1, answer: '100°C', colour: color[0], correct: true },
  //           { answerId: 2, answer: '90°C', colour: color[1], correct: false },
  //         ],
  //       };
  //       expect(isQuestionValid(invalidQuestion)).toBe(false);
  //     });
  //     test('Fails if an answer is longer than 30 characters', () => {
  //       const invalidQuestion = {
  //         question: 'Which of the following is true?',
  //         timeLimit: 20,
  //         points: 3,
  //         answerOptions: [
  //           {
  //             answerId: 1,
  //             answer: 'This answer is longer than thirty characters.',
  //             colour: color[0],
  //             correct: true,
  //           },
  //           {
  //             answerId: 2,
  //             answer: 'Short',
  //             colour: color[1],
  //             correct: false,
  //           },
  //         ],
  //       };
  //       expect(isQuestionValid(invalidQuestion)).toBe(false);
  //     });
  //     test('Fails if answers are duplicated', () => {
  //       const invalidQuestion = {
  //         question: 'Pick one:',
  //         timeLimit: 10,
  //         points: 1,
  //         answerOptions: [
  //           { answerId: 1, answer: 'Same', colour: color[0], correct: true },
  //           { answerId: 2, answer: 'Same', colour: color[1], correct: false },
  //         ],
  //       };
  //       expect(isQuestionValid(invalidQuestion)).toBe(false);
  //     });
  //     test('Fails if there are no correct answers', () => {
  //       const invalidQuestion = {
  //         question: 'Is the Earth flat?',
  //         timeLimit: 15,
  //         points: 2,
  //         answerOptions: [
  //           { answerId: 1, answer: 'Yes', colour: color[0], correct: false },
  //           { answerId: 2, answer: 'Absolutely', colour: color[1], correct: false },
  //         ],
  //       };
  //       expect(isQuestionValid(invalidQuestion)).toBe(false);
  //     });
  //   });
  // });
  describe('isNewPositionValid', () => {
    beforeEach(() => {});
    describe('Successful cases', () => {
      test.todo('Returns true for correct newPosition');
    });

    describe('Failure cases', () => {
      test.todo('NewPosition is the position of the current question');

      test.todo('NewPosition is less than 0, or NewPosition is greater than number of questions');
    });
  });

  describe('getQuestionFromQuestionId', () => {
    describe('Successful cases', () => {
      test.todo('Returns question for the respective question id');
    });

    describe('Failure cases', () => {
      test.todo('Returns undefined for invalid question id');
    });
  });

  describe('getQuestionFromQuestionId', () => {
    describe('Successful cases', () => {
      test.todo('Returns question for the respective question id');
    });

    describe('Failure cases', () => {
      test.todo('Returns undefined for invalid question id');
    });
  });
});
