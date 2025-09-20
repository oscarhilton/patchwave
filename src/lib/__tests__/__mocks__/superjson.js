// Mock for superjson to avoid ESM issues in Jest
module.exports = {
  serialize: data => JSON.stringify(data),
  deserialize: data => JSON.parse(data),
  stringify: data => JSON.stringify(data),
  parse: data => JSON.parse(data),
};
