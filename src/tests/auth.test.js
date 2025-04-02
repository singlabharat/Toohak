import { post, del, get, put } from '../helper';
/*
----------------------------
Testing for adminAuthRegister
----------------------------
**/

beforeEach(() => {
  del('/v1/clear', {});
});

describe('adminAuthRegister', () => {
  describe('Successful Cases', () => {
    test('Registers a user with valid details and returns userId', () => {
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'mgoyal@gmail.com',
          password: 'Apple@12345',
          nameFirst: 'Maanit',
          nameLast: 'Goyal',
        }
      );
      expect(res.statusCode).toBe(200);
      expect(res.body).toStrictEqual({
        session: expect.any(String),
      });
    });
  });

  describe('Failure Cases', () => {
    test('Returns error when email is already in use', () => {
      post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'duplicate@example.com',
          password: 'AnotherPass123!',
          nameFirst: 'Maanit',
          nameLast: 'Goyal',
        }
      );
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'duplicate@example.com',
          password: 'Apple@12345',
          nameFirst: 'Parampara',
          nameLast: 'Goyal',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when email format is invalid', () => {
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'invalid-email',
          password: 'ValidPass123!',
          nameFirst: 'Maanit',
          nameLast: 'Goyal',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when first name contains invalid characters', () => {
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'maanit@example.com',
          password: 'ValidPass123!',
          nameFirst: 'Maanit@123',
          nameLast: 'Goyal',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when last name contains invalid characters', () => {
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'maanit@example.com',
          password: 'ValidPass123!',
          nameFirst: 'Maanit',
          nameLast: 'Goyal#1',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when first name is too short', () => {
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'maanit@example.com',
          password: 'ValidPass123!',
          nameFirst: 'M',
          nameLast: 'Goyal1',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when last name is too short', () => {
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'maanit@example.com',
          password: 'ValidPass123!',
          nameFirst: 'Maanit',
          nameLast: 'G',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when password is less than 8 characters', () => {
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'maanit@example.com',
          password: 'Short1!',
          nameFirst: 'Maanit',
          nameLast: 'Goyal',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when password does not contain numbers', () => {
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'maanit@example.com',
          password: 'NoNumbers!',
          nameFirst: 'Maanit',
          nameLast: 'Goyal',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when password does not contain letters', () => {
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'maanit@example.com',
          password: '12345678!',
          nameFirst: 'Maanit',
          nameLast: 'Goyal',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when password is empty', () => {
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'maanit@example.com',
          password: '',
          nameFirst: 'Maanit',
          nameLast: 'Goyal',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when first name is too long', () => {
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'maanit@example.com',
          password: '12345678!',
          nameFirst: 'Maanit'.repeat(21),
          nameLast: 'Goyal',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    test('Returns error when last name is too long', () => {
      const res = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'maanit@example.com',
          password: '12345678!',
          nameFirst: 'Maanit',
          nameLast: 'Goyal'.repeat(21),
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

/*
----------------------------------
Testing for adminAuthLogin
----------------------------------
**/

describe('adminAuthLogin', () => {
  beforeEach(() => {
    del('/v1/clear', {});
    post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'validemail@gmail.com',
        password: 'Abc@123!',
        nameFirst: 'Yumna',
        nameLast: 'Zaheed',
      }
    );
  });

  describe('Success Cases', () => {
    // test case one: valid email and password entered
    test('logs in successfully with valid email and password', () => {
      const res = post(
        '/v1/admin/auth/login',
        {},
        {
          email: 'validemail@gmail.com',
          password: 'Abc@123!',
        }
      );

      expect(res.statusCode).toBe(200);
      expect(res.body).toStrictEqual({
        session: expect.any(String),
      });
    });

    // test case two: allow multiple logins
    test('should allow multiple logins and returns a new session each time', () => {
      const firstLogin = post(
        '/v1/admin/auth/login',
        {},
        {
          email: 'validemail@gmail.com',
          password: 'Abc@123!',
        }
      );

      const secondLogin = post(
        '/v1/admin/auth/login',
        {},
        {
          email: 'validemail@gmail.com',
          password: 'Abc@123!',
        }
      );

      expect(firstLogin.statusCode).toBe(200);
      expect(secondLogin.statusCode).toBe(200);
      expect(firstLogin.body.session).not.toBe(secondLogin.body.session);
    });
  });

  describe('Failure case', () => {
    // test case three: email doesn't exist
    test('should give error if email does not exist', () => {
      const res = post(
        '/v1/admin/auth/login',
        {},
        {
          email: 'nonexistentemail@gmail.com',
          password: 'Abc@123!',
        }
      );

      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    // test case four: empty email field
    test('should throw error if nothing is entered for email', () => {
      const res = post(
        '/v1/admin/auth/login',
        {},
        {
          email: '',
          password: 'Abc@123!',
        }
      );

      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    // test case five: case-sensitive email entered
    test('should throw error if case-sensitive email entered', () => {
      const res = post(
        '/v1/admin/auth/login',
        {},
        {
          email: 'VALIDEMAIL@gmail.com',
          password: 'Abc@123!',
        }
      );

      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    // test case six: incorrect password
    test('should throw error if incorrect password entered', () => {
      const res = post(
        '/v1/admin/auth/login',
        {},
        {
          email: 'validemail@gmail.com',
          password: 'WrongPassword',
        }
      );

      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    // test case seven: case-sensitive password entered
    test('should throw error if case-sensitive password entered', () => {
      const res = post(
        '/v1/admin/auth/login',
        {},
        {
          email: 'validemail@gmail.com',
          password: 'ABC@123!',
        }
      );

      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    // test case eight: empty password entered
    test('should throw error if nothing entered for password', () => {
      const res = post(
        '/v1/admin/auth/login',
        {},
        {
          email: 'validemail@gmail.com',
          password: '',
        }
      );

      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

// /*
// ----------------------------
// Testing for adminUserDetails
// ----------------------------

describe('Testing adminUserDetails', () => {
  let session;
  beforeEach(() => {
    const registerRes = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'email@sample.com',
        password: 'samplePassword123',
        nameFirst: 'Franz',
        nameLast: 'Goseco',
      }
    );
    session = registerRes.body.session;
  });

  describe('Successful Cases', () => {
    test('adminUserDetails: successful returning of user details', () => {
      const detailsRes = get('/v1/admin/user/details', { session });
      expect(detailsRes.statusCode).toStrictEqual(200);
      expect(detailsRes.body).toStrictEqual({
        user: {
          userId: expect.any(Number),
          name: 'Franz Goseco',
          email: 'email@sample.com',
          numSuccessfulLogins: 1,
          numFailedPasswordsSinceLastLogin: 0,
        },
      });
    });
  });

  describe('Failure Cases', () => {
    test('adminUserDetails: return error message for invalid session', () => {
      const falseSess = 'abdcefg';
      const detailsRes = get('/v1/admin/user/details', { falseSess });
      expect(detailsRes.statusCode).toStrictEqual(401);
      expect(detailsRes.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

//
// ----------------------------------
// Testing for adminUserDetailsUpdate
// ----------------------------------

describe('Testing adminUserDetailsUpdate', () => {
  let session;
  beforeEach(() => {
    const registerRes = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'email@sample.com',
        password: 'samplePassword123',
        nameFirst: 'Franz',
        nameLast: 'Goseco',
      }
    );
    session = registerRes.body.session;
  });

  describe('Successful Cases', () => {
    test('successful update of user information', () => {
      const detailsUpdateRes = put(
        '/v1/admin/user/details',
        { session },
        {
          email: 'newmail@gmail.com',
          nameFirst: 'Archduke',
          nameLast: 'Franz',
        }
      );
      expect(detailsUpdateRes.statusCode).toStrictEqual(200);
      expect(detailsUpdateRes.body).toStrictEqual({});
    });

    test('successful update with same email', () => {
      const detailsUpdateRes = put(
        '/v1/admin/user/details',
        { session },
        {
          email: 'email@sample.com',
          nameFirst: 'Archduke',
          nameLast: 'Franz',
        }
      );
      expect(detailsUpdateRes.statusCode).toStrictEqual(200);
      expect(detailsUpdateRes.body).toStrictEqual({});
    });
  });

  describe('Failure Cases', () => {
    test('invalid session error message', () => {
      const falseSess = 'abcd';
      const detailsUpdateRes = put(
        '/v1/admin/user/details',
        { session: falseSess },
        {
          email: 'email@sample.com',
          nameFirst: 'Archduke',
          nameLast: 'Franz',
        }
      );
      expect(detailsUpdateRes.statusCode).toStrictEqual(401);
      expect(detailsUpdateRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('empty session error message', () => {
      const emptySess = '';
      const detailsUpdateRes = put(
        '/v1/admin/user/details',
        { session: emptySess },
        {
          email: 'email@sample.com',
          nameFirst: 'Archduke',
          nameLast: 'Franz',
        }
      );
      expect(detailsUpdateRes.statusCode).toStrictEqual(401);
      expect(detailsUpdateRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('invalid email - email already is use error message', () => {
      post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'email2@sample.com',
          password: 'sample2Password123',
          nameFirst: 'Guy',
          nameLast: 'Fieri',
        }
      );
      const detailsUpdateRes = put(
        '/v1/admin/user/details',
        { session },
        {
          email: 'email2@sample.com',
          nameFirst: 'Archduke',
          nameLast: 'Franz',
        }
      );
      expect(detailsUpdateRes.statusCode).toStrictEqual(400);
      expect(detailsUpdateRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('invalid email - does not satisfy validator.isEmail error message', () => {
      const detailsUpdateRes = put(
        '/v1/admin/user/details',
        { session },
        {
          email: 'thisisnotanemail',
          nameFirst: 'Archduke',
          nameLast: 'Franz',
        }
      );
      expect(detailsUpdateRes.statusCode).toStrictEqual(400);
      expect(detailsUpdateRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('invalid nameFirst - invalid characters error message', () => {
      const detailsUpdateRes = put(
        '/v1/admin/user/details',
        { session },
        {
          email: 'newmail@gmail.com',
          nameFirst: 'H123@#',
          nameLast: 'Franz',
        }
      );
      expect(detailsUpdateRes.statusCode).toStrictEqual(400);
      expect(detailsUpdateRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('invalid nameFirst - too short error message', () => {
      const detailsUpdateRes = put(
        '/v1/admin/user/details',
        { session },
        {
          email: 'newmail@gmail.com',
          nameFirst: 'H',
          nameLast: 'Franz',
        }
      );
      expect(detailsUpdateRes.statusCode).toStrictEqual(400);
      expect(detailsUpdateRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('invalid nameFirst - too long error message', () => {
      const detailsUpdateRes = put(
        '/v1/admin/user/details',
        { session },
        {
          email: 'newmail@gmail.com',
          nameFirst: 'Reallyreallyreallylongname',
          nameLast: 'Franz',
        }
      );
      expect(detailsUpdateRes.statusCode).toStrictEqual(400);
      expect(detailsUpdateRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('invalid nameLast - invalid characters error message', () => {
      const detailsUpdateRes = put(
        '/v1/admin/user/details',
        { session },
        {
          email: 'newmail@gmail.com',
          nameFirst: 'Archduke',
          nameLast: 'H123@#',
        }
      );
      expect(detailsUpdateRes.statusCode).toStrictEqual(400);
      expect(detailsUpdateRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('invalid nameLast - too short error message', () => {
      const detailsUpdateRes = put(
        '/v1/admin/user/details',
        { session },
        {
          email: 'newmail@gmail.com',
          nameFirst: 'Archduke',
          nameLast: 'H',
        }
      );
      expect(detailsUpdateRes.statusCode).toStrictEqual(400);
      expect(detailsUpdateRes.body).toStrictEqual({ error: expect.any(String) });
    });

    test('invalid nameLast - too long error message', () => {
      const detailsUpdateRes = put(
        '/v1/admin/user/details',
        { session },
        {
          email: 'newmail@gmail.com',
          nameFirst: 'Archduke',
          nameLast: 'Reallyreallyreallylongname',
        }
      );
      expect(detailsUpdateRes.statusCode).toStrictEqual(400);
      expect(detailsUpdateRes.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

// ----------------------------------
// Testing for adminUserPasswordUpdate
// ----------------------------------
//

describe('adminUserPasswordUpdate', () => {
  let session;

  beforeEach(() => {
    del('/v1/clear', {});
    const registerRes = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'validemail@gmail.com',
        password: 'Abc@123!',
        nameFirst: 'Yumna',
        nameLast: 'Zaheed',
      }
    );
    session = registerRes.body.session;
  });
  describe('Successful case', () => {
    //  test case one: successful password update
    test('should be able to successfully change password', () => {
      const res = put(
        '/v1/admin/user/password',
        { session },
        {
          oldPassword: 'Abc@123!',
          newPassword: 'newPassword@123',
        }
      );
      // if it's successful, it will return {}
      expect(res.statusCode).toBe(200);
      expect(res.body).toStrictEqual({});
    });

    //  test case two: should be able to log in with new password only
    test('should be able to log in with new password only', () => {
      put(
        '/v1/admin/user/password',
        { session },
        {
          oldPassword: 'Abc@123!',
          newPassword: 'newPassword@123',
        }
      );

      const loginRes = post(
        '/v1/admin/auth/login',
        {},
        {
          email: 'validemail@gmail.com',
          password: 'newPassword@123',
        }
      );

      expect(loginRes.statusCode).toBe(200);
      expect(loginRes.body).toStrictEqual({
        session: expect.any(String),
      });
    });
  });

  describe('Failure cases', () => {
    //  test case three: after successfully logging in, can't log in with old password
    test('should not be able to log in with the old password after changing it', () => {
      put(
        '/v1/admin/user/password',
        { session },
        {
          oldPassword: 'Abc@123!',
          newPassword: 'newPassword@123',
        }
      );

      const loginRes = post(
        '/v1/admin/auth/login',
        {},
        {
          email: 'validemail@gmail.com',
          password: 'Abc@123!',
        }
      );

      expect(loginRes.statusCode).toBe(400);
      expect(loginRes.body).toStrictEqual({ error: expect.any(String) });
    });

    //  test case four: invalid session entered
    test('should throw error if invalid session entered', () => {
      const res = put(
        '/v1/admin/user/password',
        { session: '' },
        {
          oldPassword: 'Abc@123!',
          newPassword: 'newPassword@123',
        }
      );
      expect(res.statusCode).toBe(401);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    //  test case five: incorrect previous password entered
    test('should throw error for incorrect old password entered', () => {
      const res = put(
        '/v1/admin/user/password',
        { session },
        {
          oldPassword: 'incorrectPassword',
          newPassword: 'newPassword@123',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    //  test case six: the new password is the same as the current password
    test('should throw error if the new password is the same as the current password', () => {
      const res = put(
        '/v1/admin/user/password',
        { session },
        {
          oldPassword: 'Abc@123!',
          newPassword: 'Abc@123!',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    //  test case seven: new password has been used in the past
    test('should throw error if new password has been used before', () => {
      put(
        '/v1/admin/user/password',
        { session },
        {
          oldPassword: 'Abc@123!',
          newPassword: 'newPassword@123',
        }
      );

      const res = put(
        '/v1/admin/user/password',
        { session },
        {
          oldPassword: 'newPassword@123',
          newPassword: 'Abc@123!',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    //  test case eight: new password has too few characters
    test('should throw error if new password is less than 8 characters', () => {
      const res = put(
        '/v1/admin/user/password',
        { session },
        {
          oldPassword: 'Abc@123!',
          newPassword: 'pswrd',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    //  test case nine: new password doesn't have at least one number
    test('should throw error if new password does not contain at least one number', () => {
      const res = put(
        '/v1/admin/user/password',
        { session },
        {
          oldPassword: 'Abc@123!',
          newPassword: 'Password',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    //  test case ten: new password doesn't have at least one letter
    test('should throw error if new password does not contain at least one letter', () => {
      const res = put(
        '/v1/admin/user/password',
        { session },
        {
          oldPassword: 'Abc@123!',
          newPassword: '12345678',
        }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});

// ----------------------------------
// Testing for adminAuthLogout
// ----------------------------------
//

describe('adminAuthLogout', () => {
  let session;

  beforeEach(() => {
    del('/v1/clear', {});
    const registerRes = post(
      '/v1/admin/auth/register',
      {},
      {
        email: 'validemail@gmail.com',
        password: 'Abc@123!',
        nameFirst: 'Yumna',
        nameLast: 'Zaheed',
      }
    );
    session = registerRes.body.session;
  });

  describe('Success cases', () => {
    // test case one: successfully logs out the user
    test('Successful log out', () => {
      const res = post('/v1/admin/auth/logout', { session });
      expect(res.statusCode).toStrictEqual(200);
      expect(res.body).toStrictEqual({});
    });
  });

  describe('Failure cases', () => {
    // test case two: invalid session
    test('returns error for invalid session', () => {
      const invalidSession = '';
      const res = post('/v1/admin/auth/logout', { session: invalidSession });
      expect(res.statusCode).toStrictEqual(401);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    // test case three: attempting to log out twice with the same session
    test('returns error when attempting to log out twice with same session', () => {
      const res = post('/v1/admin/auth/logout', { session });
      expect(res.statusCode).toStrictEqual(200);
      expect(res.body).toStrictEqual({});

      const resTwo = post('/v1/admin/auth/logout', { session });
      expect(resTwo.statusCode).toStrictEqual(401);
      expect(resTwo.body).toStrictEqual({ error: expect.any(String) });
    });

    // test case four: attempting to log out with someone else's session
    test('returns error for session belonging to another user', () => {
      const RegisterResSecond = post(
        '/v1/admin/auth/register',
        {},
        {
          email: 'janedoe@gmail.com',
          password: 'janedoe@2025',
          nameFirst: 'Jane',
          nameLast: 'Doe',
        }
      );
      const SecondSession = RegisterResSecond.body.session;
      const res = post('/v1/admin/auth/logout', { session: SecondSession });
      expect(res.statusCode).toStrictEqual(401);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    // test case five: attempting to log out with an invalid session
    test('returns error for invalid session format', () => {
      const invalidFormatSession = '!@#$%^&*()';
      const res = post('/v1/admin/auth/logout', { session: invalidFormatSession });
      expect(res.statusCode).toStrictEqual(401);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    // test case six: session header is missing
    test('returns error when session header is missing', () => {
      const res = post('/v1/admin/auth/logout', {});
      expect(res.statusCode).toStrictEqual(401);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });

    // test case seven: case-sensitve session should throw error
    test('returns error for case-sensitive session entered', () => {
      const CaseSensitiveSession = session.toUpperCase();
      const res = post('/v1/admin/auth/logout', { session: CaseSensitiveSession });
      expect(res.statusCode).toStrictEqual(401);
      expect(res.body).toStrictEqual({ error: expect.any(String) });
    });
  });
});
