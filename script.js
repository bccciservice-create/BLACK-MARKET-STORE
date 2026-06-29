/* BLACK MARKET STORE V1 - application front-end autonome.
   Donnees demo centralisees pour une future synchronisation Supabase. */

const BMS = {
  user: null,
  lang: "fr",
  heroIndex: 0,
  filters: { q: "", category: "all", city: "all", state: "all", brand: "all", min: null, max: null },
  cart: [],
  favorites: [],
  currentDash: "Dashboard"
};

const money = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF", maximumFractionDigits: 0 });
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const img = (id, q) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1100&q=80&${q || ""}`;
const data = createDemoData();

document.addEventListener("DOMContentLoaded", init);

function init(){
  fillSelects();
  renderHero();
  renderMetrics();
  renderQuickFilters();
  renderCategories();
  renderProducts();
  renderPromos();
  renderShops();
  renderAuctions();
  bindEvents();
  revealOnScroll();
  setInterval(nextHero, 5500);
  setInterval(updateAuctionTimers, 1000);
  setTimeout(() => $("#loader").classList.add("done"), 700);
}

function createDemoData(){
  const categories = [
    ["Electronique","fa-mobile-screen-button","1573164713714-d95e436ab8d6","Telephones, TV, ordinateurs"],
    ["Mode","fa-shirt","1483985988355-763728e1935b","Vetements et accessoires"],
    ["Maison","fa-couch","1555041469-a586c61ea9bc","Meubles, deco, cuisine"],
    ["Auto Moto","fa-car-side","1503376780353-7e6692767b70","Vehicules et pieces"],
    ["Beaute","fa-spa","1522335789203-aabd1fc54bc9","Soins, parfums, bien-etre"],
    ["Immobilier","fa-building","1560518883-ce09059eeffa","Locations et ventes"],
    ["Sport","fa-dumbbell","1517836357463-d25dfeac3438","Fitness et loisirs"],
    ["Services","fa-handshake","1556742049-0cfed4f6a45d","Freelance et prestations"],
    ["Alimentation","fa-basket-shopping","1542838132-92c53300491e","Epicerie et produits frais"],
    ["Enfants","fa-baby","1515488042361-ee00e0ddd4e4","Bebes, jouets, scolaire"],
    ["Agriculture","fa-seedling","1464226184884-fa280b87c399","Equipements et recoltes"],
    ["Gaming","fa-gamepad","1550745165-9bc0b252726f","Consoles et jeux"]
  ].map(([name,icon,photo,desc], i) => ({ id:i+1, name, icon, desc, image:img(photo) }));

  const cities = ["Abidjan","Bouake","Yamoussoukro","San-Pedro","Korhogo","Daloa","Man","Grand-Bassam"];
  const brands = ["Samsung","Apple","Nike","LG","Toyota","Tecno","Hisense","Kente Pro","Orange CI","BMS Choice"];
  const states = ["Neuf","Occasion","Reconditionne","Importe"];
  const names = ["iPhone 14 Pro","Samsung Galaxy A55","Sneakers premium","Canape moderne","Toyota Corolla","MacBook Air","Robe wax chic","Parfum intense","TV Smart 55","Drone 4K","Console PS5","Refrigerateur","Terrain loti","Montre connectee","Kit solaire","Sac cuir","Casque audio","Velo fitness","Machine cafe","Pack epicerie"];
  const productPhotos = ["1678652197831-2d180705cd2c","1511707171634-5f897ff02aa9","1542291026-7eec264c27ff","1555041469-a586c61ea9bc","1549317661-bd32c8ce0db2","1517336714731-489689fd1ca8","1515886657613-9f3515b0c78f","1596462502278-27bfdc403348","1593784991095-a205069470b6","1507582020474-9a35b7d455d9","1606813907291-d86efa9b94db","1584568694244-14fbdf83bd30","1560518883-ce09059eeffa","1523275335684-37898b6baf30","1509391366360-2e959784a276","1548036328-c9fa89d128fa","1505740420928-5e560c06d30e","1571019613454-1cb2f99b2d8b","1517256064527-09c73fc73e38","1542838132-92c53300491e"];
  const shops = Array.from({ length: 18 }, (_, i) => ({
    id: i + 1,
    name: ["Nora Tech","Abidjan Style","Cocody Home","Bassam Motors","Koumassi Beauty","Yamoussoukro Deals"][i % 6] + ` ${i + 1}`,
    city: cities[i % cities.length],
    category: categories[i % categories.length].name,
    rating: (4 + (i % 10) / 10).toFixed(1),
    sales: 120 + i * 34,
    cover: img(["1522202176988-66273c2fd55f","1441986300917-64674bd600d8","1497366754035-f200968a6e72","1492144534655-ae79c964c9d7","1472851294608-062f824d29cc","1533750349088-cd871a92f312"][i % 6]),
    logo: `B${i + 1}`
  }));
  const products = Array.from({ length: 240 }, (_, i) => {
    const category = categories[i % categories.length].name;
    const price = 8500 + ((i * 13750) % 1450000);
    const oldPrice = i % 3 === 0 ? Math.round(price * 1.22) : null;
    const shop = shops[i % shops.length];
    return {
      id: i + 1,
      title: `${names[i % names.length]} ${i + 1}`,
      category,
      brand: brands[i % brands.length],
      city: cities[i % cities.length],
      state: states[i % states.length],
      shop: shop.name,
      shopId: shop.id,
      price,
      oldPrice,
      promo: oldPrice ? Math.round((1 - price / oldPrice) * 100) : 0,
      stock: 3 + (i % 57),
      rating: (3.8 + (i % 13) / 10).toFixed(1),
      reviews: 8 + (i * 7) % 420,
      image: img(productPhotos[i % productPhotos.length]),
      gallery: [0,1,2].map(n => img(productPhotos[(i + n) % productPhotos.length])),
      video: i % 8 === 0,
      view360: i % 6 === 0,
      description: `Produit ${category.toLowerCase()} verifie par BLACK MARKET STORE, disponible a ${cities[i % cities.length]} avec vendeur identifie, stock reel et support client.`
    };
  });
  const auctions = products.filter(p => p.id % 11 === 0).slice(0, 9).map((p, i) => ({ ...p, end: Date.now() + (i + 2) * 3600000 + i * 420000, bids: 4 + i * 3 }));
  return { categories, cities, brands, states, shops, products, auctions };
}

function fillSelects(){
  fill($("#categorySelect"), [["all","Toutes les categories"], ...data.categories.map(c => [c.name,c.name])]);
  fill($("#cityFilter"), [["all","Toutes les villes"], ...data.cities.map(c => [c,c])]);
  fill($("#stateFilter"), [["all","Tous les etats"], ...data.states.map(s => [s,s])]);
  fill($("#brandFilter"), [["all","Toutes les marques"], ...data.brands.map(b => [b,b])]);
}
function fill(select, rows){ select.innerHTML = rows.map(([v,t]) => `<option value="${v}">${t}</option>`).join(""); }

function renderHero(){
  const slides = [
    {title:"La tech au meilleur prix", text:"Telephones, ordinateurs et accessoires verifies.", image:img("1516321318423-f06f85e504b3")},
    {title:"Boutiques ivoiriennes visibles", text:"Chaque vendeur pilote sa boutique et ses validations.", image:img("1556745757-8d76bdb6984b")},
    {title:"Livraison suivie par GPS", text:"Interface prete pour le suivi des commandes en temps reel.", image:img("1586528116311-ad8dd3c8310d")}
  ];
  $("#heroSlider").innerHTML = slides.map((s,i) => `<div class="hero-slide ${i===0?"active":""}" style="background-image:url('${s.image}')"></div>`).join("");
  $("#heroDots").innerHTML = slides.map((_,i) => `<button class="${i===0?"active":""}" data-hero="${i}" aria-label="Slide ${i+1}"></button>`).join("");
}
function nextHero(index = (BMS.heroIndex + 1) % 3){
  BMS.heroIndex = index;
  $$(".hero-slide").forEach((s,i) => s.classList.toggle("active", i === index));
  $$("#heroDots button").forEach((b,i) => b.classList.toggle("active", i === index));
}
function renderMetrics(){
  $("#heroMetrics").innerHTML = [
    ["12+", "Categories"], ["240", "Produits demo"], ["5", "Roles separes"]
  ].map(([n,l]) => `<div class="metric"><strong>${n}</strong><span>${l}</span></div>`).join("");
}
function renderQuickFilters(){
  $("#quickFilters").innerHTML = ["Promotions","Nouveautes","Meilleures ventes","Encheres","Boutiques","Support"].map((label,i) =>
    `<button class="quick-card reveal" data-scroll="${["promos","products","products","auctions","shops","support"][i]}"><i class="fa-solid ${["fa-tags","fa-bolt","fa-trophy","fa-gavel","fa-store","fa-headset"][i]}"></i>${label}</button>`
  ).join("");
}
function renderCategories(){
  $("#categoryGrid").innerHTML = data.categories.map(c => `<button class="category-card reveal" style="background-image:url('${c.image}')" data-category="${c.name}">
    <i class="fa-solid ${c.icon}"></i><div><h3>${c.name}</h3><p>${c.desc}</p></div></button>`).join("");
}
function filteredProducts(){
  return data.products.filter(p =>
    (!BMS.filters.q || `${p.title} ${p.category} ${p.brand} ${p.shop} ${p.city}`.toLowerCase().includes(BMS.filters.q)) &&
    (BMS.filters.category === "all" || p.category === BMS.filters.category) &&
    (BMS.filters.city === "all" || p.city === BMS.filters.city) &&
    (BMS.filters.state === "all" || p.state === BMS.filters.state) &&
    (BMS.filters.brand === "all" || p.brand === BMS.filters.brand) &&
    (BMS.filters.min === null || p.price >= BMS.filters.min) &&
    (BMS.filters.max === null || p.price <= BMS.filters.max)
  );
}
function renderProducts(){
  const rows = filteredProducts().slice(0, 36);
  $("#productGrid").innerHTML = rows.map(productCard).join("") || `<div class="dash-card"><h3>Aucun produit trouve</h3><p>Essayez de modifier les filtres ou le budget.</p></div>`;
}
function productCard(p){
  return `<article class="product-card reveal">
    <div class="product-media"><img src="${p.image}" alt="${p.title}">${p.promo ? `<span class="badge">-${p.promo}%</span>` : `<span class="badge">${p.state}</span>`}
      <div class="product-actions"><button class="icon-btn" data-fav="${p.id}" aria-label="Favori"><i class="fa-regular fa-heart"></i></button><button class="icon-btn" data-detail="${p.id}" aria-label="Voir"><i class="fa-solid fa-eye"></i></button></div></div>
    <div class="product-body"><h3>${p.title}</h3><div><span class="price">${money.format(p.price)}</span>${p.oldPrice ? `<span class="old-price">${money.format(p.oldPrice)}</span>` : ""}</div>
    <div class="meta"><span><i class="fa-solid fa-location-dot"></i> ${p.city}</span><span>${p.stock} en stock</span><span>${p.brand}</span></div>
    <div class="stars">${"★".repeat(Math.round(p.rating))}<span class="meta"> ${p.rating} (${p.reviews})</span></div>
    <button class="primary-btn" data-cart="${p.id}"><i class="fa-solid fa-cart-plus"></i> Ajouter</button></div></article>`;
}
function renderPromos(){
  const promo = data.products.find(p => p.promo > 0);
  $("#promoBanner").style.backgroundImage = `url('${promo.image}')`;
  $("#promoBanner").innerHTML = `<p class="eyebrow">Mega promotion</p><h2>${promo.title}</h2><p>Economisez ${promo.promo}% chez ${promo.shop}. Validation vendeur et stock suivis.</p><button class="glass-btn" data-detail="${promo.id}">Voir l'offre</button>`;
  $("#newProducts").innerHTML = data.products.slice(24, 30).map(p => `<button class="mini-item reveal" data-detail="${p.id}"><img src="${p.image}" alt=""><span><strong>${p.title}</strong><small class="meta">${p.city} - ${p.category}</small></span><b>${money.format(p.price)}</b></button>`).join("");
}
function renderShops(){
  $("#shopGrid").innerHTML = data.shops.slice(0, 9).map(s => `<article class="shop-card reveal"><div class="shop-cover" style="background-image:url('${s.cover}')"></div><div class="shop-body"><div class="shop-logo">${s.logo}</div><h3>${s.name}</h3><p>${s.category} - ${s.city}</p><div class="meta"><span class="stars">★ ${s.rating}</span><span>${s.sales} ventes</span><span>Vendeur verifie</span></div><button class="ghost-btn" data-shop="${s.id}">Voir boutique</button></div></article>`).join("");
}
function renderAuctions(){
  $("#auctionGrid").innerHTML = data.auctions.map(p => `<article class="auction-card reveal" data-auction="${p.id}"><img src="${p.image}" alt="${p.title}"><span class="timer">--:--:--</span><h3>${p.title}</h3><p class="meta">${p.bids} encheres actives - depart ${money.format(p.price)}</p><button class="primary-btn" data-cart="${p.id}"><i class="fa-solid fa-gavel"></i> Encherir</button></article>`).join("");
  updateAuctionTimers();
}
function updateAuctionTimers(){
  $$("[data-auction]").forEach(card => {
    const item = data.auctions.find(a => a.id === Number(card.dataset.auction));
    const left = Math.max(0, item.end - Date.now());
    const h = String(Math.floor(left / 3600000)).padStart(2,"0");
    const m = String(Math.floor(left % 3600000 / 60000)).padStart(2,"0");
    const s = String(Math.floor(left % 60000 / 1000)).padStart(2,"0");
    $(".timer", card).textContent = `${h}:${m}:${s}`;
  });
}

function bindEvents(){
  document.body.addEventListener("click", e => {
    const target = e.target.closest("button,a");
    if(!target) return;
    if(target.dataset.scroll) document.getElementById(target.dataset.scroll)?.scrollIntoView({behavior:"smooth"});
    if(target.dataset.hero) nextHero(Number(target.dataset.hero));
    if(target.dataset.category){ BMS.filters.category = target.dataset.category; $("#categorySelect").value = target.dataset.category; renderProducts(); $("#products").scrollIntoView({behavior:"smooth"}); }
    if(target.dataset.detail) showProduct(Number(target.dataset.detail));
    if(target.dataset.cart) addCart(Number(target.dataset.cart));
    if(target.dataset.fav) addFavorite(Number(target.dataset.fav));
    if(target.dataset.close) $(`#${target.dataset.close}`).classList.add("hidden");
    if(target.id === "loginOpenBtn") openAuth("login");
    if(target.id === "registerOpenBtn") openAuth("buyer");
    if(target.id === "sellerQuickBtn") openAuth("seller");
    if(target.id === "mobileMenuBtn") $("#mobilePanel").classList.toggle("open");
    if(target.id === "logoutBtn") logout();
    if(target.id === "langBtn") switchLang();
  });
  $("#searchForm").addEventListener("submit", e => { e.preventDefault(); BMS.filters.q = $("#searchInput").value.trim().toLowerCase(); BMS.filters.category = $("#categorySelect").value; renderProducts(); });
  ["cityFilter","stateFilter","brandFilter"].forEach(id => $(`#${id}`).addEventListener("change", e => { BMS.filters[id.replace("Filter","")] = e.target.value; renderProducts(); }));
  $("#resetFilters").addEventListener("click", resetFilters);
  $("#applyBudget").addEventListener("click", () => { BMS.filters.min = Number($("#budgetMin").value) || null; BMS.filters.max = Number($("#budgetMax").value) || null; renderProducts(); $("#products").scrollIntoView({behavior:"smooth"}); toast("Budget applique au catalogue."); });
  $("#loginTab").addEventListener("click", () => openAuth("login"));
  $("#buyerTab").addEventListener("click", () => openAuth("buyer"));
  $("#sellerTab").addEventListener("click", () => openAuth("seller"));
  $("#loginForm").addEventListener("submit", login);
  $("#buyerForm").addEventListener("submit", e => { e.preventDefault(); setUser("ACHETEUR", $("#buyerName").value || "Acheteur BMS"); });
  $("#sellerForm").addEventListener("submit", e => { e.preventDefault(); setUser("VENDEUR", $("#shopName").value || "Vendeur BMS"); });
}

function openAuth(tab){
  $("#authModal").classList.remove("hidden");
  ["login","buyer","seller"].forEach(name => {
    $(`#${name}Form`).classList.toggle("hidden", name !== tab);
    $(`#${name}Tab`)?.classList.toggle("active", name === tab);
  });
}
function login(e){
  e.preventDefault();
  const email = $("#loginEmail").value.trim().toLowerCase();
  const pass = $("#loginPassword").value;
  if(email === "admin@blackmarketstore.ci" && pass === "BMS@2026!SuperAdmin#CI") return setUser("SUPER ADMIN", "Super Admin BMS");
  if(email.includes("sous")) return setUser("SOUS ADMIN", "Sous Admin Validation");
  if(email.includes("vendeur") || email.includes("seller")) return setUser("VENDEUR", "Vendeur Demo");
  setUser("ACHETEUR", "Acheteur Demo");
}
function setUser(role, name){
  BMS.user = { role, name, permissions: role === "SOUS ADMIN" ? ["Validation Produits","Gestion Categories","Support","Messages","Commandes","Boutiques"] : [] };
  $("#authModal").classList.add("hidden");
  $("#loginOpenBtn").innerHTML = `<i class="fa-solid fa-user-check"></i><span>${role}</span>`;
  renderDashboard();
  $("#dashboard").classList.remove("hidden");
  $("#dashboard").scrollIntoView({behavior:"smooth"});
  toast(`Bienvenue ${name}. Espace ${role} ouvert.`);
}
function logout(){ BMS.user = null; $("#dashboard").classList.add("hidden"); $("#loginOpenBtn").innerHTML = `<i class="fa-solid fa-user"></i><span>Connexion</span>`; toast("Deconnexion reussie."); }

function renderDashboard(){
  const role = BMS.user.role;
  const menus = {
    "ACHETEUR":["Dashboard","Mes commandes","Mes favoris","Messages","Notifications","Profil","Parametres","Deconnexion"],
    "VENDEUR":["Accueil","Ajouter produit","Mes produits","Produits publies","Produits en attente","Produits refuses","Commandes","Clients","Messages","Statistiques","Portefeuille","Publicites","Promotions","Avis","Profil","Parametres","Deconnexion"],
    "SOUS ADMIN":BMS.user.permissions,
    "SUPER ADMIN":["Dashboard","Produits","Validation Produits","Produits Refuses","Categories","Sous categories","Marques","Boutiques","Acheteurs","Vendeurs","Sous Admin","Permissions","Commandes","Paiements","Commissions","Retraits","Slider","Bannieres","Promotions","Publicites","Messages","Support","Reclamations","GPS","Intelligence Artificielle","Traductions","Rapports","Journal","Parametres","Sauvegardes"]
  }[role];
  BMS.currentDash = menus[0];
  $("#dashName").textContent = BMS.user.name;
  $("#dashRole").textContent = role;
  $("#dashAvatar").textContent = role.split(" ").map(w => w[0]).join("").slice(0,2);
  $("#dashMenu").innerHTML = menus.map((m,i) => `<button class="${i===0?"active":""}" data-dash="${m}"><i class="fa-solid ${dashIcon(m)}"></i> ${m}</button>`).join("");
  $("#dashMenu").onclick = e => {
    const btn = e.target.closest("[data-dash]");
    if(!btn) return;
    if(btn.dataset.dash === "Deconnexion") return logout();
    BMS.currentDash = btn.dataset.dash;
    $$("#dashMenu button").forEach(b => b.classList.toggle("active", b === btn));
    renderDashPanels();
  };
  renderDashPanels();
}
function dashIcon(m){
  const map = {Dashboard:"fa-chart-line",Accueil:"fa-house","Ajouter produit":"fa-plus","Validation Produits":"fa-check-double",Boutiques:"fa-store",Messages:"fa-comments",GPS:"fa-location-crosshairs","Intelligence Artificielle":"fa-brain",Paiements:"fa-credit-card",Permissions:"fa-key",Sauvegardes:"fa-database",Portefeuille:"fa-wallet",Statistiques:"fa-chart-pie"};
  return map[m] || "fa-circle-dot";
}
function renderDashPanels(){
  $("#dashTitle").textContent = BMS.currentDash;
  $("#dashEyebrow").textContent = BMS.user.role;
  const stats = dashboardStats(BMS.user.role);
  const cards = stats.map(s => `<div class="stat-card"><small>${s[0]}</small><strong>${s[1]}</strong><span>${s[2]}</span></div>`).join("");
  const tableRows = data.products.slice(0, 9).map((p,i) => `<tr><td>${p.title}</td><td>${p.shop}</td><td>${money.format(p.price)}</td><td><span class="status ${i%3===0?"pending":i%4===0?"refused":"ok"}">${i%3===0?"En attente":i%4===0?"Refuse":"Publie"}</span></td></tr>`).join("");
  let specific = "";
  if(BMS.currentDash === "Ajouter produit") specific = `<div class="dash-card"><h3>Publier une annonce</h3><p>Tout produit cree par un vendeur passe automatiquement en attente de validation.</p><div class="form-grid"><input placeholder="Titre produit"><input placeholder="Prix FCFA"><input placeholder="Stock"><input placeholder="Ville"></div><textarea placeholder="Description"></textarea><button class="primary-btn" onclick="toast('Produit envoye en attente de validation.')">Envoyer en validation</button></div>`;
  if(BMS.currentDash === "Sous Admin" || BMS.currentDash === "Permissions") specific = `<div class="dash-card"><h3>Gestion permissions Sous Admin</h3><p>Le Super Admin choisit exactement les modules accessibles.</p><div class="ai-tags"><span>Validation Produits</span><span>Support</span><span>Messages</span><span>Commandes</span><span>Boutiques</span></div></div>`;
  if(BMS.currentDash === "GPS") specific = `<div class="dash-card"><h3>Suivi GPS livraisons</h3><p>Interface prete pour carte, livreur, statut colis, historique de positions et preuve de livraison.</p></div>`;
  if(BMS.currentDash === "Intelligence Artificielle") specific = `<div class="dash-card"><h3>Console IA</h3><p>Modules prevus: meilleur prix, fraude, images dupliquees, titres et descriptions optimises.</p></div>`;
  $("#dashPanels").innerHTML = `<div class="dash-grid">${cards}</div>${specific}<div class="dash-card"><h3>Activite recente</h3><table class="dash-table"><thead><tr><th>Produit</th><th>Boutique</th><th>Prix</th><th>Statut</th></tr></thead><tbody>${tableRows}</tbody></table></div>`;
}
function dashboardStats(role){
  if(role === "ACHETEUR") return [["Commandes","12","+3 ce mois"],["Favoris",BMS.favorites.length,"Articles gardes"],["Messages","5","2 non lus"],["Notifications","9","Compte actif"]];
  if(role === "VENDEUR") return [["Revenus",money.format(2840000),"Benefices suivis"],["Ventes","376","+18%"],["Produits","84","16 en attente"],["Portefeuille",money.format(640000),"Retraits prevus"]];
  if(role === "SOUS ADMIN") return [["A valider","42","Produits"],["Tickets","18","Support"],["Boutiques","9","A verifier"],["Permissions","6","Accordees"]];
  return [["GMV",money.format(48200000),"+24%"],["Commandes","3 842","Plateforme"],["Utilisateurs","18 540","Acheteurs/vendeurs"],["Commissions",money.format(3860000),"Ce mois"]];
}

function showProduct(id){
  const p = data.products.find(item => item.id === id);
  $("#productDetail").innerHTML = `<div class="detail-grid"><div class="detail-gallery"><img src="${p.image}" alt="${p.title}"><div class="thumbs">${p.gallery.map(g => `<img src="${g}" alt="">`).join("")}</div></div><div><p class="eyebrow">${p.category}</p><h2>${p.title}</h2><div><span class="price">${money.format(p.price)}</span>${p.oldPrice ? `<span class="old-price">${money.format(p.oldPrice)}</span>` : ""}</div><p>${p.description}</p><div class="meta"><span>${p.city}</span><span>${p.state}</span><span>${p.brand}</span><span>${p.shop}</span><span>${p.view360 ? "Vue 360 prevue" : "Galerie"}</span><span>${p.video ? "Video disponible" : "Photos HD"}</span></div><h3>Avis clients</h3><p class="stars">★★★★★ <span class="meta">${p.rating}/5 sur ${p.reviews} avis</span></p><h3>Produits similaires</h3><div class="ai-tags">${data.products.filter(x => x.category === p.category && x.id !== p.id).slice(0,4).map(x => `<span>${x.title}</span>`).join("")}</div><br><button class="primary-btn" data-cart="${p.id}">Ajouter au panier</button></div></div>`;
  $("#productModal").classList.remove("hidden");
}
function addCart(id){ BMS.cart.push(id); $("#cartCount").textContent = BMS.cart.length; toast("Produit ajoute au panier."); }
function addFavorite(id){ if(!BMS.favorites.includes(id)) BMS.favorites.push(id); $("#favCount").textContent = BMS.favorites.length; toast("Produit ajoute aux favoris."); }
function resetFilters(){
  BMS.filters = { q:"", category:"all", city:"all", state:"all", brand:"all", min:null, max:null };
  ["searchInput","budgetMin","budgetMax"].forEach(id => $(`#${id}`).value = "");
  ["categorySelect","cityFilter","stateFilter","brandFilter"].forEach(id => $(`#${id}`).value = "all");
  renderProducts();
}
function switchLang(){ BMS.lang = BMS.lang === "fr" ? "en" : "fr"; toast(BMS.lang === "fr" ? "Langue: Francais" : "Language: English interface ready."); }
function toast(message){
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = message;
  $("#toastStack").appendChild(t);
  setTimeout(() => t.remove(), 3200);
}
function revealOnScroll(){
  const observer = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle("visible", entry.isIntersecting)), { threshold:.12 });
  $$(".reveal").forEach(el => observer.observe(el));
  const watch = new MutationObserver(() => $$(".reveal:not(.watched)").forEach(el => { el.classList.add("watched"); observer.observe(el); }));
  watch.observe(document.body, { childList:true, subtree:true });
}
