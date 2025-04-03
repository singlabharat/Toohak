interface EmptyObj {}

interface ErrorObj {
  error: string;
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
  session: string;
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

interface OptionObj {
  answerId: number;
  answer: string;
  colour: string;
  correct: boolean;
}

interface QuestionObj {
  questionId: number;
  question: string;
  timeLimit: number;
  points: number;
  answerOptions: OptionObj[];
}

interface QuestionIdObj {
  questionId: number;
}

interface InputOptionObj {
  answer: string;
  correct: boolean;
}

interface InputQuestionObj {
  question: string;
  timeLimit: number;
  points: number;
  answerOptions: InputOptionObj[];
}

interface QuizObj {
  quizId: number;
  name: string;
  timeCreated: number;
  timeLastEdited: number;
  description: string;
  numQuestions: number;
  questions: QuestionObj[];
  timeLimit: number;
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
  QuestionObj,
  QuestionIdObj,
  OptionObj,
  InputOptionObj,
  InputQuestionObj,
};
