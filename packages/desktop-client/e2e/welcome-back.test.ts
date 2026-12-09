import type { Page } from '@playwright/test';

import { expect, test } from './fixtures';
import { ConfigurationPage } from './page-models/configuration-page';
import { Navigation } from './page-models/navigation';
import { WelcomeBackPanel } from './page-models/welcome-back-panel';

// Under Playwright the app's "today" is always 2017-01-01.
const SEVEN_DAYS_AGO = '2016-12-25';
const SIX_DAYS_AGO = '2016-12-26';

test.describe('Welcome back', () => {
  let page: Page;
  let welcomeBack: WelcomeBackPanel;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
    const configurationPage = new ConfigurationPage(page);

    await page.goto('/');
    await configurationPage.createTestFile();
    welcomeBack = new WelcomeBackPanel(page);
  });

  test.afterEach(async () => {
    await page?.close();
  });

  test('does not greet on the first open of a budget', async () => {
    await expect(welcomeBack.heading).toBeHidden();
  });

  test('does not greet after 6 days away', async () => {
    await welcomeBack.reopenBudgetLastSeenOn(SIX_DAYS_AGO);

    await expect(welcomeBack.heading).toBeHidden();
  });

  test('greets after 7 days away until dismissed', async () => {
    await welcomeBack.reopenBudgetLastSeenOn(SEVEN_DAYS_AGO);

    await expect(welcomeBack.heading).toBeVisible();

    await welcomeBack.dismissButton.click();

    await expect(welcomeBack.heading).toBeHidden();
  });

  test('shows how many transactions need a category, matching the top bar', async () => {
    const accountPage = await new Navigation(page).goToAccountPage(
      'Bank of America',
    );
    await accountPage.createSingleTransaction({
      payee: 'Kroger',
      debit: '12.34',
    });
    await accountPage.createSingleTransaction({
      payee: 'Fast Internet',
      debit: '50.00',
    });

    await welcomeBack.reopenBudgetLastSeenOn(SEVEN_DAYS_AGO);

    await expect(page.getByText('2 uncategorized transactions')).toBeVisible();
    await expect(welcomeBack.uncategorizedSummary).toHaveText(
      '2 transactions need a category',
    );
    await expect(welcomeBack.reviewButton).toBeVisible();
  });

  test('says all caught up when nothing needs a category', async () => {
    await welcomeBack.reopenBudgetLastSeenOn(SEVEN_DAYS_AGO);

    await expect(welcomeBack.uncategorizedSummary).toHaveText(
      'All caught up: every transaction has a category.',
    );
    await expect(welcomeBack.reviewButton).toBeHidden();
  });

  test("lists this month's overspent categories with their amounts", async () => {
    await welcomeBack.reopenBudgetLastSeenOn(SEVEN_DAYS_AGO);

    const clothing = welcomeBack.overspentList.getByRole('listitem', {
      name: 'Clothing',
    });
    await expect(clothing).toBeVisible();
    await expect(clothing).toContainText('-60.00');
    await expect(
      welcomeBack.overspentList.getByRole('listitem', { name: 'Food' }),
    ).toBeHidden();
  });

  test('Go to budget opens the budget page from anywhere', async () => {
    await new Navigation(page).goToReportsPage();
    await welcomeBack.reopenBudgetLastSeenOn(SEVEN_DAYS_AGO);

    await welcomeBack.goToBudgetButton.click();

    await expect(page).toHaveURL(/\/budget$/);
  });

  test('Review suggests a category for each uncategorized transaction', async () => {
    const accountPage = await new Navigation(page).goToAccountPage(
      'Bank of America',
    );
    await accountPage.createSingleTransaction({
      payee: 'Kroger',
      debit: '12.34',
    });
    await accountPage.createSingleTransaction({
      payee: 'Fast Internet',
      debit: '50.00',
    });
    await welcomeBack.reopenBudgetLastSeenOn(SEVEN_DAYS_AGO);

    await welcomeBack.reviewButton.click();

    await expect(welcomeBack.reviewModal).toBeVisible();
    await expect(welcomeBack.reviewModal.getByRole('listitem')).toHaveCount(2);
    await expect(welcomeBack.reviewCategoryInput('Kroger')).toHaveValue(
      'Clothing',
    );
    await expect(welcomeBack.reviewModal).toContainText(
      'Suggested from past transactions',
    );
    await expect(welcomeBack.reviewCategoryInput('Fast Internet')).toHaveValue(
      '',
    );

    await welcomeBack.reviewModal
      .getByRole('button', { name: 'Cancel' })
      .click();

    await expect(welcomeBack.reviewModal).toBeHidden();
    await expect(welcomeBack.uncategorizedSummary).toHaveText(
      '2 transactions need a category',
    );
  });
});
