
const defaultProducts = [
  {
    id: "headphones",
    name: "Wireless Headphones",
    price: 999,
    category: "Electronics",
    description: "Enjoy clear sound and comfortable wireless listening.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700"
  },
  {
    id: "watch",
    name: "Smart Watch",
    price: 1499,
    category: "Electronics",
    description: "A stylish smartwatch for everyday use.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700"
  },
  {
    id: "backpack",
    name: "Travel Backpack",
    price: 799,
    category: "Accessories",
    description: "A useful backpack for travel, college and daily use.",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700"
  }
];

function getData(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getProducts() {
  return [...defaultProducts, ...getData("customProducts", [])];
}

function getCart() {
  return getData("cart", []);
}

function getWishlist() {
  return getData("wishlist", []);
}

function getOrders() {
  return getData("orders", []);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function findProduct(id) {
  return getProducts().find(product => product.id === id);
}

function formatPrice(price) {
  return Number(price).toLocaleString("en-IN");
}

// PRODUCT DISPLAY

function productCard(product) {
  return `
    <article class="product-card">
      <img src="${escapeHTML(product.image)}"
           alt="${escapeHTML(product.name)}"
           onerror="this.src='https://placehold.co/500x350?text=Product+Image'">

      <div class="product-info">
        <h3>${escapeHTML(product.name)}</h3>
        <p class="muted">${escapeHTML(product.category)}</p>
        <p class="price">₹${formatPrice(product.price)}</p>

        <div class="card-actions">
          <button class="primary-btn" data-action="details"
                  data-id="${escapeHTML(product.id)}">View</button>

          <button class="secondary-btn" data-action="add"
                  data-id="${escapeHTML(product.id)}">Add to Cart</button>

          <button class="heart-btn" data-action="wish"
                  data-id="${escapeHTML(product.id)}">♡</button>
        </div>
      </div>
    </article>
  `;
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const search = (document.getElementById("searchInput")?.value || "")
    .toLowerCase();

  const category = document.getElementById("categoryFilter")?.value || "all";

  const products = getProducts().filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search);

    const matchesCategory =
      category === "all" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  grid.innerHTML = products.length
    ? products.map(productCard).join("")
    : '<p class="empty">No products found.</p>';
}

// PRODUCT DETAILS

function showDetails(id) {
  const product = findProduct(id);
  if (!product) return;

  const section = document.getElementById("productDetails");
  const content = document.getElementById("detailsContent");

  content.innerHTML = `
    <div class="details-layout">
      <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">
      <div>
        <p class="tagline">${escapeHTML(product.category)}</p>
        <h2>${escapeHTML(product.name)}</h2>
        <p class="price">₹${formatPrice(product.price)}</p>
        <p>${escapeHTML(product.description || "Quality product from ShopEase.")}</p>
        <br>
        <button class="primary-btn" data-action="add"
                data-id="${escapeHTML(product.id)}">Add to Cart</button>
        <button class="secondary-btn" data-action="wish"
                data-id="${escapeHTML(product.id)}">♡ Wishlist</button>
      </div>
    </div>
  `;

  section.classList.remove("hidden");
  section.scrollIntoView({ behavior: "smooth" });
}

function closeDetails() {
  document.getElementById("productDetails")?.classList.add("hidden");
}

// WISHLIST

function toggleWishlist(id) {
  const product = findProduct(id);
  if (!product) return;

  let wishlist = getWishlist();

  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(item => item !== id);
  } else {
    wishlist.push(id);
  }

  saveData("wishlist", wishlist);
  renderWishlist();
  updateCounts();
}

function renderWishlist() {
  const container = document.getElementById("wishlistItems");
  if (!container) return;

  const products = getWishlist()
    .map(findProduct)
    .filter(Boolean);

  container.innerHTML = products.length
    ? products.map(productCard).join("")
    : '<p class="empty">Your wishlist is empty.</p>';
}

// CART

function addToCart(id) {
  const product = findProduct(id);
  if (!product) return;

  let cart = getCart();
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
      quantity: 1
    });
  }

  saveData("cart", cart);
  renderCart();
  updateCounts();
  alert("Product added to cart!");
}

function changeQuantity(id, amount) {
  let cart = getCart();
  const item = cart.find(product => product.id === id);

  if (!item) return;

  item.quantity += amount;
  cart = cart.filter(product => product.quantity > 0);

  saveData("cart", cart);
  renderCart();
  updateCounts();
}

function removeFromCart(id) {
  const cart = getCart().filter(item => item.id !== id);
  saveData("cart", cart);
  renderCart();
  updateCounts();
}

function renderCart() {
  const container = document.getElementById("cartItems");
  if (!container) return;

  const cart = getCart();

  if (!cart.length) {
    container.innerHTML = '<p class="empty">Your cart is empty.</p>';
    document.getElementById("cartTotal").textContent = "0";
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-row">
      <div class="cart-product">
        <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">
        <div>
          <strong>${escapeHTML(item.name)}</strong>
          <p>₹${formatPrice(item.price)}</p>
        </div>
      </div>

      <div class="qty-controls">
        <button data-action="decrease" data-id="${escapeHTML(item.id)}">−</button>
        <strong>${item.quantity}</strong>
        <button data-action="increase" data-id="${escapeHTML(item.id)}">+</button>
      </div>

      <strong>₹${formatPrice(item.price * item.quantity)}</strong>

      <button class="danger-btn" data-action="remove"
              data-id="${escapeHTML(item.id)}">Remove</button>
    </div>
  `).join("");

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  document.getElementById("cartTotal").textContent = formatPrice(total);
}

function updateCounts() {
  const cartCount = getCart().reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const wishCount = getWishlist().length;

  const cartElement = document.getElementById("cartCount");
  const wishElement = document.getElementById("wishCount");

  if (cartElement) cartElement.textContent = cartCount;
  if (wishElement) wishElement.textContent = wishCount;
}

// ORDERS

function placeOrder() {
  const cart = getCart();

  if (!cart.length) {
    alert("Your cart is empty!");
    return;
  }

  const user = getData("currentUser", null);

  if (!user) {
    alert("Please login before placing an order.");
    window.location.href = "login.html";
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  const orders = getOrders();

  const order = {
    id: "SE" + Date.now(),
    items: cart,
    total: total,
    date: new Date().toLocaleString(),
    status: "Order Placed"
  };

  orders.unshift(order);
  saveData("orders", orders);
  saveData("cart", []);

  renderCart();
  renderOrders();
  updateCounts();

  alert("Your order has been placed successfully!");
  document.getElementById("orders")?.scrollIntoView({
    behavior: "smooth"
  });
}

function renderOrders() {
  const container = document.getElementById("orderList");
  if (!container) return;

  const orders = getOrders();

  if (!orders.length) {
    container.innerHTML = '<p class="empty">No orders yet.</p>';
    return;
  }

  container.innerHTML = orders.map(order => `
    <div class="order-card">
      <div>
        <h3>Order #${escapeHTML(order.id)}</h3>
        <p class="muted">${escapeHTML(order.date)}</p>
        <p>${order.items.map(item =>
          `${escapeHTML(item.name)} × ${item.quantity}`
        ).join(", ")}</p>
        <p class="price">Total: ₹${formatPrice(order.total)}</p>
        <p class="status">Status: ${escapeHTML(order.status)}</p>
      </div>

      <div class="order-actions">
        <button class="track-btn" data-action="track"
                data-id="${escapeHTML(order.id)}">🚚 Track Order</button>

        ${order.status === "Order Placed"
          ? `<button class="danger-btn" data-action="cancel"
                     data-id="${escapeHTML(order.id)}">Cancel Order</button>`
          : ""}
      </div>
    </div>
  `).join("");
}

function cancelOrder(id) {
  const orders = getOrders();
  const order = orders.find(item => item.id === id);

  if (!order || order.status !== "Order Placed") return;

  if (!confirm("Are you sure you want to cancel this order?")) return;

  order.status = "Cancelled";
  saveData("orders", orders);
  renderOrders();
  alert("Order cancelled successfully.");
}

// ORDER TRACKING - DEMO DISPLAY

function trackOrder(id) {
  const order = getOrders().find(item => item.id === id);
  if (!order) return;

  const section = document.getElementById("tracking");
  const content = document.getElementById("trackingContent");

  if (order.status === "Cancelled") {
    content.innerHTML = `
      <div class="tracking-box">
        <h3>❌ This order has been cancelled.</h3>
        <p>Order ID: ${escapeHTML(order.id)}</p>
      </div>
    `;
  } else {
    content.innerHTML = `
      <div class="tracking-box">
        <h3>Order ID: ${escapeHTML(order.id)}</h3>
        <p class="status">Status: ${escapeHTML(order.status)}</p>

        <div class="delivery-vehicle">🚚</div>

        <h3>Delivery Location</h3>
        <p class="muted">Demo tracking route (not live GPS).</p>

        <div class="location-line">📍 Order confirmed</div>
        <div class="location-line">📦 Package is being prepared</div>
        <div class="location-line">🚚 Delivery partner assigned</div>
        <div class="location-line">🏠 Destination: Customer Address</div>
      </div>
    `;
  }

  section.classList.remove("hidden");
  section.scrollIntoView({ behavior: "smooth" });
}

function closeTracking() {
  document.getElementById("tracking")?.classList.add("hidden");
}

// SELLER - POST PRODUCT

const productForm = document.getElementById("productForm");

if (productForm) {
  productForm.addEventListener("submit", event => {
    event.preventDefault();

    const user = getData("currentUser", null);

    if (!user) {
      alert("Please login before posting a product.");
      window.location.href = "login.html";
      return;
    }

    const name = document.getElementById("sellerName").value.trim();
    const price = Number(document.getElementById("sellerPrice").value);
    const category = document.getElementById("sellerCategory").value;
    const description = document.getElementById("sellerDescription").value.trim();
    const file = document.getElementById("sellerImage").files[0];

    if (!file || !name || !description || price <= 0) {
      alert("Please enter all product details.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Please select an image smaller than 1 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const products = getData("customProducts", []);

      products.unshift({
        id: "custom-" + Date.now(),
        name,
        price,
        category,
        description,
        image: reader.result
      });

      saveData("customProducts", products);
      productForm.reset();
      renderProducts();

      alert("Your product has been posted successfully!");
      document.getElementById("products").scrollIntoView({
        behavior: "smooth"
      });
    };

    reader.readAsDataURL(file);
  });
}

// LOGIN AND REGISTER

function showAuth(type) {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  if (!loginForm || !registerForm) return;

  loginForm.classList.toggle("hidden", type !== "login");
  registerForm.classList.toggle("hidden", type !== "register");

  document.getElementById("loginTab").classList.toggle(
    "active", type === "login"
  );

  document.getElementById("registerTab").classList.toggle(
    "active", type === "register"
  );

  document.getElementById("authMessage").textContent = "";
}

const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;

    const users = getData("users", []);

    if (users.some(user => user.email === email)) {
      document.getElementById("authMessage").textContent =
        "This email is already registered.";
      return;
    }

    users.push({ name, email, password });
    saveData("users", users);

    document.getElementById("authMessage").textContent =
      "Registration successful! Please login.";

    registerForm.reset();
    showAuth("login");
    document.getElementById("authMessage").textContent =
      "Registration successful! Please login.";
  });
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", event => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const users = getData("users", []);
    const user = users.find(
      item => item.email === email && item.password === password
    );

    const message = document.getElementById("authMessage");

    if (!user) {
      message.textContent = "Invalid email or password.";
      return;
    }

    saveData("currentUser", {
      name: user.name,
      email: user.email
    });

    message.textContent = "Login successful!";

    setTimeout(() => {
      window.location.href = "index.html";
    }, 700);
  });
}

// BUTTON ACTIONS

document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;

  switch (action) {
    case "details":
      showDetails(id);
      break;
    case "add":
      addToCart(id);
      break;
    case "wish":
      toggleWishlist(id);
      break;
    case "increase":
      changeQuantity(id, 1);
      break;
    case "decrease":
      changeQuantity(id, -1);
      break;
    case "remove":
      removeFromCart(id);
      break;
    case "cancel":
      cancelOrder(id);
      break;
    case "track":
      trackOrder(id);
      break;
  }
});

// ACCOUNT LINK

function updateAccountLink() {
  const link = document.getElementById("accountLink");
  if (!link) return;

  const user = getData("currentUser", null);

  if (user) {
    link.textContent = "Hi, " + user.name + " | Logout";
    link.href = "#";
    link.onclick = event => {
      event.preventDefault();
      localStorage.removeItem("currentUser");
      alert("You have logged out.");
      window.location.reload();
    };
  }
}

// INITIAL PAGE LOAD

renderProducts();
renderWishlist();
renderCart();
renderOrders();
updateCounts();
updateAccountLink();
