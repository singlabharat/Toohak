import { getData } from './dataStore';

import { EmptyObj } from './interface';

/**
 * Reset the state of the application back to the start.
 *
 * @returns {Object}
 */

const clear = (): EmptyObj => {
  const data = getData();
  data.users = [];
  data.quizzes = [];
  data.games = [];
  data.sessionMap = {};
  data.players = [];
  return {};
};

/**
 * Change the status of the music.
 *
 * @returns {Object}
 */
const changeMusicStatus = (status: string): EmptyObj => {
  return {}
} 
export { clear };
