import { expect, test } from '@playwright/test';
import { ShopPage } from './pages/ShopPage';

test.describe('Order confirmation', () => {
  let shop: ShopPage;

  test.beforeEach(async ({ page }) => {
    shop = new ShopPage(page);
    await shop.goto();
  });

  test.afterEach(async ({ page }) => {
    await page.close();
  });

  test('completes checkout, ensures shipping matches billing, and receives a confirmation number', async () => {
    await shop.completeCheckoutRequiredFields();

    await shop.shippingSameAsBilling.uncheck();
    await expect(shop.shippingSameAsBilling).not.toBeChecked();

    await shop.ensureShippingSameAsBillingChecked();
    await expect(shop.shippingSameAsBilling).toBeChecked();
    await shop.expectShippingMatchesBilling();

    await expect(shop.submitOrderButton).toBeEnabled();
    await shop.submitOrderButton.click();

    await expect(shop.orderConfirmation).toBeVisible();
    await expect(shop.orderConfirmationNumber).not.toHaveText('');
    await expect(shop.orderConfirmationNumber).toContainText('HM-');
  });
});
