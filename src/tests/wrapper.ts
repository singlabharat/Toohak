import { ResponseObj } from '../interface';
import request from 'sync-request-curl';
import { port, url } from '../config.json';
const SERVER_URL = `${url}:${port}`;
const TIMEOUT_MS = 5 * 1000;
/**
 * Wrapper function to make POST requests
 *
 * @param {string} route
 * @param {object} headers
 * @param {object} json
 *
 * @returns {object}
 *   {object} body
 *   {integer} statusCode
 */
const post = (route: string, headers: any, json: any): ResponseObj => {
  const res = request('POST', SERVER_URL + route, {
    headers,
    json,
    timeout: TIMEOUT_MS,
  });
  return { body: JSON.parse(String(res.body)), statusCode: res.statusCode };
};

/**
 * Wrapper function to make GET requests
 *
 * @param {string} route
 * @param {object} headers
 *
 * @returns {object}
 *   {object} body
 *   {integer} statusCode
 */
const get = (route: string, headers: any): ResponseObj => {
  const res = request('GET', SERVER_URL + route, {
    headers,
    timeout: TIMEOUT_MS,
  });
  return { body: JSON.parse(String(res.body)), statusCode: res.statusCode };
};

/**
 * Wrapper function to make PUT requests
 *
 * @param {string} route
 * @param {object} headers
 * @param {object} json
 *
 * @returns {object}
 *   {object} body
 *   {integer} statusCode
 */
const put = (route: string, headers: any, json: any): ResponseObj => {
  const res = request('PUT', SERVER_URL + route, {
    headers,
    json,
    timeout: TIMEOUT_MS,
  });
  return { body: JSON.parse(String(res.body)), statusCode: res.statusCode };
};

/**
 * Wrapper function to make DELETE requests
 *
 * @param {string} route
 * @param {object} headers
 *
 * @returns {object}
 *   {object} body
 *   {integer} statusCode
 */
const del = (route: string, headers: any): ResponseObj => {
  const res = request('DELETE', SERVER_URL + route, {
    headers,
    timeout: TIMEOUT_MS,
  });
  return { body: JSON.parse(String(res.body)), statusCode: res.statusCode };
};

export { put, get, del, post };
