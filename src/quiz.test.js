import { adminQuizCreate, adminQuizRemove, adminQuizList } from './quiz.js';

import { clear } from './other.js';
import { adminAuthRegister, adminQuizList } from './auth.js';


/*
----------------------------
Testing for adminQuizRemove
----------------------------
*/

beforeEach(() => {
	clear();
});

describe('adminQuizRemove', () => {
	describe('error cases', () => {
		const INF = 1000000000;
		test('invalid user id', () => {
			expect(adminQuizRemove(INF, 1)).toEqual({ error: expect.any(String) });
		});
		test('invalid quiz id', () => {
			expect(adminQuizRemove(1, INF)).toEqual({ error: expect.any(String) });
		});
	});
	describe('success cases', () => {
		test('removes quiz', () => {
			const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
			const quiz = adminQuizCreate(user.userId, 'First Quiz', 'This is a test description');
			adminQuizRemove(user.userId, quiz.quizId);
			expect(adminQuizList(user.userId)).toEqual({ quizzes: [] });
		});
	});
});

/*
----------------------------
Testing for adminQuizList
----------------------------
*/

describe('adminQuizList', () => {
	describe('Successfull cases', () => {
		test('Provide list of all quizzes based on user id', () => {
			const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
			const quiz = adminQuizCreate(user.userId, 'First Quiz', 'This is a test description');
			const quiz2 = adminQuizCreate(user.userId, 'Second Quiz', 'This is the test description.');
			expect(adminQuizList(user.userId)).toStrictEqual({
				quizzes : [
				{
					quizId : quiz.quizId,
					name : expect.any(String)
				},
				{
					quizId : quiz2.quizId,
					name : expect.any(String)
				}
			]
			});
		});
	});
	describe('Failure cases', () => {
		test('Return error for invalid userId', () => {
			const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
			expect(adminQuizList(user.userId + 1)).toStrictEqual({error : expect.any(String)});
		})
	})
});