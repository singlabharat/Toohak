import { clear } from "./other";
import { getData } from "./dataStore";

describe('clear', () => {
  test('Resets users and quizzes to empty arrays', () => {
    const data = getData();
    data.users = [
      {userId : 1, email : "maanit@gmail.com", password : "Apple@123"},
      {userId : 2, email : "maanit.clone@gmail.com", password : "Aple@123"}
    ]

    data.quizzes = [
      {name : "quiz1", quizId : 1, description : "mock quiz"},
      {name : "quiz2", quizId : 2, description : "mock quiz 2"}
    ]
    
    expect(clear()).toStrictEqual({});
  })
})