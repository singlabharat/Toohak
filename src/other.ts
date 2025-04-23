import { getData } from './dataStore';
import { getGameFromGameId } from './helper';

import { EmptyObj, MusicStatusObj } from './interface';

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
 * @param {number} gameId
 * @param {string} status
 * @returns {Object}
 */
const changeMusicStatus = (gameId: number, status: string): MusicStatusObj => {
  const game = getGameFromGameId(gameId);
  if (!game) throw new Error("Game doesn't exists!");
  status = status.toLowerCase();
  if (status !== 'on' && status !== 'off') {
    throw new Error(`${status} can just be On/Off`);
  }
  if (game.music.toLowerCase() === status) {
    throw new Error(`Music already in ${status} state`);
  }
  if (status === 'on') game.music = 'Off';
  else game.music = 'On';
  return {
    gameId: gameId,
    music: game.music,
  };
};
export { clear, changeMusicStatus };
