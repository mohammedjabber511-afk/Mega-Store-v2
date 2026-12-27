document.addEventListener("DOMContentLoaded", function () {
    const STORAGE_KEYS = {
        theme: "megastore_theme",
        cart: "megastore_cart",
        branch: "megastore_branch"
    };

    // 1. Dark / Light Mode
    const themeBtn = document.getElementById("theme-toggle-btn");
    if (localStorage.getItem(STORAGE_KEYS.theme) === "dark") {
        document.body.classList.add("dark-mode");
    }

    function updateThemeLabel() {
        if (!themeBtn) return;
        const isDark = document.body.classList.contains("dark-mode");
        themeBtn.textContent = isDark ? "☀️ Light" : "🌙 Dark";
    }
    updateThemeLabel();

    if (themeBtn) {
        themeBtn.addEventListener("click", function () {
            document.body.classList.toggle("dark-mode");
            const isDark = document.body.classList.contains("dark-mode");
            localStorage.setItem(STORAGE_KEYS.theme, isDark ? "dark" : "light");
            updateThemeLabel();
        });
    }

    // Helper: Attach fallback handler to any product image
    function applyImageFallback(img) {
        img.loading = "lazy";
        img.onerror = function () {
            const cardTitle = this.closest(".Products-Cards")?.querySelector("h3")?.textContent.trim() || "MegaStore";
            const shortLabel = encodeURIComponent(cardTitle.slice(0, 18));
            this.onerror = null;
            this.src = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><rect width='100%25' height='100%25' rx='16' fill='%232563eb'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-family='Segoe UI, sans-serif' font-size='15' font-weight='bold'>${shortLabel}</text></svg>`;
        };
    }

    // 2. Daily Rotating Top Items
    const DAILY_TOP_ITEMS_POOL = [
        {
            name: "PlayStation 5 Console",
            price: 499,
            badge: "Top Pick",
            img: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "iPhone 16 Pro",
            price: 999,
            badge: "Trending",
            img: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Nike Air Force 1",
            price: 120,
            badge: "Best Seller",
            img: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Ground Coffee 500g",
            price: 8.99,
            badge: "Daily Deal",
            img: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Mechanical RGB Keyboard",
            price: 129,
            badge: "Top Pick",
            img: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Wireless Headphones",
            price: 149,
            badge: "Trending",
            img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "MacBook Pro 16\" M4",
            price: 2499,
            badge: "Featured",
            img: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Meta Quest 3 VR Headset",
            price: 499,
            badge: "Hot",
            img: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Herman Miller Aeron Chair",
            price: 1295,
            badge: "Top Pick",
            img: "https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Atomic Habits",
            price: 22,
            badge: "Reader Favorite",
            img: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Ray-Ban Aviator Sunglasses",
            price: 170,
            badge: "Style Pick",
            img: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Extra Virgin Olive Oil 1L",
            price: 11.5,
            badge: "Fresh Pick",
            img: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Nintendo Switch OLED",
            price: 349,
            badge: "Trending",
            img: "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Sony Alpha 4K Camera",
            price: 1099,
            badge: "Pro Choice",
            img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80"
        }
    ];

    function getTodayDateKey() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, "0");
        const d = String(now.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    function stringToSeed(str) {
        let hash = 2166136261;
        for (let i = 0; i < str.length; i++) {
            hash ^= str.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        return hash >>> 0;
    }

    function seededShuffle(list, seedStr) {
        const arr = list.slice();
        let seed = stringToSeed(seedStr);
        for (let i = arr.length - 1; i > 0; i--) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            const j = seed % (i + 1);
            const temp = arr[i];
            arr[i] = arr[j];
            arr[j] = temp;
        }
        return arr;
    }

    const topItemsGrid = document.getElementById("top-items-grid");
    const topItemsDateEl = document.getElementById("top-items-date");

    if (topItemsGrid) {
        const todayKey = getTodayDateKey();
        if (topItemsDateEl) {
            topItemsDateEl.textContent = `Updated Daily • ${todayKey}`;
        }

        const dailySelection = seededShuffle(DAILY_TOP_ITEMS_POOL, todayKey).slice(0, 6);
        topItemsGrid.innerHTML = "";

        dailySelection.forEach((item, index) => {
            const card = document.createElement("div");
            card.className = "Products-Cards";
            const badgeLabel = index === 0 ? `#1 ${item.badge}` : item.badge;
            card.innerHTML = `
                <span class="top-badge">${badgeLabel}</span>
                <h3>${item.name}</h3>
                <img src="${item.img}" alt="${item.name}">
                <p class="price-text">Price <span>$${item.price}</span></p>
                <div class="card-actions">
                    <button type="button">Buy Now</button>
                    <button type="button">Add to Cart</button>
                </div>
            `;
            topItemsGrid.appendChild(card);
        });
    }

    // Apply image fallback to all product cards (static + daily generated)
    document.querySelectorAll(".Products-Cards img").forEach(applyImageFallback);

    // 3. Cart System
    let cart = JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || "[]");
    const cartDrawer = document.getElementById("cart-drawer");
    const cartToggleBtn = document.getElementById("cart-toggle-btn");
    const closeCartBtn = document.getElementById("close-cart-btn");
    const clearCartBtn = document.getElementById("clear-cart-btn");
    const checkoutBtn = document.getElementById("checkout-btn");
    const cartCountEl = document.getElementById("cart-count");
    const cartItemsList = document.getElementById("cart-items-list");
    const cartTotalEl = document.getElementById("cart-total");

    function saveCart() {
        localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
        renderCart();
    }

    function addToCart(name, price, openDrawer = false) {
        const existing = cart.find(item => item.name === name);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ name, price: Number(price), qty: 1 });
        }
        saveCart();
        if (openDrawer && cartDrawer) {
            cartDrawer.classList.remove("hidden");
        }
    }

    function renderCart() {
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

        if (cartCountEl) cartCountEl.textContent = totalQty;
        if (cartTotalEl) cartTotalEl.textContent = `$${totalPrice.toFixed(2)}`;
        if (!cartItemsList) return;

        if (cart.length === 0) {
            cartItemsList.innerHTML = "<p>Your cart is currently empty.</p>";
            return;
        }

        cartItemsList.innerHTML = "";
        cart.forEach((item, idx) => {
            const row = document.createElement("div");
            row.className = "cart-item-row";
            row.innerHTML = `
                <div>
                    <strong>${item.name}</strong><br>
                    <span>$${item.price.toFixed(2)} &times; ${item.qty}</span>
                </div>
                <button type="button" class="btn-secondary-action remove-item-btn" data-idx="${idx}">Remove</button>
            `;
            cartItemsList.appendChild(row);
        });

        document.querySelectorAll(".remove-item-btn").forEach(btn => {
            btn.addEventListener("click", function () {
                cart.splice(Number(this.getAttribute("data-idx")), 1);
                saveCart();
            });
        });
    }

    if (cartToggleBtn && cartDrawer) {
        cartToggleBtn.addEventListener("click", () => cartDrawer.classList.toggle("hidden"));
    }
    if (closeCartBtn && cartDrawer) {
        closeCartBtn.addEventListener("click", () => cartDrawer.classList.add("hidden"));
    }
    if (clearCartBtn) {
        clearCartBtn.addEventListener("click", () => {
            cart = [];
            saveCart();
        });
    }
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            if (cart.length === 0) return;
            const branch = localStorage.getItem(STORAGE_KEYS.branch) || "October Gardens Flagship";
            alert(`Order confirmed at ${branch}! Total: ${cartTotalEl ? cartTotalEl.textContent : ""}`);
            cart = [];
            saveCart();
        });
    }

    document.querySelectorAll(".Products-Cards").forEach(card => {
        const titleEl = card.querySelector("h3");
        const priceEl = card.querySelector(".price-text span");
        const buttons = card.querySelectorAll(".card-actions button");

        const name = titleEl ? titleEl.textContent.trim() : "Product";
        const price = parseFloat(priceEl ? priceEl.textContent.replace(/[^0-9.]/g, "") : "0") || 0;

        if (buttons[0]) {
            buttons[0].addEventListener("click", () => addToCart(name, price, true));
        }
        if (buttons[1]) {
            buttons[1].addEventListener("click", function () {
                addToCart(name, price, false);
                this.textContent = "Added ✓";
                setTimeout(() => { this.textContent = "Add to Cart"; }, 900);
            });
        }
    });

    renderCart();

    // 4. Live Search Filter
    const searchInput = document.getElementById("product-search");
    if (searchInput) {
        searchInput.addEventListener("input", function () {
            const query = this.value.trim().toLowerCase();
            document.querySelectorAll(".Products-Cards").forEach(card => {
                const name = card.querySelector("h3")?.textContent.toLowerCase() || "";
                card.classList.toggle("hidden", !name.includes(query));
            });
        });
    }

    // 5. Store Branches
    const branchButtons = document.querySelectorAll(".select-branch-btn");
    const activeBranchText = document.getElementById("active-branch-label");
    let selectedBranch = localStorage.getItem(STORAGE_KEYS.branch) || "";

    function highlightBranch() {
        document.querySelectorAll(".branch-card").forEach(card => {
            card.classList.toggle("selected-branch", card.getAttribute("data-branch") === selectedBranch);
        });
        if (activeBranchText) {
            activeBranchText.textContent = selectedBranch ? `Selected Branch: ${selectedBranch}` : "No branch selected yet";
        }
    }

    branchButtons.forEach(btn => {
        btn.addEventListener("click", function () {
            selectedBranch = this.getAttribute("data-branch");
            localStorage.setItem(STORAGE_KEYS.branch, selectedBranch);
            highlightBranch();
        });
    });
    highlightBranch();
});