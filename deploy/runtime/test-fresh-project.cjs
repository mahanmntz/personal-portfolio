// Preload this ONLY in the local smoke-test process to emulate a publication
// without making any changes to the real dataset. Run deploy/runtime/smoke-test.sh.
const fs = require("node:fs");
const nativeFetch = global.fetch;
const fixturePath = process.env.PORTFOLIO_SMOKE_FIXTURE;
if (!fixturePath) throw new Error("PORTFOLIO_SMOKE_FIXTURE is required");

global.fetch = (resource, init) => {
  const url = new URL(resource instanceof Request ? resource.url : String(resource));
  if (
    url.hostname === "jcqmv8tv.api.sanity.io" &&
    url.pathname.endsWith("/data/query/production") &&
    url.searchParams.get("$slug") === JSON.stringify("runtime-smoke-project")
  ) {
    if (url.searchParams.get("perspective") !== "published") {
      throw new Error("Runtime query must request only published content");
    }
    const result = JSON.parse(fs.readFileSync(fixturePath, "utf8"));
    return Promise.resolve(Response.json({ result, ms: 1 }, {
      headers: { "Cache-Control": "no-store" },
    }));
  }
  return nativeFetch(resource, init);
};
