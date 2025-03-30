interface EmptyObj {}

interface ErrorObj {
  error: string;
  statusCode: number;
}

interface ResponseObj {
  body: any;
  statusCode: number;
}

interface UserObj {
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

interface UserIdObj {
  userId: number;
}

interface UserSessionObj {
  sessionId: string;
}

interface DataStore {
  users: UserObj[];
  quizzes: QuizObj[];
  sessionMap: Record<string, number>;
}

interface UserDetailsObj {
  user: {
    userId: number;
    name: string;
    email: string;
    numSuccessfulLogins: number;
    numFailedPasswordsSinceLastLogin: number;
  };
}

interface QuizObj {
  name: string;
  quizId: number;
  description: string;
  timeCreated: number;
  timeLastEdited: number;
}

interface QuizDetailsObj {
  quizId: number;
  name: string;
}

interface QuizListObj {
  quizzes: QuizDetailsObj[];
}

interface QuizIdObj {
  quizId: number;
}

export {
  EmptyObj,
  ErrorObj,
  ResponseObj,
  UserObj,
  UserIdObj,
  UserDetailsObj,
  QuizObj,
  QuizListObj,
  QuizIdObj,
  UserSessionObj,
  DataStore,
};
