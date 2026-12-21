function fulfillJson(route, payload, status = 200) {
  return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(payload) });
}

// Keep the document and styles available, but prevent external JavaScript
// from replacing the initial server/static rendering during first-paint tests.
function blockExternalScripts(page) {
  return page.route('**/*', route => {
    const pathname = new URL(route.request().url()).pathname;
    if (/\.js$/i.test(pathname)) return route.abort();
    return route.continue();
  });
}

module.exports = { fulfillJson, blockExternalScripts };
