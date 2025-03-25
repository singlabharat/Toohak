interface EmptyObj {}

interface ErrorObj {
  error: string;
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

export { EmptyObj, ErrorObj, UserObj, QuizObj, QuizListObj, QuizIdObj };
