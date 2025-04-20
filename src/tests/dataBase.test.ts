//ALL TESTS CONDUCTED UTILISE MOCK FILES
import fs from 'fs';
import { loadData } from '../dataStore';
const samplePath = __dirname + '/sample.json';
beforeEach(() => {
  // Deletes sample file prior to testing
  if (fs.existsSync(samplePath)) {
    fs.unlinkSync(samplePath);
  }
});

afterAll(() => {
  // Deletes sample file prior to testing
  if (fs.existsSync(samplePath)) {
    fs.unlinkSync(samplePath);
  }
});

describe('loadData', () => {
  test('Creates file when attempting to load non-existent file', () => {
    expect(fs.existsSync(samplePath)).toStrictEqual(false);
    loadData(samplePath);
    expect(fs.existsSync(samplePath)).toStrictEqual(true);
  });
});
