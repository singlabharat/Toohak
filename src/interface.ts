import { Game } from './enum';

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
  games: GameObj[];
  players: PlayerObj[];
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
  answerId?: number;
  answer: string;
  colour?: string;
  correct: boolean;
}

interface QuestionObj {
  questionId?: number;
  question: string;
  timeLimit: number;
  points: number;
  answerOptions: OptionObj[];
  thumbnailUrl?: string;
  playersCorrect?: string[];
  playersWrong?: string[];
  startTime?: number;
  answerTimes?: number[];
}

interface QuestionStringObj {
  question: string;
}

interface QuestionIdObj {
  questionId: number;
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
  thumbnailUrl: string;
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

interface PlayerObj {
  playerId: number;
  playerName: string;
  score: number;
  gameId: number;
}

interface PlayerIdObj {
  playerId: number;
}

interface PlayerStatusObj {
  state: Game;
  numQuestions: number;
  atQuestion: number;
}

interface PlayerQuestionInfoObj {
  questionId: number;
  question: string;
  timeLimit: number;
  points: number;
  answerOptions: PlayerOptionObj[];
  thumbnailUrl?: string;
}

interface PlayerOptionObj {
  answerId?: number;
  answer: string;
  colour?: string;
}
interface GameObj {
  gameId: number;
  state: Game;
  players: string[];
  atQuestion: number;
  metadata: QuizObj;
  music: string;
  autoStartNum: number;
}

interface MusicStatusObj {
  gameId: number;
  music: string;
}

interface GameStatusObj {
  state: Game;
  players: string[];
  atQuestion: number;
  metadata: QuizObj;
}

interface GameIdObj {
  gameId: number;
}

interface QuestionResultObj {
  questionId: number;
  playersCorrect: string[];
  averageAnswerTime: number;
  percentCorrect: number;
}

interface PlayerFinalScoreObj {
  playerName: string;
  score: number;
}

interface GameFinalResultObj {
  usersRankedByScore: PlayerFinalScoreObj[];
  questionResults: QuestionResultObj[];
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
  QuestionStringObj,
  QuestionIdObj,
  OptionObj,
  PlayerObj,
  PlayerIdObj,
  PlayerStatusObj,
  PlayerQuestionInfoObj,
  GameObj,
  GameIdObj,
  GameStatusObj,
  MusicStatusObj,
  QuestionResultObj,
  PlayerFinalScoreObj,
  GameFinalResultObj,
};
