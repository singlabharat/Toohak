import { adminAuthRegister, adminUserDetails } from './auth.js';
import { clear } from './other.js';

/*
----------------------------
Testing for adminUserDetails 
----------------------------
**/
beforeEach(() => {
  clear();
});

describe('Testing adminUserDetails', () => {
  test('adminUserDetails: successful returning of user information', () => {
    let sampleUser = {};
    sampleUser = adminAuthRegister('email@sample.com', 
      'samplePassword', 'Franz', 'Goseco');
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
  
  test('adminUserDetails: return error message for invalid userId', () => {
    let sampleUser = {};
    sampleUser = adminAuthRegister('email@sample.com', 
      'samplePassword', 'Franz', 'Goseco');
    expect(adminUserDetails(sampleUser.userId + 1)).toStrictEqual({error: expect.any(String)});
  });
  
  test('adminUserDetails: successful returning of information of multiple users', () => {
    let sampleUser1 = {};
    let sampleUser2 = {};
    sampleUser1 = adminAuthRegister('email1@sample.com', 
      'samplePassword1', 'Franz', 'Goseco');
      sampleUser2 = adminAuthRegister('email2@sample.com', 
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
