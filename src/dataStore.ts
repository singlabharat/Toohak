// YOU MAY MODIFY THIS OBJECT BELOW
import { DataStore, EmptyObj } from "./interface";
const data: DataStore = {
  users: [],
  quizzes: [],
  sessionMap: {},
};

import fs from "fs";
const database = __dirname + "/database.json";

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

// Use getData() to access the data
const getData = () => {
  return data;
};

const loadData = (): EmptyObj => {
  if (!fs.existsSync(database)) {
    const newData: DataStore = {
      users: [],
      quizzes: [],
      sessionMap: {},
    };
    fs.writeFileSync(database, JSON.stringify(newData));
  }
  const json = fs.readFileSync(database);
  const dataStore = JSON.parse(String(json));
  data.users = dataStore.users;
  data.quizzes = dataStore.quizzes;
  data.sessionMap = {};

  return {};
};

const saveData = (data: DataStore): EmptyObj => {
  let json = JSON.stringify(data);
  fs.writeFileSync(database, json);
  return {};
};

export { getData, loadData, saveData };
