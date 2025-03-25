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

interface UserIdObj {
  userId: number;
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

export { EmptyObj, ErrorObj, UserObj, UserIdObj, UserDetailsObj, QuizObj, QuizListObj, QuizIdObj };
