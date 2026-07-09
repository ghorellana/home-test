import { type FormEvent, useMemo, useState } from 'react';
import { products } from './data/products';
import type { Product } from './data/products';
import { FREE_SHIPPING_THRESHOLD, getCartLines, getCartTotals } from './lib/cart';
import type { CartItem } from './lib/cart';
import { formatMoney } from './lib/money';

type Address = {
  fullName: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
};

const emptyAddress: Address = {
  fullName: '',
  line1: '',
  city: '',
  state: '',
  postalCode: '',
};

function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signedInUser, setSignedInUser] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [billingAddress, setBillingAddress] = useState<Address>(emptyAddress);
  const [shippingAddress, setShippingAddress] = useState<Address>(emptyAddress);
  const [shippingSameAsBilling, setShippingSameAsBilling] = useState(true);
  const [orderConfirmationNumber, setOrderConfirmationNumber] = useState('');
  const cartLines = useMemo(() => getCartLines(cartItems, products), [cartItems]);
  const totals = useMemo(() => getCartTotals(cartLines), [cartLines]);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return products;

    return products.filter((product) =>
      [product.name, product.sku, product.category, product.description].some((value) =>
        value.toLowerCase().includes(query),
      ),
    );
  }, [searchQuery]);
  const isLoggedIn = signedInUser.length > 0;
  const activeShippingAddress = shippingSameAsBilling ? billingAddress : shippingAddress;
  const isBillingComplete = Object.values(billingAddress).every((value) => value.trim().length > 0);
  const isShippingComplete = Object.values(activeShippingAddress).every(
    (value) => value.trim().length > 0,
  );
  const canSubmitOrder = isLoggedIn && cartCount > 0 && isBillingComplete && isShippingComplete;

  function getCartQuantity(productId: string) {
    return cartItems.find((item) => item.productId === productId)?.quantity ?? 0;
  }

  function addToCart(product: Product) {
    setCartItems((current) => {
      const existing = current.find((item) => item.productId === product.id);
      const currentQuantity = existing?.quantity ?? 0;

      if (currentQuantity >= product.inventory) {
        return current;
      }

      if (!existing) {
        return [...current, { productId: product.id, quantity: 1 }];
      }

      return current.map((item) =>
        item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item,
      );
    });
  }

  function updateQuantity(productId: string, quantity: number) {
    const product = products.find((entry) => entry.id === productId);
    if (!product) return;

    const safeQuantity = Math.max(0, Math.min(product.inventory, quantity));
    setCartItems((current) => {
      if (safeQuantity === 0) {
        return current.filter((item) => item.productId !== productId);
      }

      return current.map((item) =>
        item.productId === productId ? { ...item, quantity: safeQuantity } : item,
      );
    });
  }

  function removeItem(productId: string) {
    setCartItems((current) => current.filter((item) => item.productId !== productId));
  }

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setSignedInUser(email.trim());
    setPassword('');
  }

  function handleLogout() {
    setSignedInUser('');
    setEmail('');
    setPassword('');
  }

  function updateBillingAddress(field: keyof Address, value: string) {
    setBillingAddress((current) => {
      const next = { ...current, [field]: value };
      if (shippingSameAsBilling) {
        setShippingAddress(next);
      }
      return next;
    });
  }

  function updateShippingAddress(field: keyof Address, value: string) {
    setShippingAddress((current) => ({ ...current, [field]: value }));
  }

  function handleShippingSameAsBilling(checked: boolean) {
    setShippingSameAsBilling(checked);
    if (checked) {
      setShippingAddress(billingAddress);
    }
  }

  function handleSubmitOrder() {
    if (!canSubmitOrder) return;

    const timestamp = Date.now().toString(36).toUpperCase();
    const randomSuffix = Math.random().toString(36).slice(2, 7).toUpperCase();
    setOrderConfirmationNumber(`HM-${timestamp}-${randomSuffix}`);
  }

  function renderAddressFields(
    type: 'billing' | 'shipping',
    address: Address,
    onChange: (field: keyof Address, value: string) => void,
    disabled = false,
  ) {
    const labelPrefix = type === 'billing' ? 'Billing' : 'Shipping';

    return (
      <div className="address-fields">
        <label>
          {labelPrefix} full name
          <input
            value={address.fullName}
            onChange={(event) => onChange('fullName', event.target.value)}
            disabled={disabled}
            placeholder="Gonzalo Orellana"
            data-testid={`${type}-full-name`}
          />
        </label>
        <label>
          {labelPrefix} address
          <input
            value={address.line1}
            onChange={(event) => onChange('line1', event.target.value)}
            disabled={disabled}
            placeholder="123 Market Street"
            data-testid={`${type}-address-line1`}
          />
        </label>
        <div className="address-row">
          <label>
            City
            <input
              value={address.city}
              onChange={(event) => onChange('city', event.target.value)}
              disabled={disabled}
              placeholder="Austin"
              data-testid={`${type}-city`}
            />
          </label>
          <label>
            State
            <input
              value={address.state}
              onChange={(event) => onChange('state', event.target.value)}
              disabled={disabled}
              placeholder="TX"
              data-testid={`${type}-state`}
            />
          </label>
          <label>
            ZIP
            <input
              value={address.postalCode}
              onChange={(event) => onChange('postalCode', event.target.value)}
              disabled={disabled}
              placeholder="78701"
              data-testid={`${type}-postal-code`}
            />
          </label>
        </div>
      </div>
    );
  }

  return (
    <main className="shop-shell">
      <section className="shop-header" aria-labelledby="shop-title">
        <div>
          <p className="eyebrow">Local demo shop</p>
          <h1 id="shop-title">Harbor Market</h1>
          <p className="summary">
            A single-page React storefront with local inventory, cart controls, and totals ready
            for Playwright automation.
          </p>
        </div>
        <div className="cart-badge" data-testid="cart-count">
          <span>{cartCount}</span>
          <small>{cartCount === 1 ? 'item' : 'items'} in cart</small>
        </div>
      </section>

      <section className="account-search-layout" aria-label="Account and search">
        <section className="login-panel" aria-labelledby="login-title" data-testid="login-panel">
          {isLoggedIn ? (
            <div className="account-status">
              <div>
                <p className="eyebrow">Signed in</p>
                <h2 id="login-title" data-testid="login-greeting">
                  Welcome, {signedInUser}
                </h2>
              </div>
              <button type="button" onClick={handleLogout} data-testid="logout-button">
                Sign out
              </button>
            </div>
          ) : (
            <form className="login-form" onSubmit={handleLogin}>
              <div>
                <p className="eyebrow">Account</p>
                <h2 id="login-title">Sign in</h2>
              </div>
              <label>
                Email
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="shopper@example.com"
                  data-testid="login-email"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Password"
                  data-testid="login-password"
                />
              </label>
              <button
                type="submit"
                disabled={!email.trim() || !password.trim()}
                data-testid="login-submit"
              >
                Sign in
              </button>
            </form>
          )}
        </section>

        <section className="search-panel" aria-labelledby="search-title">
          <div className="section-heading">
            <h2 id="search-title">Search products</h2>
            <span data-testid="search-result-count">{searchResults.length} results</span>
          </div>
          <label className="search-field">
            Product search
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by name, SKU, or category"
              data-testid="product-search"
            />
          </label>
          <div className="search-results" data-testid="search-results">
            {searchResults.length === 0 ? (
              <p className="empty-search" data-testid="empty-search">
                No products match your search.
              </p>
            ) : (
              searchResults.map((product) => (
                <button
                  className="search-result"
                  key={product.id}
                  type="button"
                  onClick={() => addToCart(product)}
                  disabled={product.inventory === 0 || getCartQuantity(product.id) >= product.inventory}
                  data-testid={`search-result-${product.id}`}
                >
                  <span>
                    <strong>{product.name}</strong>
                    <small>{product.category} | {product.sku}</small>
                  </span>
                  <b>{formatMoney(product.price)}</b>
                </button>
              ))
            )}
          </div>
        </section>
      </section>

      <section className="checkout-panel" aria-labelledby="checkout-title">
        <div className="section-heading">
          <h2 id="checkout-title">Checkout details</h2>
          <span>Addresses</span>
        </div>
        <div className="address-layout">
          <section aria-labelledby="billing-title">
            <h3 id="billing-title">Billing address</h3>
            {renderAddressFields('billing', billingAddress, updateBillingAddress)}
          </section>

          <section aria-labelledby="shipping-title">
            <div className="shipping-heading">
              <h3 id="shipping-title">Shipping address</h3>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={shippingSameAsBilling}
                  onChange={(event) => handleShippingSameAsBilling(event.target.checked)}
                  data-testid="shipping-same-as-billing"
                />
                Shipping address same as billing
              </label>
            </div>
            {renderAddressFields(
              'shipping',
              shippingSameAsBilling ? billingAddress : shippingAddress,
              updateShippingAddress,
              shippingSameAsBilling,
            )}
          </section>
        </div>
        <div className="checkout-actions">
          <button
            type="button"
            onClick={handleSubmitOrder}
            disabled={!canSubmitOrder}
            data-testid="submit-order"
          >
            Submit order
          </button>
          {orderConfirmationNumber ? (
            <div className="confirmation" role="status" data-testid="order-confirmation">
              <span>Order confirmation</span>
              <strong data-testid="order-confirmation-number">{orderConfirmationNumber}</strong>
            </div>
          ) : (
            <p className="checkout-note">
              Sign in, add an item, and complete the address fields to submit.
            </p>
          )}
        </div>
      </section>

      <section className="shop-layout" aria-label="Shop workspace">
        <div className="product-region">
          <div className="section-heading">
            <h2>Products</h2>
            <span>{products.length} items</span>
          </div>
          <div className="product-grid" data-testid="product-list">
            {products.map((product) => {
              const quantityInCart = getCartQuantity(product.id);
              const isOutOfStock = product.inventory === 0;
              const isAtLimit = quantityInCart >= product.inventory && product.inventory > 0;

              return (
                <article className="product-card" key={product.id} data-testid={`product-${product.id}`}>
                  <div>
                    <img
                      className="product-image"
                      src={product.imageUrl}
                      alt={product.name}
                      data-testid={`product-image-${product.id}`}
                    />
                    <div className="product-meta">
                      <span>{product.category}</span>
                      <span data-testid={`inventory-${product.id}`}>
                        {isOutOfStock ? 'Out of stock' : `${product.inventory} available`}
                      </span>
                    </div>
                    <h3 data-testid={`product-title-${product.id}`}>{product.name}</h3>
                    <p>{product.description}</p>
                  </div>

                  <div className="product-footer">
                    <div>
                      <strong data-testid={`price-${product.id}`}>{formatMoney(product.price)}</strong>
                      <small>{product.sku}</small>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      disabled={isOutOfStock || isAtLimit}
                      data-testid={`add-to-cart-${product.id}`}
                    >
                      {isOutOfStock ? 'Sold out' : isAtLimit ? 'Max in cart' : 'Add'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <aside className="cart-panel" aria-labelledby="cart-title">
          <div className="section-heading">
            <h2 id="cart-title">Cart</h2>
            <button
              className="link-button"
              type="button"
              onClick={() => setCartItems([])}
              disabled={cartItems.length === 0}
              data-testid="clear-cart"
            >
              Clear
            </button>
          </div>

          {cartLines.length === 0 ? (
            <div className="empty-cart" data-testid="empty-cart">
              <strong>Your cart is empty.</strong>
              <span>Add a product to see pricing totals.</span>
            </div>
          ) : (
            <div className="cart-lines">
              {cartLines.map((line) => (
                <div className="cart-line" key={line.product.id} data-testid={`cart-line-${line.product.id}`}>
                  <div>
                    <strong>{line.product.name}</strong>
                    <span>{formatMoney(line.product.price)} each</span>
                  </div>
                  <div className="quantity-control" aria-label={`${line.product.name} quantity`}>
                    <button
                      type="button"
                      onClick={() => updateQuantity(line.product.id, line.quantity - 1)}
                      data-testid={`decrement-${line.product.id}`}
                    >
                      -
                    </button>
                    <input
                      aria-label={`${line.product.name} quantity`}
                      value={line.quantity}
                      min={0}
                      max={line.product.inventory}
                      type="number"
                      onChange={(event) => updateQuantity(line.product.id, Number(event.target.value))}
                      data-testid={`quantity-${line.product.id}`}
                    />
                    <button
                      type="button"
                      onClick={() => updateQuantity(line.product.id, line.quantity + 1)}
                      disabled={line.quantity >= line.product.inventory}
                      data-testid={`increment-${line.product.id}`}
                    >
                      +
                    </button>
                  </div>
                  <strong className="line-total" data-testid={`line-total-${line.product.id}`}>
                    {formatMoney(line.lineTotal)}
                  </strong>
                  <button
                    className="remove-button"
                    type="button"
                    onClick={() => removeItem(line.product.id)}
                    data-testid={`remove-${line.product.id}`}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="totals" aria-label="Order totals">
            <div>
              <span>Subtotal</span>
              <strong data-testid="cart-subtotal">{formatMoney(totals.subtotal)}</strong>
            </div>
            <div>
              <span>Tax</span>
              <strong data-testid="cart-tax">{formatMoney(totals.tax)}</strong>
            </div>
            <div>
              <span>Shipping</span>
              <strong data-testid="cart-shipping">
                {totals.shipping === 0 ? 'Free' : formatMoney(totals.shipping)}
              </strong>
            </div>
            <div className="grand-total">
              <span>Total</span>
              <strong data-testid="cart-total">{formatMoney(totals.total)}</strong>
            </div>
          </div>

          <p className="shipping-note">
            Free shipping starts at {formatMoney(FREE_SHIPPING_THRESHOLD)}.
          </p>
        </aside>
      </section>
    </main>
  );
}

export default App;
