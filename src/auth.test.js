import {
  adminAuthRegister,
  adminUserDetails,
  adminAuthLogin,
} from './auth.js';

import {clear} from './other.js'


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
----------------------------------
Testing for adminAuthLogin
----------------------------------
**/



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
        'samplePassword', 'Franz', 'Goseco');
      expect(adminUserDetails(sampleUser.userId + 1)).toStrictEqual({error: expect.any(String)});
    });
  })
})