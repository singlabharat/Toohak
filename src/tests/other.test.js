import { clear } from "../other";
import { adminAuthRegister } from "../auth";
import { adminQuizCreate, adminQuizList } from "../quiz";

describe('clear', () => {
  test('Resets users and quizzes to empty arrays', () => {

    const id1 = adminAuthRegister("maanit@gmail.com", "Apple@123", "Maanit", "Goyal");
    const id2 = adminAuthRegister("maanit2@gmail.com", "Applee@1231100", "Maruthi", "Goyal");

    adminQuizCreate(id1.userId, "quiz1", "created quiz1");
    adminQuizCreate(id2.userId, "quiz2", "created quiz2");

    expect(clear()).toStrictEqual({});
  });

  test('Calling clear multiple times does not cause errors', () => {

    expect(clear()).toStrictEqual({});
    expect(clear()).toStrictEqual({});  
  });

  test('After clearing, new users and quizzes can be created', () => {

    const id1 = adminAuthRegister("maanit@gmail.com", "Apple@123", "Maanit", "Goyal");
    const id2 = adminAuthRegister("maanit2@gmail.com", "Applee@1231100", "Maruthi", "Goyal");

    clear();

    const id3 = adminAuthRegister("newuser@gmail.com", "NewPass@123", "Muthal", "Goyal");
    const quiz = adminQuizCreate(id3.userId, "new quiz", "testing quiz creation");

    const quizzes = adminQuizList(id3.userId);

    expect(quizzes).toStrictEqual({
      quizzes: [
        { quizId: quiz.quizId, name: "new quiz" }
      ]
    });
  });

  test('After clearing, fetching quiz list should return empty for any user', () => {

    clear();

    const id4 = adminAuthRegister("testuser@gmail.com", "Test@1234", "Maharani", "Goyal");
    
    expect(adminQuizList(id4.userId)).toStrictEqual({ quizzes: [] });
  });

});