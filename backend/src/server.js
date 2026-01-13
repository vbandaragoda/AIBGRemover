const http = require("http");
const app = require("./app");
const { getConfig } = require("./config/env");

const config = getConfig();
const PORT = config.PORT || 4000;

const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`Background removal service listening on port ${PORT}`);
});

