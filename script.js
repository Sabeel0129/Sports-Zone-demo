/* ===== Data: edit these lists to change the cards ===== */
// Builds an Unsplash image address from a photo ID
const photo = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=80`;

const sports = [
  { name: "Football", image: photo("1579952363873-27f3bade9f55"), text: "A fast team game of passing, teamwork and goals." },
  { name: "Cricket", image: photo("1531415074968-036ba1b575da"), text: "Bat, bowl and field in a game of skill and patience." },
  { name: "Basketball", image: photo("1546519638-68e109498ffc"), text: "Dribble, jump and shoot in a high-energy contest." },
  { name: "Tennis", image: photo("1595435934249-5df7ed86e1c0"), text: "A racket sport that rewards speed and accuracy." },
  { name: "Cycling", image: photo("1517649763962-0c623066013b"), text: "Build stamina and enjoy the road on two wheels." },
  { name: "Volleyball", image: photo("1612872087720-bb876e2e67d1"), text: "Serve, set and spike together as a team." }
];

const products = [
  { id: 1, name: "Football", price: 799, image: photo("1614632537190-23e4146777db"), text: "Durable training ball.", details: "Size 5 ball with a stitched outer cover. Suitable for practice and friendly matches." },
  { id: 2, name: "Cricket Bat", price: 1999, image: photo("1624526267942-ab0ff8a3e972"), text: "Balanced willow bat.", details: "Full-size willow bat with a cushioned grip for club practice." },
  { id: 3, name: "Basketball", price: 999, image: photo("1519861531473-9200262188bf"), text: "Great grip indoors or out.", details: "Size 7 rubber ball with deep channels for better control." },
  { id: 4, name: "Sports Shoes", price: 2499, image: photo("1542291026-7eec264c27ff"), text: "Light and comfortable.", details: "Breathable upper, cushioned sole and good grip for daily training." }
];

/* ===== Helpers ===== */
const $ = id => document.getElementById(id);
const money = amount => "₹" + amount.toLocaleString("en-IN");

// If an image fails to load, show a purple placeholder with its name
function addFallback(container) {
  container.querySelectorAll("img").forEach(img => {
    img.addEventListener("error", () => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450"><rect width="100%" height="100%" fill="#6D2C5F"/><text x="300" y="235" fill="white" font-size="40" font-family="Arial" text-anchor="middle">${img.alt}</text></svg>`;
      img.src = "data:image/svg+xml," + encodeURIComponent(svg);
    }, { once: true });
  });
}

/* ===== Create sport and product cards ===== */
$("sportsGrid").innerHTML = sports.map(s => `
  <article class="card">
    <img src="${s.image}" alt="${s.name}" loading="lazy">
    <div class="card-body"><h3>${s.name}</h3><p>${s.text}</p></div>
  </article>`).join("");

$("productGrid").innerHTML = products.map(p => `
  <article class="card">
    <img src="${p.image}" alt="${p.name}" loading="lazy">
    <div class="card-body">
      <h3>${p.name}</h3><p>${p.text}</p>
      <p class="price">${money(p.price)} <small>(sample)</small></p>
      <button class="btn outline small" data-action="details" data-id="${p.id}">View Details</button>
      <button class="btn small" data-action="add" data-id="${p.id}">Add to Cart</button>
    </div>
  </article>`).join("");

addFallback($("sportsGrid"));
addFallback($("productGrid"));

/* ===== Mobile menu ===== */
function setMenu(open) {
  $("navMenu").classList.toggle("open", open);
  $("menuToggle").setAttribute("aria-expanded", open);
  $("menuToggle").setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
$("menuToggle").addEventListener("click", () => setMenu(!$("navMenu").classList.contains("open")));

/* ===== Smooth scrolling ===== */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    document.querySelector(link.getAttribute("href")).scrollIntoView({ behavior: "smooth" });
    setMenu(false);
  });
});

/* ===== Sports search ===== */
$("sportSearch").addEventListener("input", event => {
  const term = event.target.value.trim().toLowerCase();
  let found = 0;
  document.querySelectorAll("#sportsGrid .card").forEach((card, i) => {
    const match = sports[i].name.toLowerCase().includes(term);
    card.hidden = !match;
    if (match) found++;
  });
  $("noResults").hidden = found > 0;
});

/* ===== Shopping cart ===== */
let cart = []; // each item: { id, name, price, quantity }

function updateCart() {
  $("cartCount").textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  $("cartTotal").textContent = money(cart.reduce((sum, item) => sum + item.price * item.quantity, 0));
  $("cartItems").innerHTML = cart.length
    ? cart.map(item => `
        <li><span>${item.name} × ${item.quantity}<br>${money(item.price * item.quantity)}</span>
        <button class="btn outline small" data-remove="${item.id}">Remove</button></li>`).join("")
    : "<li>Your cart is empty. Add a product to see it here.</li>";
}

$("productGrid").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const product = products.find(p => p.id === Number(button.dataset.id));

  if (button.dataset.action === "details") {
    $("detailsTitle").textContent = product.name;
    $("detailsText").textContent = product.details;
    $("detailsPrice").textContent = money(product.price) + " (sample price)";
    $("detailsDialog").showModal();
  } else {
    const item = cart.find(i => i.id === product.id);
    if (item) item.quantity++;
    else cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
    updateCart();
    button.textContent = "Added!";
    setTimeout(() => button.textContent = "Add to Cart", 1000);
  }
});

$("cartItems").addEventListener("click", event => {
  const id = Number(event.target.dataset.remove);
  if (!id) return;
  cart = cart.filter(item => item.id !== id); // removes all units of that product
  updateCart();
});

$("cartButton").addEventListener("click", () => $("cartDialog").showModal());
updateCart();

/* ===== Contact form validation ===== */
const form = $("contactForm");
form.noValidate = true; // JavaScript shows its own messages, using the HTML rules too

const rules = {
  name: value => value.length >= 3 ? "" : "Enter your full name (at least 3 characters).",
  email: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Enter a valid email, like name@example.com.",
  subject: value => value ? "" : "Choose a subject.",
  message: value => value.length >= 10 ? "" : "Write at least 10 characters."
};

form.addEventListener("submit", event => {
  event.preventDefault();
  let valid = true;
  for (const field in rules) {
    const message = rules[field]($(field).value.trim());
    $(field + "Error").textContent = message;
    $(field).setAttribute("aria-invalid", message !== "");
    if (message) valid = false;
  }
  $("formStatus").className = valid ? "success" : "fail";
  $("formStatus").textContent = valid
    ? "Success! Your details passed validation. This is a demo, so nothing was sent."
    : "Please fix the errors above and submit again.";
  if (valid) form.reset();
});

/* ===== Footer year ===== */
$("year").textContent = new Date().getFullYear();