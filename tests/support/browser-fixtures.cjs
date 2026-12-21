const { expect } = require('@playwright/test');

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

async function chooseExercise(page, name, displayedName = name) {
  const row = page.locator('.ex-row').first();
  const input = row.locator('.ex-search-input');
  await expect(input).toBeVisible();
  await input.fill(name);
  const option = row.locator(`.ex-picker-option[data-exercise-name="${name}"]`);
  await expect(option).toBeVisible();
  await option.click();
  await expect(input).toHaveValue(displayedName);
}

async function openFitnessPlanCard(page, view) {
  const card=page.locator(`details[data-fitness-plan-card="${view}"]`);
  await expect(card).toBeVisible();
  if (!(await card.evaluate((element) => element.open))) {
    await card.locator(':scope > summary').click();
  }
  await expect(card).toHaveAttribute('open','');
  return card;
}

module.exports = { fulfillJson, blockExternalScripts, chooseExercise, openFitnessPlanCard };
