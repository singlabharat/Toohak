/** Importing Packages!
 * importing getData function from dataStore.js file.
 * importing isEmail function from validator package (npm).
 */

import { getData } from "./dataStore";
import isEmail from 'validator/lib/isEmail';

/** Checks for already existing email address.
 * 
 * This function returns -1 if the email address already exists. If not, it 
 * returns 1.
 * 
 * @param {String} email 
 * @returns {Number}
 */

export function ifEmailAddressExists(email){
  const data = getData();
  const userExists = data.users.find((user) => user.email === email);
  if (userExists){
    return -1;
  }
  else {
    return 1;
  }
}

/** Checks if email address is valid.
 * 
 * This function uses isEmail function from npm package validator.
 * If the email is correct according to that, it return 1 else -1.
 * 
 * @param {String} email 
 * @returns {Number}
 */

export function ifEmailAddressValid(email){
  if (!isEmail(email)){
    return -1;
  }
  else {
    return 1;
  }
}

/** Checks if Name has valid characters.
 * 
 * I have a string called ok_str which contains all the lower case letters,
 * upper case letters, space, hyphen, apostrophes.
 * Using find function, I return the validity of the characters.
 * 
 * @param {String} name
 * @returns {Number}
 */

export function ifNameCharactersValid(name){

  const ok_str = "QWERTYUIOPASDFGHJKLZXCVBNMqwertyuiopasdfghjklzxcvbnm -'";

  for (let index = 0; index < name.length; index++) {
    const element = name[index];
    
    if (!ok_str.includes(element)) {
      return -1;
    }
  }
  return 1;
}

/** Checks if length of Name is valid.
 * 
 * If length of Name is less than 2 or greater than 20, 
 * this function returns -1, else 1.
 * @param {String} name
 * @returns {Number}
 */

export function ifNameLengthIsValid(name){
  if (name.length < 2 || name.length > 20) {
    return -1;
  }
  return 1;
}

/** Checks if length of password is valid.
 * If length of password is less than 8, 
 * this function returns -1, else 1.
 * 
 * @param {String} password 
 * @returns {Number}
 */

export function ifPasswordLengthIsValid(password){
  if (password.length < 8) {
    return -1;
  }
  return 1;
}

/** Checks if characters of password are valid.
 * 
 * I have created a check_str string which contain all the letters.
 * I also use a string which contains all the numbers.
 * If no character is found in these strings, the function returns -1,
 * else 1.
 * @param {String} password
 * @returns {Number}
 */

export function ifPasswordCharactersValid(password){
  let count_number = 0;
  let count_letter = 0;
  const check_str = "qwertyuiopasdfghjklzxcvbnmQWERTYUIOPASDFGHJKLZXCVBNM";
  for (let index = 0; index < password.length; index++) {
    const element = password[index];

    if (check_str.includes(element)) {
      count_letter += 1;
    }
    else if ("1234567890".includes(element)) {
      count_number += 1;
    }
  }

  if (count_letter === 0 || count_number === 0) {
    return -1;
  }
  return 1;
}

