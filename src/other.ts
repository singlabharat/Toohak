import { getData } from './dataStore';

import { EmptyObj } from './interface';

/**
 * Reset the state of the application back to the start.
 *
 * @returns {Object}
 */

<<<<<<< HEAD
<<<<<<< HEAD
import { getData } from './dataStore';
function clear(): Record<string, never> {
=======
const clear = (): EmptyObj => {
>>>>>>> d708d0f2c4b89dfcef18c5bb9aebf6ecc0a36cde
=======
const clear = (): EmptyObj => {
>>>>>>> d708d0f2c4b89dfcef18c5bb9aebf6ecc0a36cde
  const data = getData();
  data.users = [];
  data.quizzes = [];
  data.sessionMap = {};
  return {};
};

export { clear };
