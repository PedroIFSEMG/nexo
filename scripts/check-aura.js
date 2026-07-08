var neo4jConnection = require("../neo4j-connection");

(async function () {
  try {
    var config = neo4jConnection.getConfig();
    var serverInfo = await neo4jConnection.verifyConnection();
    console.log("Connection established");
    console.log({
      uri: config.uri,
      user: config.user,
      database: config.database,
      serverInfo: serverInfo
    });
  } catch (error) {
    console.error("Neo4j Aura connection failed:");
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await neo4jConnection.closeDriver();
  }
})();
