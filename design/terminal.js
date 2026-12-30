const noop = (...args) => console.log(...args);
module.exports = new Proxy(noop, {
  get(_, prop) {
    if (prop in console && typeof console[prop] === "function") {
      return console[prop].bind(console);
    }
    return noop;
  }
});
