import { adminAuthRegister } from '../auth';
import {
  isEmailValid,
  isEmailExists,
  isAuthNameValid,
  isPasswordValid,
  isPasswordCorrect,
  getUser,
  isQuizNameValid,
  isQuizIdValid,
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
    let result: { userId: number };
    beforeEach(() => {
      result = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal') as {
        userId: number;
      };
    });

    describe('Successful Cases', () => {
      test('Returns true for a valid userId', () => {
        expect(getUser(result.userId)).toStrictEqual({
          userId: result.userId,
          email: 'maanit@gmail.com',
          password: 'Apple@123',
          nameFirst: 'Maanit',
          nameLast: 'Goyal',
          numSuccessfulLogins: 1,
          numFailedPasswordsSinceLastLogin: 0,
          ownedQuizzes: [],
          passwordsUsed: ['Apple@123'],
          sessions: [expect.any(String)]
        });
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for an invalid userId', () => {
        expect(getUser(result.userId + 1)).toStrictEqual(undefined);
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

  describe('isQuizIdValid', () => {
    let userResult: { userId: number };
    let quizResult: { quizId: number };
    beforeEach(() => {
      userResult = adminAuthRegister('maanit@gmail.com', 'Apple@123', 'Maanit', 'Goyal') as {
        userId: number;
      };
      quizResult = adminQuizCreate(userResult.userId, 'quiz1', 'quiz1') as { quizId: number };
    });

    describe('Successful Cases', () => {
      test('Returns true for a valid quiz ID', () => {
        expect(isQuizIdValid(quizResult.quizId)).toStrictEqual(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for an invalid quiz ID', () => {
        expect(isQuizIdValid(quizResult.quizId + 1)).toStrictEqual(false);
      });
    });
  });
});
