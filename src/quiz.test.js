import { adminQuizCreate, adminQuizRemove, adminQuizList, adminQuizInfo } from './quiz.js';

import { clear } from './other.js';
import { adminAuthRegister } from './auth.js';

beforeEach(() => {
	clear();
});

/*
----------------------------
Testing for adminQuizRemove
----------------------------
*/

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
Testing for adminQuizInfo
----------------------------
*/

describe('adminQuizInfo', () => {
	describe('error cases', () => {
		const INF = 1000000000;
		test('invalid user id', () => {
			expect(adminQuizInfo(INF, 1)).toEqual({ error: expect.any(String) });
		});
		test('invalid quiz id', () => {
			const user = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
			expect(adminQuizInfo(user.userId, INF)).toEqual({ error: expect.any(String) });
		});
	});

	describe('success cases', () => {
		test('gives quiz info', () => {
			const user1 = adminAuthRegister('email@sample.com', 'Password@123', 'Bharat', 'Singla');
			const user2 = adminAuthRegister('email2@sample.com', 'Password@12345', 'Brad', 'Singla');
			const quiz1 = adminQuizCreate(user1.userId, 'First Quiz', 'This is a test description');
			const quiz2 = adminQuizCreate(user1.userId, 'Second Quiz', '');

			expect(adminQuizInfo(user2.userId, quiz1.quizId)).toEqual({
				quizId: quiz1.quizId,
				name: 'First Quiz',
				timeCreated: expect.any(Number),
				timeLastEdited: expect.any(Number),
				description: 'This is a test description',
			});

			expect(adminQuizInfo(user1.userId, quiz2.quizId)).toEqual({
				quizId: quiz2.quizId,
				name: 'Second Quiz',
				timeCreated: expect.any(Number),
				timeLastEdited: expect.any(Number),
				description: '',
			});
		});
	});
});
