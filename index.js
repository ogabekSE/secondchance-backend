const natural = require("natural");
const { start } = require("./app");

const tokenizer = new natural.WordTokenizer();
const bootstrapTokens = tokenizer.tokenize("Second chance marketplace ready");

if (bootstrapTokens.length === 0) {
  console.warn("Tokenizer bootstrap produced no tokens.");
}

const port = process.env.PORT || 5000;

start(port).catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
