import {
  isEmailExists,
  isAuthNameValid,
  isPasswordValid,
  isPasswordCorrect,
  isUserIdValid,
  isPasswordUpdatePossible,
  isQuizNameValid,
  isQuizIdValid
} from './helper';

describe('Helper Functions', () => {

  describe('isEmailExists', () => {
    describe('Successful Cases', () => {
      test('Returns true for an existing email', () => {
        expect(isEmailExists('existing@example.com')).toBe(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for a non-existing email', () => {
        expect(isEmailExists('notfound@example.com')).toBe(false);
      });

    });
  });

  describe('isAuthNameValid', () => {
    describe('Successful Cases', () => {
      test('Returns true for a valid name', () => {
        expect(isAuthNameValid('John Doe')).toBe(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for a name with special characters', () => {
        expect(isAuthNameValid('John@Doe!')).toBe(false);
      });

      test('Returns false for a name that is too short', () => {
        expect(isAuthNameValid('J')).toBe(false);
      });

      test('Returns false for a name that is too long', () => {
        expect(isAuthNameValid('J'.repeat(25))).toBe(false);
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
        expect(isPasswordCorrect('user@example.com', 'CorrectPass1!')).toBe(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for an incorrect password', () => {
        expect(isPasswordCorrect('user@example.com', 'WrongPass1!')).toBe(false);
      });

      test('Returns false for a non-existing email', () => {
        expect(isPasswordCorrect('nonexistent@example.com', 'CorrectPass1!')).toBe(false);
      });

      test('Returns false for an empty email', () => {
        expect(isPasswordCorrect('', 'CorrectPass1!')).toBe(false);
      });

      test('Returns false for an empty password', () => {
        expect(isPasswordCorrect('user@example.com', '')).toBe(false);
      });
    });
  });

  describe('isUserIdValid', () => {
    describe('Successful Cases', () => {
      test('Returns true for a valid userId', () => {
        expect(isUserIdValid(123)).toBe(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for an invalid userId', () => {
        expect(isUserIdValid(9999)).toBe(false);
      });

      test('Returns false for a negative userId', () => {
        expect(isUserIdValid(-1)).toBe(false);
      });

      test('Returns false for a string instead of a number', () => {
        expect(isUserIdValid('invalid')).toBe(false);
      });

      test('Returns false for an empty input', () => {
        expect(isUserIdValid()).toBe(false);
      });
    });
  });

  describe('isPasswordUpdatePossible', () => {
    describe('Successful Cases', () => {
      test('Returns true if the new password is valid and not used before', () => {
        expect(isPasswordUpdatePossible('OldPass1!', 'NewValidPass1!')).toBe(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false if the new password is the same as the old password', () => {
        expect(isPasswordUpdatePossible('OldPass1!', 'OldPass1!')).toBe(false);
      });

      test('Returns false if the new password was used before', () => {
        expect(isPasswordUpdatePossible('OldPass1!', 'OldUsedPass1!')).toBe(false);
      });

      test('Returns false if the new password is invalid', () => {
        expect(isPasswordUpdatePossible('OldPass1!', 'short1')).toBe(false);
      });

      test('Returns false if the old password is incorrect', () => {
        expect(isPasswordUpdatePossible('WrongOldPass!', 'NewValidPass1!')).toBe(false);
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
    describe('Successful Cases', () => {
      test('Returns true for a valid quiz ID', () => {
        expect(isQuizIdValid(456)).toBe(true);
      });
    });

    describe('Failure Cases', () => {
      test('Returns false for an invalid quiz ID', () => {
        expect(isQuizIdValid(9999)).toBe(false);
      });

      test('Returns false for a negative quiz ID', () => {
        expect(isQuizIdValid(-1)).toBe(false);
      });

      test('Returns false for a string instead of a number', () => {
        expect(isQuizIdValid('invalid')).toBe(false);
      });

      test('Returns false for an empty input', () => {
        expect(isQuizIdValid()).toBe(false);
      });
    });
  });

});
