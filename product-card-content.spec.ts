import { expect, test } from '@playwright/test';
import { ShopPage } from './pages/ShopPage';

const productIds = [
  'canvas-tote',
  'ceramic-mug',
  'desk-lamp',
  'linen-notebook',
  'pour-over-kit',
  'wool-throw',
];

test.describe('Product card content', () => {
  let shop: ShopPage;

  test.beforeEach(async ({ page }) => {
    shop = new ShopPage(page);
    await shop.goto();
  });

  test.afterEach(async ({ page }) => {
    await page.close();
  });

  test('asserts every product has a non-empty title, price, image, and button', async () => {
    for (const productId of productIds) {
      const title = shop.productTitle(productId);
      const price = shop.productPrice(productId);
      const image = shop.productImage(productId);
      const button = shop.addButton(productId);

      await expect(title).toBeVisible();
      await expect(title).not.toHaveText('');

      await expect(price).toBeVisible();
      await expect(price).toContainText('$');
      await expect(price).not.toHaveText('');

      await expect(image).toBeVisible();
      await expect(image).toHaveAttribute('src', /data:image\/svg\+xml/);
      await expect(image).not.toHaveAttribute('alt', '');

      await expect(button).toBeVisible();
      await expect(button).not.toHaveText('');
    }
  });
});
