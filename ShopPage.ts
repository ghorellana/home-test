import { expect, type Locator, type Page } from '@playwright/test';

type MoneyTotals = {
  subtotal: string;
  tax: string;
  shipping: string;
  total: string;
};

export class ShopPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly productCards: Locator;
  readonly emptyCart: Locator;
  readonly cartCount: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly shipping: Locator;
  readonly total: Locator;
  readonly loginEmail: Locator;
  readonly loginPassword: Locator;
  readonly loginSubmit: Locator;
  readonly loginGreeting: Locator;
  readonly logoutButton: Locator;
  readonly productSearch: Locator;
  readonly searchResults: Locator;
  readonly searchResultCount: Locator;
  readonly emptySearch: Locator;
  readonly shippingSameAsBilling: Locator;
  readonly billingFullName: Locator;
  readonly billingAddressLine1: Locator;
  readonly billingCity: Locator;
  readonly billingState: Locator;
  readonly billingPostalCode: Locator;
  readonly shippingFullName: Locator;
  readonly shippingAddressLine1: Locator;
  readonly shippingCity: Locator;
  readonly shippingState: Locator;
  readonly shippingPostalCode: Locator;
  readonly submitOrderButton: Locator;
  readonly orderConfirmation: Locator;
  readonly orderConfirmationNumber: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Harbor Market' });
    this.productCards = page.getByTestId('product-list').locator('article');
    this.emptyCart = page.getByTestId('empty-cart');
    this.cartCount = page.getByTestId('cart-count');
    this.subtotal = page.getByTestId('cart-subtotal');
    this.tax = page.getByTestId('cart-tax');
    this.shipping = page.getByTestId('cart-shipping');
    this.total = page.getByTestId('cart-total');
    this.loginEmail = page.getByTestId('login-email');
    this.loginPassword = page.getByTestId('login-password');
    this.loginSubmit = page.getByTestId('login-submit');
    this.loginGreeting = page.getByTestId('login-greeting');
    this.logoutButton = page.getByTestId('logout-button');
    this.productSearch = page.getByTestId('product-search');
    this.searchResults = page.getByTestId('search-results');
    this.searchResultCount = page.getByTestId('search-result-count');
    this.emptySearch = page.getByTestId('empty-search');
    this.shippingSameAsBilling = page.getByTestId('shipping-same-as-billing');
    this.billingFullName = page.getByTestId('billing-full-name');
    this.billingAddressLine1 = page.getByTestId('billing-address-line1');
    this.billingCity = page.getByTestId('billing-city');
    this.billingState = page.getByTestId('billing-state');
    this.billingPostalCode = page.getByTestId('billing-postal-code');
    this.shippingFullName = page.getByTestId('shipping-full-name');
    this.shippingAddressLine1 = page.getByTestId('shipping-address-line1');
    this.shippingCity = page.getByTestId('shipping-city');
    this.shippingState = page.getByTestId('shipping-state');
    this.shippingPostalCode = page.getByTestId('shipping-postal-code');
    this.submitOrderButton = page.getByTestId('submit-order');
    this.orderConfirmation = page.getByTestId('order-confirmation');
    this.orderConfirmationNumber = page.getByTestId('order-confirmation-number');
  }

  async goto() {
    await this.page.goto('/');
    await expect(this.heading).toBeVisible();
  }

  addToCart(productId: string) {
    return this.page.getByTestId(`add-to-cart-${productId}`).click();
  }

  incrementQuantity(productId: string) {
    return this.page.getByTestId(`increment-${productId}`).click();
  }

  removeItem(productId: string) {
    return this.page.getByTestId(`remove-${productId}`).click();
  }

  productInventory(productId: string) {
    return this.page.getByTestId(`inventory-${productId}`);
  }

  productPrice(productId: string) {
    return this.page.getByTestId(`price-${productId}`);
  }

  productTitle(productId: string) {
    return this.page.getByTestId(`product-title-${productId}`);
  }

  productImage(productId: string) {
    return this.page.getByTestId(`product-image-${productId}`);
  }

  cartLine(productId: string) {
    return this.page.getByTestId(`cart-line-${productId}`);
  }

  quantity(productId: string) {
    return this.page.getByTestId(`quantity-${productId}`);
  }

  lineTotal(productId: string) {
    return this.page.getByTestId(`line-total-${productId}`);
  }

  addButton(productId: string) {
    return this.page.getByTestId(`add-to-cart-${productId}`);
  }

  incrementButton(productId: string) {
    return this.page.getByTestId(`increment-${productId}`);
  }

  searchResult(productId: string) {
    return this.page.getByTestId(`search-result-${productId}`);
  }

  async login(email: string, password: string) {
    await this.loginEmail.fill(email);
    await this.loginPassword.fill(password);
    await this.loginSubmit.click();
  }

  async search(query: string) {
    await this.productSearch.fill(query);
  }

  async fillBillingAddress() {
    await this.billingFullName.fill('Gonzalo Orellana');
    await this.billingAddressLine1.fill('123 Market Street');
    await this.billingCity.fill('Austin');
    await this.billingState.fill('TX');
    await this.billingPostalCode.fill('78701');
  }

  async ensureShippingSameAsBillingChecked() {
    if (!(await this.shippingSameAsBilling.isChecked())) {
      await this.shippingSameAsBilling.check();
    }
  }

  async completeCheckoutRequiredFields() {
    await this.login('shopper@example.com', 'letmein123');
    await this.addToCart('canvas-tote');
    await this.fillBillingAddress();
  }

  async fillShippingAddress() {
    await this.shippingFullName.fill('QA Recipient');
    await this.shippingAddressLine1.fill('500 Automation Way');
    await this.shippingCity.fill('Seattle');
    await this.shippingState.fill('WA');
    await this.shippingPostalCode.fill('98101');
  }

  async expectShippingMatchesBilling() {
    await expect(this.shippingFullName).toHaveValue('Gonzalo Orellana');
    await expect(this.shippingAddressLine1).toHaveValue('123 Market Street');
    await expect(this.shippingCity).toHaveValue('Austin');
    await expect(this.shippingState).toHaveValue('TX');
    await expect(this.shippingPostalCode).toHaveValue('78701');
  }

  async expectTotals(totals: MoneyTotals) {
    await expect(this.subtotal).toHaveText(totals.subtotal);
    await expect(this.tax).toHaveText(totals.tax);
    await expect(this.shipping).toHaveText(totals.shipping);
    await expect(this.total).toHaveText(totals.total);
  }

  async expectEmptyCart() {
    await expect(this.emptyCart).toBeVisible();
    await expect(this.emptyCart).toContainText('Your cart is empty.');
    await expect(this.cartCount).toContainText('0');
    await this.expectTotals({
      subtotal: '$0.00',
      tax: '$0.00',
      shipping: 'Free',
      total: '$0.00',
    });
  }
}
