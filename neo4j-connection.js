var fs = require("fs");
var path = require("path");
var neo4j = require("neo4j-driver");

var ROOT = __dirname;
var DEFAULT_URI = "neo4j+s://5933edbc.databases.neo4j.io";
var DEFAULT_USER = "5933edbc";
var DEFAULT_DATABASE = "neo4j";
var driverInstance = null;

function loadDotEnv() {
  var envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return;

  var lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  lines.forEach(function (line) {
    var trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    var separator = trimmed.indexOf("=");
    if (separator < 0) return;

    var key = trimmed.slice(0, separator).trim();
    var value = trimmed.slice(separator + 1).trim();
    value = value.replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = value;
  });
}

loadDotEnv();

function getConfig() {
  var user = process.env.NEO4J_USER || process.env.NEO4J_USERNAME || DEFAULT_USER;
  var database = process.env.NEO4J_DATABASE || DEFAULT_DATABASE;

  return {
    uri: process.env.NEO4J_URI || DEFAULT_URI,
    user: user,
    password: process.env.NEO4J_PASSWORD || "",
    database: database
  };
}

function isConfigured() {
  var config = getConfig();
  return Boolean(config.uri && config.user && config.password && config.password !== "<password>");
}

function getDriver() {
  var config = getConfig();
  if (!isConfigured()) {
    throw new Error("Configure NEO4J_PASSWORD no arquivo .env antes de conectar ao Neo4j Aura.");
  }

  if (!driverInstance) {
    driverInstance = neo4j.driver(
      config.uri,
      neo4j.auth.basic(config.user, config.password),
      { disableLosslessIntegers: true }
    );
  }

  return driverInstance;
}

function toJsonValue(value) {
  if (value === null || value === undefined) return value;
  if (neo4j.isInt(value)) return value.toNumber();
  if (Array.isArray(value)) return value.map(toJsonValue);
  if (value.properties) return toJsonValue(value.properties);
  if (typeof value.toString === "function" && value.year && value.month && value.day) return value.toString();
  if (typeof value === "object") {
    return Object.keys(value).reduce(function (acc, key) {
      acc[key] = toJsonValue(value[key]);
      return acc;
    }, {});
  }
  return value;
}

function recordToObject(record) {
  return record.keys.reduce(function (acc, key) {
    acc[key] = toJsonValue(record.get(key));
    return acc;
  }, {});
}

async function run(cypher, params, accessMode) {
  var config = getConfig();
  var session = getDriver().session({
    database: config.database,
    defaultAccessMode: accessMode || neo4j.session.READ
  });

  try {
    var result = await session.run(cypher, params || {});
    return result.records.map(recordToObject);
  } finally {
    await session.close();
  }
}

async function write(cypher, params) {
  return run(cypher, params, neo4j.session.WRITE);
}

async function getServerInfo() {
  return getDriver().getServerInfo();
}

async function verifyConnection() {
  var rows = await run("RETURN 1 AS ok");
  return {
    ok: Boolean(rows[0] && rows[0].ok),
    database: getConfig().database
  };
}

async function closeDriver() {
  if (!driverInstance) return;
  await driverInstance.close();
  driverInstance = null;
}

module.exports = {
  getConfig: getConfig,
  isConfigured: isConfigured,
  getDriver: getDriver,
  getServerInfo: getServerInfo,
  verifyConnection: verifyConnection,
  run: run,
  write: write,
  closeDriver: closeDriver,
  neo4j: neo4j
};
