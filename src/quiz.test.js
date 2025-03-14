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


/*
----------------------------
Testing for adminQuizCreate
----------------------------
*/

beforeEach(() => {
	clear();
});

describe('adminQuizCreate', () => {
	describe('Error cases', () => {
		const invalidId = 999999;
		const invalidName = 'badName$$';
		const shortName = 'no';
		const longName = 'super long quiz name that is way too long and not allowed';
		const longDescription = 'super long quiz description aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
		test('invalid userId', () => {
			const user = adminAuthRegister('email@sample.com', 'Password@123', 'Vidumini', 'Malalagama');
			expect(adminQuizCreate(invalidId, 'name', 'description')).toEqual({ error: expect.any(String) });
		});

		test('invalid characters in quiz name', () => {
			const user = adminAuthRegister('email@sample.com', 'Password@123', 'Vidumini', 'Malalagama');
			expect(adminQuizCreate(user.userId, invalidName, 'description')).toEqual({ error: expect.any(String) });
		});

		test('quiz name length too short', () => {
			const user = adminAuthRegister('email@sample.com', 'Password@123', 'Vidumini', 'Malalagama');
			expect(adminQuizCreate(user.userId, shortName, 'description')).toEqual({ error: expect.any(String) });
		});

		test('quiz name length too long', () => {
			const user = adminAuthRegister('email@sample.com', 'Password@123', 'Vidumini', 'Malalagama');
			expect(adminQuizCreate(user.userId, longName, 'description')).toEqual({ error: expect.any(String) });
		});

		test('quiz name already in-use', () => {
			const user = adminAuthRegister('email@sample.com', 'Password@123', 'Vidumini', 'Malalagama');
			const quiz1 = adminQuizCreate(user.userId, 'Quiz name', 'quiz description');
			expect(adminQuizCreate(user.userId, 'Quiz name', 'quiz name duplicate')).toEqual({ error: expect.any(String) });
		});

		test('description length too long', () => {
			const user = adminAuthRegister('email@sample.com', 'Password@123', 'Vidumini', 'Malalagama');
			expect(adminQuizCreate(user.userId, 'name', longDescription)).toEqual({ error: expect.any(String) });
		});
	});
	describe('Successful cases', () => {
		test('creates quiz', () => {
			const user = adminAuthRegister('email@sample.com', 'Password@123', 'Vidumini', 'Malalagama');
			expect(adminQuizCreate(user.userId, 'Quiz', 'Description')).toEqual({ quizId: expect.any(Number) });
		});
	});
});