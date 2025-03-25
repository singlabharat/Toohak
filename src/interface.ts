interface user {
  userId: number;
  email: string;
  password: string;
  nameFirst: string;
  nameLast: string;
  numSuccessfulLogins: number;
  numFailedPasswordsSinceLastLogin: number;
  ownedQuizzes: number[];
  passwordsUsed: string[];
}

export { user };
