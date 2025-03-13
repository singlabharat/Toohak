import { clear } from "./other";
import { adminAuthRegister } from "./auth";
import { adminQuizCreate } from "./quiz";
describe('clear', () => {
  test('Resets users and quizzes to empty arrays', () => {
    const id1 = adminAuthRegister("maanit@gmail.com", "Apple@123", "Maanit", "Goyal");
    const id2 = adminAuthRegister("maanit2@gmail.com", "Applee@1231100", "Maruthi", "Goyal");
    adminQuizCreate(id1.userId, "quiz1", "created quiz1");
    adminQuizCreate(id2.userId, "quiz2", "created quiz2");
    expect(clear()).toStrictEqual({});
  })
})