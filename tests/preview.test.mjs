import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { serve } from "../tools/dev.mjs";

async function request(url, method = "GET", host = "127.0.0.1:5173") {
  const headers = {};
  const response = {
    status: 200,
    setHeader(name, value) {
      headers[name] = value;
    },
    writeHead(status) {
      this.status = status;
      return this;
    },
    end(body) {
      return { status: this.status, headers, body };
    },
  };
  return serve({ url, method, headers: { host } }, response);
}

test("Vorschau liefert alle Seiten und sperrt GitHub-Anfragen", async () => {
  for (const url of ["/", "/index.html", "/wochenuebersicht.html", "/script.js", "/styles.css"]) {
    const { status, headers, body } = await request(url);
    assert.equal(status, 200);
    assert.match(headers["Content-Security-Policy"], /connect-src 'none'/);
    assert.ok(body.length > 0);
  }
  assert.match((await request("/styles.css")).body, /Lokale Vorschau/);
});

test("Kalender bleibt inklusive beider JSON-Blöcke unverändert", async () => {
  const { body } = await request("/wochenuebersicht.html");
  assert.equal(body, await readFile("wochenuebersicht.html", "utf8"));
  for (const id of ["kalender-daten", "github-konfiguration"]) {
    const start = `<script id="${id}" type="application/json">`;
    const parts = body.split(start);
    assert.equal(parts.length, 2);
    JSON.parse(parts[1].split("</script>")[0]);
  }
});

test("Keine Projektinterna, Schreibzugriffe oder fremden Hosts", async () => {
  for (const url of ["/.git/config", "/../package.json", "/.env", "/tools/dev.mjs"]) {
    assert.equal((await request(url)).status, 404);
  }
  assert.equal((await request("/", "PUT")).status, 405);
  assert.equal((await request("/", "GET", "example.org")).status, 403);
});

test("Falsches Passwort zeigt einen Fehler und öffnet keinen Kalender", async () => {
  const fields = {
    "login-formular": {
      addEventListener(event, callback) {
        assert.equal(event, "submit");
        this.submit = callback;
      },
    },
    passwort: { value: "absichtlich-falsch", select() {} },
    fehlermeldung: {},
  };
  const window = { location: { href: "index.html" } };
  const document = { getElementById: (id) => fields[id] };
  runInNewContext((await request("/script.js")).body, { document, window });
  fields["login-formular"].submit({ preventDefault() {} });
  assert.equal(fields.fehlermeldung.textContent, "Das Passwort stimmt noch nicht.");
  assert.equal(window.location.href, "index.html");
});
