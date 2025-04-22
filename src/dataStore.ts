// YOU MAY MODIFY THIS OBJECT BELOW
import { DataStore, EmptyObj } from './interface';
const data: DataStore = {
  users: [],
  quizzes: [],
  sessionMap: {},
  games: [],
  players: [],
};

import fs from 'fs';
const database = __dirname + '/database.json';

// YOU MAY MODIFY THIS OBJECT ABOVE

// YOU SHOULDNT NEED TO MODIFY THE FUNCTIONS BELOW IN ITERATION 1

/*
Example usage
  let store = getData()
  console.log(store) # Prints { 'names': ['Hayden', 'Tam', 'Rani', 'Giuliana', 'Rando'] }

  store.names.pop() // Removes the last name from the names array
  store.names.push('Jake') // Adds 'Jake' to the end of the names array

  console.log(store) # Prints { 'names': ['Hayden', 'Tam', 'Rani', 'Giuliana', 'Jake'] }
*/

/**
 * Returns the current in-memory data object.
 *
 * @returns {object} - The data object containing users, quizzes, and sessionMap
 */
const getData = () => {
  return data;
};

/**
 * Loads data from the database file into memory. If the file does not exist,
 * it creates a new one with default structure.
 *
 * @param {string} file - filepath of data (Will mosttly be dataBase)
 *
 * @returns {object} EmptyObj - after loading data
 */
const loadData = (file: string): EmptyObj => {
  if (!fs.existsSync(file)) {
    console.log('flag');
    const newData: DataStore = {
      users: [],
      quizzes: [],
      sessionMap: {},
      games: [],
      players: [],
    };
    fs.writeFileSync(file, JSON.stringify(newData));
  }
  const json = fs.readFileSync(file);
  const dataStore = JSON.parse(String(json));
  data.users = dataStore.users;
  data.quizzes = dataStore.quizzes;
  data.sessionMap = {};
  data.games = dataStore.games;
  data.players = dataStore.players;
  return {};
};

/**
 * Saves the current state of the in-memory data object to the file system.
 *
 * @returns {object} EmptyObj - upon successful save
 */
const saveData = (): EmptyObj => {
  const json = JSON.stringify(data, null, 1);
  fs.writeFileSync(database, json);
  return {};
};

export { getData, loadData, saveData };
