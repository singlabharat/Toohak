/**
 * Reset the state of the application back to the start.
 *
 * @returns {Object}
 */

import { getData } from "./dataStore";
function clear(): Record<string, never> {
  const data = getData();
  data.users = [];
  data.quizzes = [];
  return {};
}

export { clear };
