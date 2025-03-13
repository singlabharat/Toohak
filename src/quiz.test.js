import { adminQuizCreate, adminQuizRemove, adminQuizList } from './quiz.js';

import { clear } from './other.js';
import { adminAuthRegister } from './auth.js';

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
