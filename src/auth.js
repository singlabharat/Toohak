/**
  * Given a user Id, returns information on the user
  * 
  * @param {integer} userId - Unique identifier for user
  * 
  * @returns {object} user - Object that holds user's information
  * @returns {integer} userId - Unique identifier for user (same as Id passed to function)
  * @returns {string} email - User's email
  * @returns {integer} numSuccessfulLogins - Number of successful logins into specific user's Toohak account
  * @returns {integer} numFailedPasswordsSinceLastLogin - Number of failed passwords before successfully logging in
*/
function adminUserDetails(userId) {
  return { 
    user: {
      userId: 1,
      name: "Franz Goseco",
      email: "z5591880@ad.unsw.edu.au",
      numSuccessfulLogins: 3,
      numFailedPasswordsSinceLastLogin: 4,
    }
  };
}
