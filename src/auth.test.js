import {
  adminAuthRegister,
  adminUserDetails,
  adminAuthLogin,
  adminUserDetailsUpdate,
  adminUserPasswordUpdate
} from './auth.js';

import { clear } from "./other.js";
import { getData } from './dataStore.js';


/*
----------------------------
Testing for adminAuthRegister
----------------------------
**/

beforeEach(() => {
  clear();
});

describe("adminAuthRegister", () => {

  describe("Successful Cases", () => {
    test("Registers a user with valid details and returns userId", () => {
      expect(
        adminAuthRegister(
          "maanit@example.com",
          "Apple@12345",
          "Maanit",
          "Goyal"
        )
      ).toStrictEqual({ userId: expect.any(Number) });
    });
  });

  describe("Failure Cases", () => {
    test("Returns error when email is already in use", () => {
      adminAuthRegister(
        "duplicate@example.com",
        "AnotherPass123!",
        "Maanit",
        "Goyal"
      );
      expect(
        adminAuthRegister(
          "duplicate@example.com",
          "AnotherPass12345!",
          "Maruthi",
          "Goyal"
        )
      ).toStrictEqual({ error: expect.any(String) });
    });

    test("Returns error when email format is invalid", () => {
      expect(
        adminAuthRegister("invalid-email", "ValidPass123!", "Maanit", "Goyal")
      ).toStrictEqual({ error: expect.any(String) });
    });

    test("Returns error when first name contains invalid characters", () => {
      expect(
        adminAuthRegister(
          "maanit@example.com",
          "ValidPass123!",
          "Maanit@123",
          "Goyal"
        )
      ).toStrictEqual({ error: expect.any(String) });
    });

    test("Returns error when last name contains invalid characters", () => {
      expect(
        adminAuthRegister(
          "maanit@example.com",
          "ValidPass123!",
          "Maanit",
          "Goyal#1"
        )
      ).toStrictEqual({ error: expect.any(String) });
    });

    test("Returns error when first name is too short", () => {
      expect(
        adminAuthRegister("maanit@example.com", "ValidPass123!", "M", "Goyal")
      ).toStrictEqual({ error: expect.any(String) });
    });

    test("Returns error when last name is too short", () => {
      expect(
        adminAuthRegister("maanit@example.com", "ValidPass123!", "Maanit", "G")
      ).toStrictEqual({ error: expect.any(String) });
    });

    test("Returns error when password is less than 8 characters", () => {
      expect(
        adminAuthRegister("maanit@example.com", "Short1!", "Maanit", "Goyal")
      ).toStrictEqual({ error: expect.any(String) });
    });

    test("Returns error when password does not contain numbers", () => {
      expect(
        adminAuthRegister("maanit@example.com", "NoNumbers!", "Maanit", "Goyal")
      ).toStrictEqual({ error: expect.any(String) });
    });

    test("Returns error when password does not contain letters", () => {
      expect(
        adminAuthRegister("maanit@example.com", "12345678!", "Maanit", "Goyal")
      ).toStrictEqual({ error: expect.any(String) });
    });

    test("Returns error when password is empty", () => {
      expect(
        adminAuthRegister("maanit@example.com", "", "Maanit", "Goyal")
      ).toStrictEqual({ error: expect.any(String) });
    });

    test("Returns error when first name is too long", () => {
      expect(
        adminAuthRegister(
          "maanit@example.com",
          "ValidPass123!",
          "A".repeat(21),
          "Goyal"
        )
      ).toStrictEqual({ error: expect.any(String) });
    });

    test("Returns error when last name is too long", () => {
      expect(
        adminAuthRegister(
          "maanit@example.com",
          "ValidPass123!",
          "Maanit",
          "B".repeat(21)
        )
      ).toStrictEqual({ error: expect.any(String) });
    });
  });
});





/*
----------------------------------
Testing for adminAuthLogin
----------------------------------
**/
describe('adminAuthLogin', () => {
  //resert data store before each test
  let registeredUser;
  beforeEach(() => {
    clear();
    registeredUser = adminAuthRegister('validemail@gmail.com', 'Abc@123!', 'Yumna', 'Zaheed');
  })


  describe('success case', () => {
    //test case one: successful login (valid email address and password)
    test('should login in if given valid email and password', () => {
      const login = adminAuthLogin('validemail@gmail.com', 'Abc@123!');
      expect(login).toEqual ({userId: registeredUser.userId});
    });
  });

  describe('Failure case', () => {
    //test case two: email doesn't exist
    test('should give error if email does not exist', () => {
      const login = adminAuthLogin('nonexistentvalidemail@gmail.com', 'Abc@123!');
      expect(login).toEqual ({error: expect.any(String)});
    });

    //test case three: empty email field
    test('should throw error if nothing is entered for email', () => {
      const login = adminAuthLogin('', 'Abc@123!');
      expect(login).toEqual ({error: expect.any(String)});
    });

    //test case four: case-sensitive email entered
    test('should throw error if case-sensitive email entered', () => {
      const login = adminAuthLogin('VALIDEMAIL@gmail.com', 'Abc@123!');
      expect(login).toEqual ({error: expect.any(String)});
    });

    //test case five: incorrect password
    test('should throw error if incorrect password entered', () => {
      const login = adminAuthLogin('validemail@gmail.com', 'incorrectPassword');
      expect(login).toEqual ({error: expect.any(String)});
    });

    //test case six: case-sensitive password entered
    test('should throw error if case-sensitive password entered', () => {
      const login = adminAuthLogin('validemail@gmail.com', 'ABC@123!');
      expect(login).toEqual ({error: expect.any(String)});
    });

    //test case seven: empty password entered
    test('should throw error if nothing entered for password', () => {
      const login = adminAuthLogin('validemail@gmail.com', '');
      expect(login).toEqual ({error: expect.any(String)});
    });
  });
});




/*
----------------------------
Testing for adminUserDetails 
----------------------------
**/
describe('Testing adminUserDetails', () => {
  describe('Successful Cases', () => {
    test('adminUserDetails: successful returning of user information', () => {
      let sampleUser = adminAuthRegister('email@sample.com', 
        'samplePassword123', 'Franz', 'Goseco');
      expect(adminUserDetails(sampleUser.userId)).toStrictEqual({
        user: {
          userId: sampleUser.userId,
          name: 'Franz Goseco',
          email: 'email@sample.com',
          numSuccessfulLogins: expect.any(Number),
          numFailedPasswordsSinceLastLogin: expect.any(Number)
        }
      });
    });

    test('adminUserDetails: successful returning of information of multiple users', () => {
      let sampleUser1 = adminAuthRegister('email1@sample.com', 
        'samplePassword1', 'Franz', 'Goseco');
      let sampleUser2 = adminAuthRegister('email2@sample.com', 
        'samplePassword2', 'Ronald', 'McDonald');
      expect(adminUserDetails(sampleUser1.userId)).toStrictEqual({
        user: {
          userId: sampleUser1.userId,
          name: 'Franz Goseco',
          email: 'email1@sample.com',
          numSuccessfulLogins: expect.any(Number),
          numFailedPasswordsSinceLastLogin: expect.any(Number)
        }
      });
      expect(adminUserDetails(sampleUser2.userId)).toStrictEqual({
        user: {
          userId: sampleUser2.userId,
          name: 'Ronald McDonald',
          email: 'email2@sample.com',
          numSuccessfulLogins: expect.any(Number),
          numFailedPasswordsSinceLastLogin: expect.any(Number)
        }
      });
    });
  })
  
  describe('Failure Cases', () => {
    test('adminUserDetails: return error message for invalid userId', () => {
      let sampleUser = adminAuthRegister('email@sample.com', 
        'samplePassword123', 'Franz', 'Goseco');
      expect(adminUserDetails(sampleUser.userId + 1)).toStrictEqual({error: expect.any(String)});
    });
  })
})



/*
----------------------------------
Testing for adminUserDetailsUpdate 
----------------------------------
**/
describe('Testing adminUserDetailsUpdate', () => {
  describe('Successful Cases', () => {
    test('adminUserDetailsUpdate: successful update of user information', () => {
      let sampleUser = adminAuthRegister('email@sample.com', 
        'samplePassword123', 'Franz', 'Goseco');
      adminUserDetailsUpdate(sampleUser.userId, 'newmail@gmail.com', 'Archduke', 'Franz');
      expect(adminUserDetails(sampleUser.userId)).toStrictEqual({
        user: {
          userId: sampleUser.userId,
          name: 'Archduke Franz',
          email: 'newmail@gmail.com',
          numSuccessfulLogins: expect.any(Number),
          numFailedPasswordsSinceLastLogin: expect.any(Number)
        }
      });
    });
  });

  describe('Failure Cases', () => {
    test('adminUserDetailsUpdate: invalid userId error message', () => {
      let sampleUser = {};
      sampleUser = adminAuthRegister('email@sample.com', 
        'samplePassword1', 'Franz', 'Goseco');
      expect(adminUserDetailsUpdate(sampleUser.userId + 1, 'newmail@gmail.com', 'Archduke', 'Franz')).toStrictEqual({error: expect.any(String)});
    });

    test('adminUserDetailsUpdate: invalid email - email already is use error message', () => {
      let sampleUser1 = {};
      let sampleUser2 = {};
      sampleUser1 = adminAuthRegister('email1@sample.com', 
        'samplePassword1', 'Franz', 'Goseco');
      sampleUser2 = adminAuthRegister('email2@sample.com', 
        'samplePassword2', 'Ronald', 'McDonald');
      expect(adminUserDetailsUpdate(sampleUser1.userId, 'email2@sample.com', 'Archduke', 'Franz')).toStrictEqual({error: expect.any(String)});
    });

    test('adminUserDetailsUpdate: invalid email - does not satisfy validator.isEmail error message', () => {
      let sampleUser = {};
      sampleUser = adminAuthRegister('email@sample.com', 
        'samplePassword1', 'Franz', 'Goseco');
      expect(adminUserDetailsUpdate(sampleUser.userId, 'thisisnotanemail', 'Archduke', 'Franz')).toStrictEqual({error: expect.any(String)});
    });

    test('adminUserDetailsUpdate: invalid nameFirst - invalid characters error message', () => {
      let sampleUser = {};
      sampleUser = adminAuthRegister('email@sample.com', 
        'samplePassword1', 'Franz', 'Goseco');
      test.each([])
      expect(adminUserDetailsUpdate(sampleUser.userId, 'newmail@gmail.com', 'H123@#', 'Franz')).toStrictEqual({error: expect.any(String)});
    });

    test('adminUserDetailsUpdate: invalid nameFirst - too short error message', () => {
      let sampleUser = {};
      sampleUser = adminAuthRegister('email@sample.com', 
        'samplePassword1', 'Franz', 'Goseco');
      expect(adminUserDetailsUpdate(sampleUser.userId, 'newmail@gmail.com', 'H', 'Franz')).toStrictEqual({error: expect.any(String)});
    });

    test('adminUserDetailsUpdate: invalid nameFirst - too long error message', () => {
      let sampleUser = {};
      sampleUser = adminAuthRegister('email@sample.com', 
        'samplePassword1', 'Franz', 'Goseco');
      expect(adminUserDetailsUpdate(sampleUser.userId, 'newmail@gmail.com', 'Reallyreallyreallylongname', 
        'Franz')).toStrictEqual({error: expect.any(String)});
    });

    test('adminUserDetailsUpdate: invalid nameLast - invalid characters error message', () => {
      let sampleUser = {};
      sampleUser = adminAuthRegister('email@sample.com', 
        'samplePassword1', 'Franz', 'Goseco');
      expect(adminUserDetailsUpdate(sampleUser.userId, 'newmail@gmail.com', 'Archduke', 'H123@#')).toStrictEqual({error: expect.any(String)});
    });

    test('adminUserDetailsUpdate: invalid nameLast - too short error message', () => {
      let sampleUser = {};
      sampleUser = adminAuthRegister('email@sample.com', 
        'samplePassword1', 'Franz', 'Goseco');
      expect(adminUserDetailsUpdate(sampleUser.userId, 'newmail@gmail.com', 'Archduke', 'H')).toStrictEqual({error: expect.any(String)});
    });

    test('adminUserDetailsUpdate: invalid nameLast - too long error message', () => {
      let sampleUser = {};
      sampleUser = adminAuthRegister('email@sample.com', 
        'samplePassword1', 'Franz', 'Goseco');
      expect(adminUserDetailsUpdate(sampleUser.userId, 'newmail@gmail.com', 'Archduke',
        'Reallyreallyreallylongname')).toStrictEqual({error: expect.any(String)});
    });
  });
});




/*
----------------------------------
Testing for adminUserPasswordUpdate
----------------------------------
**/
describe('adminUserPasswordUpdate', () => {
  describe('Successful case', () => {
    test('should be able to successfully change password', () => {
      const user = adminAuthRegister('valid@gmail.com', 'previousPassword@123', 'Yumna','Zaheed' );
      const updatePassword = adminUserPasswordUpdate(user.userId, 'previousPassword@123', 'newPassword@123');
      //if it's successful, it will return {}
      expect(updatePassword).toEqual({});
      //check if password fields have been updated
      const data = getData();
      const updatedUser = data.users.find(u => u.userId === user.userId);
      expect(updatedUser.password).toEqual('newPassword@123');
      expect(updatedUser.passwordsUsed).toContain('previousPassword@123');
      expect(updatedUser.passwordsUsed).toContain('newPassword@123');
    });
  });

  describe('Failure cases', () => {
    
    //test case two: invalid userId entered
    test('should throw error if invalid userId entered', () => {
      const user = adminAuthRegister('valid@gmail.com', 'previousPassword@123', 'Yumna','Zaheed' );
      const updatePassword = adminUserPasswordUpdate(1000000000, 'previousPassword@123', 'newPassword@123');
      expect(updatePassword).toEqual({ error: expect.any(String) });
    });
    //test case three: incorrect previous password entered
    test('should throw error for incorrect old password entered', () => {
      const user = adminAuthRegister('valid@gmail.com', 'previousPassword@123', 'Yumna','Zaheed' );
      const updatePassword = adminUserPasswordUpdate(user.userId, 'incorrectPassword', 'newPassword@123');
      expect(updatePassword).toEqual({ error: expect.any(String) });
    });

    //test case four: the new password is the same as the current password
    test('should throw error if the new password is the same as the current password', () => {
      const user = adminAuthRegister('valid@gmail.com', 'previousPassword@123', 'Yumna','Zaheed' );
      const updatePassword = adminUserPasswordUpdate(user.userId, 'previousPassword@123', 'previousPassword@123');
      expect(updatePassword).toEqual({ error: expect.any(String) });
    });

    //test case five: new password has been used in the past
    test('should throw error if new password has been used before', () => {
      const user = adminAuthRegister('valid@gmail.com', 'previousPassword@123', 'Yumna','Zaheed' );
      const updatePassword = adminUserPasswordUpdate(user.userId, 'previousPassword@123', 'previousPassword@123');
      expect(updatePassword).toEqual({ error: expect.any(String)});
    });

    //test case six: new password has too few characters
    test('should throw error if new password is less than 8 characters', () => {
      const user = adminAuthRegister('valid@gmail.com', 'previousPassword@123', 'Yumna','Zaheed' );
      const updatePassword = adminUserPasswordUpdate(user.userId, 'previousPassword@123', 'shortP');
      expect(updatePassword).toEqual({ error: expect.any(String) });
    });

    //test case seven: new password doesn't have at least one number 
    test('should throw error if new password does not contain at least one number', () => {
      const user = adminAuthRegister('valid@gmail.com', 'previousPassword@123', 'Yumna','Zaheed' );
      const updatePassword = adminUserPasswordUpdate(user.userId, 'previousPassword@123', 'password');
      expect(updatePassword).toEqual({ error: expect.any(String) });
    });
    
    //test case eight: new password doesn't have at least one letter
    test('should throw error if new password does not contain at least one letter', () => {
      const user = adminAuthRegister('valid@gmail.com', 'previousPassword@123', 'Yumna','Zaheed' );
      const updatePassword = adminUserPasswordUpdate(user.userId, 'previousPassword@123', '12345678');
      expect(updatePassword).toEqual({ error: expect.any(String) });
    });
  });
});