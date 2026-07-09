import { expect, test } from '@playwright/test';
import { ShopPage } from './pages/ShopPage';

test.describe('Harbor Market cross-browser behavior', () => {
  let shop: ShopPage;

  test.beforeEach(async ({ page }) => {
    shop = new ShopPage(page);
    await shop.goto();
  });

  test.afterEach(async ({ page }) => {
    await page.close();
  });

  test('renders the same product catalog and empty cart state', async ({ page }) => {
    await expect(shop.productCards).toHaveCount(6);
    await shop.expectEmptyCart();

    await expect(shop.productInventory('canvas-tote')).toHaveText('12 available');
    await expect(shop.productPrice('canvas-tote')).toHaveText('$18.00');
    await expect(shop.productInventory('wool-throw')).toHaveText('Out of stock');
    await expect(shop.addButton('wool-throw')).toBeDisabled();
  });

  test('adds products to the cart and calculates totals consistently', async ({ page }) => {
    await shop.addToCart('canvas-tote');
    await shop.addToCart('ceramic-mug');

    await expect(shop.cartLine('canvas-tote')).toBeVisible();
    await expect(shop.cartLine('ceramic-mug')).toBeVisible();
    await expect(shop.cartCount).toContainText('2');
    await shop.expectTotals({
      subtotal: '$32.50',
      tax: '$2.28',
      shipping: '$6.99',
      total: '$41.77',
    });
  });

  test('updates quantities, removes items, and returns to empty totals', async ({ page }) => {
    await shop.addToCart('canvas-tote');
    await shop.incrementQuantity('canvas-tote');

    await expect(shop.quantity('canvas-tote')).toHaveValue('2');
    await expect(shop.lineTotal('canvas-tote')).toHaveText('$36.00');
    await expect(shop.subtotal).toHaveText('$36.00');
    await expect(shop.total).toHaveText('$45.51');

    await shop.removeItem('canvas-tote');

    await shop.expectEmptyCart();
  });

  test('prevents shoppers from exceeding available inventory', async ({ page }) => {
    await shop.addToCart('pour-over-kit');
    await shop.incrementQuantity('pour-over-kit');
    await shop.incrementQuantity('pour-over-kit');

    await expect(shop.quantity('pour-over-kit')).toHaveValue('3');
    await expect(shop.incrementButton('pour-over-kit')).toBeDisabled();
    await expect(shop.addButton('pour-over-kit')).toBeDisabled();
    await expect(shop.addButton('pour-over-kit')).toHaveText('Max in cart');
    await expect(shop.subtotal).toHaveText('$174.00');
    await expect(shop.shipping).toHaveText('Free');
  });

  test('signs in with local account fields and signs out', async () => {
    await shop.login('shopper@example.com', 'letmein123');

    await expect(shop.loginGreeting).toHaveText('Welcome, shopper@example.com');

    await shop.logoutButton.click();

    await expect(shop.loginEmail).toBeVisible();
    await expect(shop.loginSubmit).toBeDisabled();
  });

  test('searches products and shows matching results', async () => {
    await shop.search('coffee');

    await expect(shop.searchResultCount).toHaveText('1 results');
    await expect(shop.searchResult('pour-over-kit')).toBeVisible();
    await expect(shop.searchResults).toContainText('Pour Over Starter Kit');
    await expect(shop.searchResults).not.toContainText('Canvas Market Tote');

    await shop.search('not-a-product');

    await expect(shop.searchResultCount).toHaveText('0 results');
    await expect(shop.emptySearch).toHaveText('No products match your search.');
  });

  test('copies billing address to shipping when same-as-billing is selected', async () => {
    await expect(shop.shippingSameAsBilling).toBeChecked();

    await shop.fillBillingAddress();

    await shop.expectShippingMatchesBilling();
    await expect(shop.shippingFullName).toBeDisabled();
    await expect(shop.shippingAddressLine1).toBeDisabled();
  });

  test('allows a separate shipping address when same-as-billing is cleared', async () => {
    await shop.fillBillingAddress();
    await shop.shippingSameAsBilling.uncheck();

    await expect(shop.shippingFullName).toBeEnabled();
    await shop.fillShippingAddress();

    await expect(shop.shippingFullName).toHaveValue('QA Recipient');
    await expect(shop.shippingAddressLine1).toHaveValue('500 Automation Way');
    await expect(shop.shippingCity).toHaveValue('Seattle');
    await expect(shop.shippingState).toHaveValue('WA');
    await expect(shop.shippingPostalCode).toHaveValue('98101');
    await expect(shop.billingFullName).toHaveValue('Gonzalo Orellana');
  });
});
