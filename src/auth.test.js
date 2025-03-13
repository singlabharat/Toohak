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
  beforeEach(() => {
    clear;
  })

  //test case one: successful login (valid email address and password)
  test('should login in if given valid email and password', () => {
    //registering a user
    const registeredUser = adminAuthRegister('validemail@gmail.com', 'A1b2c3@!', 'Yumna', 'Zaheed');
    const login = adminAuthLogin('validemail@gmail.com', 'A1b2c3@!');
    expect(login).toEqual ({userId: expect.any(Number)});
  });

  //test case two: email doesn't exist
  test('should give error if email does not exist', () => {
    const login = adminAuthLogin('nonexistentvalidemail@gmail.com', 'A1b2c3@!#');
    expect(login).toEqual ({error : 'Email address is non-existent'});
  });

  //test case three: empty email field
  test('should throw error if nothing is entered for email', () => {
    const login = adminAuthLogin('', 'A1b2c3@!#');
    expect(login).toEqual ({error : 'Email address is non-existent'});
  });

  //test case four: case-sensitive email entered
  test('should throw error if case-sensitive email entered', () => {
    const login = adminAuthLogin('VALIDEMAIL@gmail.com', 'A1b2c3@!#');
    expect(login).toEqual ({error : 'Email address is non-existent'});
  });

  //test case five: incorrect password
  test('should throw error if incorrect password entered', () => {
    const login = adminAuthLogin('validemail@gmail.com', 'incorrectPassword');
    expect(login).toEqual ({error : 'Incorrect password entered'});
  });

  //test case six: case-sensitive password entered
  test('should throw error if case-sensitive password entered', () => {
    const login = adminAuthLogin('validemail@gmail.com', 'A1B2C3@!#');
    expect(login).toEqual ({error : 'Incorrect password entered'});
  });

  //test case seven: empty password entered
  test('should throw error if nothing entered for password', () => {
    const login = adminAuthLogin('validemail@gmail.com', '');
    expect(login).toEqual ({error : 'Incorrect password entered'});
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
test('adminUserDetails: successful returning of user information', () => {
  let sampleUser = {}
  sampleUser = adminAuthRegister('email@sample.com', 
    'samplePassword', 'Franz', 'Goseco');
  expect(adminUserDetails(sampleUser.userId)).toEqual({
    user: {
      userId: sampleUser.userId,
      name: 'Franz Goseco',
      email: 'email@sample.com',
      numSuccessfulLogins: expect.any(Number),
      numFailedPasswordsSinceLastLogin: expect.any(Number)
    }
  })
})

test('adminUserDetails: return error message for invalid userId', () => {
  let sampleUser = {}
  sampleUser = adminAuthRegister('email@sample.com', 
    'samplePassword', 'Franz', 'Goseco');
  expect(adminUserDetails(sampleUser.userId + 1)).toEqual({error: expect.any(String)});
})

test('adminUserDetails: successful returning of information of multiple users', () => {
  let sampleUser1 = {};
  let sampleUser2 = {};
  sampleUser1 = adminAuthRegister('email1@sample.com', 
    'samplePassword1', 'Franz', 'Goseco');
    sampleUser2 = adminAuthRegister('email2@sample.com', 
      'samplePassword2', 'Ronald', 'McDonald');
  expect(adminUserDetails(sampleUser1.userId)).toEqual({
    user: {
      userId: sampleUser1.userId,
      name: 'Franz Goseco',
      email: 'email1@sample.com',
      numSuccessfulLogins: expect.any(Number),
      numFailedPasswordsSinceLastLogin: expect.any(Number)
    }
  })
  expect(adminUserDetails(sampleUser2.userId)).toEqual({
    user: {
      userId: sampleUser2.userId,
      name: 'Ronald McDonald',
      email: 'email2@sample.com',
      numSuccessfulLogins: expect.any(Number),
      numFailedPasswordsSinceLastLogin: expect.any(Number)
    }
  })
})

/*
----------------------------------
Testing for adminUserDetailsUpdate 
----------------------------------
**/
