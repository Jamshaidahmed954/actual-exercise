import type { Locator, Page } from '@playwright/test';

export class WelcomeBackPanel {
  readonly page: Page;
  readonly panel: Locator;
  readonly heading: Locator;
  readonly dismissButton: Locator;
  readonly uncategorizedSummary: Locator;
  readonly reviewButton: Locator;
  readonly overspentList: Locator;
  readonly goToBudgetButton: Locator;
  readonly reviewModal: Locator;

  constructor(page: Page) {
    this.page = page;
    this.panel = page.getByTestId('welcome-back-panel');
    this.heading = this.panel.getByRole('heading', { name: 'Welcome back' });
    this.dismissButton = this.panel.getByRole('button', {
      name: 'Dismiss welcome back panel',
    });
    this.uncategorizedSummary = this.panel.getByTestId(
      'welcome-back-uncategorized',
    );
    this.reviewButton = this.panel.getByRole('button', { name: 'Review' });
    this.overspentList = this.panel.getByRole('list', {
      name: 'Overspent this month',
    });
    this.goToBudgetButton = this.panel.getByRole('button', {
      name: 'Go to budget',
    });
    this.reviewModal = page.getByRole('dialog', {
      name: 'Review uncategorized transactions',
    });
  }

  reviewCategoryInput(payee: string) {
    return this.reviewModal.getByLabel(`Category for ${payee}`);
  }

  /**
   * Simulates time away the way QA tooling does: set the budget's
   * `welcomeBack.lastSeen` local pref, then reopen the budget on the current
   * page.
   */
  async reopenBudgetLastSeenOn(lastSeen: string) {
    await this.page.evaluate(value => {
      const key = Object.keys(localStorage).find(k =>
        k.endsWith('-welcomeBack.lastSeen'),
      );
      if (!key) {
        throw new Error('welcomeBack.lastSeen pref was never written');
      }
      localStorage.setItem(key, JSON.stringify(value));
    }, lastSeen);
    await this.page.reload();
    // Wait for the budget to load on whichever page it reopens to.
    await this.page.getByText('All accounts').first().waitFor();
  }
}
