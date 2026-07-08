var fs = require("fs");
var path = require("path");
var neo4jConnection = require("../neo4j-connection");

function splitCypher(content) {
  return content
    .split(";")
    .map(function (statement) {
      return statement.trim();
    })
    .filter(Boolean);
}

async function runFile(fileName) {
  var filePath = path.join(__dirname, "..", "cypher", fileName);
  var statements = splitCypher(fs.readFileSync(filePath, "utf8"));

  for (var index = 0; index < statements.length; index += 1) {
    await neo4jConnection.write(statements[index]);
  }

  console.log(fileName + ": " + statements.length + " comandos executados");
}

(async function () {
  try {
    await neo4jConnection.getServerInfo();
    console.log("Connection established");
    await runFile("01_schema.cypher");
    await runFile("02_seed.cypher");
    await runFile("05_validacao.cypher");
  } catch (error) {
    console.error("Falha ao preparar a base Neo4j Aura:");
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await neo4jConnection.closeDriver();
  }
})();
