const { defineConfig } = require("cypress");
module.exports = defineConfig({
  e2e: { baseUrl: "https://d1ls75i2eksje9.cloudfront.net", supportFile: false },
  env: { apiUrl: "https://6f6iqwa6jl.execute-api.eu-central-1.amazonaws.com" },
});
