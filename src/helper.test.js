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
      test.todo('Returns true for an existing email');
    });

    describe('Failure Cases', () => {
      test.todo('Returns false for a non-existing email');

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
      test.todo('Returns true for a correct password-email combination');
    });

    describe('Failure Cases', () => {
      test.todo('Returns false for an incorrect password');
    });
  });

  describe('isUserIdValid', () => {
    describe('Successful Cases', () => {
      test.todo('Returns true for a valid userId');
    });

    describe('Failure Cases', () => {
      test.todo('Returns false for an invalid userId');
    });
  });

  describe('isPasswordUpdatePossible', () => {
    describe('Successful Cases', () => {
      test.todo('Returns true if the new password is valid and not used before');
    });

    describe('Failure Cases', () => {
      test.todo('Returns false if the new password is the same as the old password');

      test.todo('Returns false if the new password was used before');

      test.todo('Returns false if the old password is incorrect');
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
      test.todo('Returns true for a valid quiz ID');
    });

    describe('Failure Cases', () => {
      test.todo('Returns false for an invalid quiz ID');      
    });
  });

});
