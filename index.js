const express = require('express');
const _ = require('lodash');
const axios = require('axios');
const JSON5 = require('json5');
const semver = require('semver');
const minimist = require('minimist');

const argv = minimist(process.argv.slice(2));
const PORT = Number(argv.port) || Number(process.env.PORT) || 3000;

const defaults = JSON5.parse('{ upstream: "https://example.com/status", timeout: 5000 }');
const config = _.defaults({}, { upstream: process.env.UPSTREAM_URL }, defaults);

const app = express();

app.get('/health', (req, res) => {
  res.json({ status: 'ok', node: process.version, satisfiesEngine: semver.satisfies(process.versions.node, '>=18') });
});

app.get('/upstream', async (req, res) => {
  try {
    const response = await axios.get(config.upstream, { timeout: config.timeout });
    res.json({ upstreamStatus: response.status });
  } catch {
    res.status(502).json({ error: 'upstream request failed' });
  }
});

app.listen(PORT, () => {
  console.log(`listening on ${PORT}`);
});
