import {
  adminAuthRegister,
  adminUserDetails,
} from './auth.js';

test('adminUserDetails: successful returning of user information', () => {
  let sampleUser = {}
  sampleUser = adminAuthRegister('email@sample.com', 
    'samplePassword', 'Franz', 'Goseco'); //working with stubbed function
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
    'samplePassword', 'Franz', 'Goseco'); //working with stubbed function
  expect(adminUserDetails(sampleUser.userId + 1)).toEqual({error: expect.any(String)});
})

