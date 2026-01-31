// State Management with localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Get products from localStorage
function getProducts() {
    const defaultProducts = [
        {
            id: 1,
            name: 'Caftan Brodé Premium',
            price: 1200,
            image: 'https://images.unsplash.com/photo-1609709295948-17d77cb2a69b?w=400',
            description: 'Caftan traditionnel marocain avec broderie artisanale en fil d\'or'
        },
        {
            id: 2,
            name: 'Babouches Cuir Noble',
            price: 350,
            image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400',
            description: 'Babouches en cuir véritable fait main avec finitions luxueuses'
        },
        {
            id: 3,
            name: 'Plateau Argenté Gravé',
            price: 850,
            image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=400',
            description: 'Plateau de service en argent massif gravé selon la tradition'
        },
        {
            id: 4,
            name: 'Théière Marocaine Prestige',
            price: 450,
            image: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400',
            description: 'Théière traditionnelle en argent ciselé à la main'
        }
    ];
    
    const storedProducts = localStorage.getItem('products');
    return storedProducts ? JSON.parse(storedProducts) : defaultProducts;
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function getOrders() {
    return JSON.parse(localStorage.getItem('orders')) || [];
}

function saveOrder(order) {
    const orders = getOrders();
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
}

// Slider states
let currentSlide = 0;
let currentCollectionSlide = 0;

// DOM Elements
const cartModal = document.getElementById('cartModal');
const productGrid = document.getElementById('productGrid');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');

// Event Listeners
document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
document.getElementById('orderForm').addEventListener('submit', handleOrder);

// Contact form
document.getElementById('contactForm').addEventListener('submit', handleContactForm);

// Navigation
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        const target = link.getAttribute('href');
        document.querySelector(target).scrollIntoView({ behavior: 'smooth' });
    });
});

// Initialize
renderProducts();
updateCartCount();
startAutoSlide();

// Slider Functions
function changeSlide(direction) {
    const slides = document.querySelectorAll('.slide');
    const indicators = document.querySelectorAll('.indicator');
    
    slides[currentSlide].classList.remove('active');
    indicators[currentSlide].classList.remove('active');
    
    currentSlide = (currentSlide + direction + slides.length) % slides.length;
    
    slides[currentSlide].classList.add('active');
    indicators[currentSlide].classList.add('active');
}

function goToSlide(index) {
    const slides = document.querySelectorAll('.slide');
    const indicators = document.querySelectorAll('.indicator');
    
    slides[currentSlide].classList.remove('active');
    indicators[currentSlide].classList.remove('active');
    
    currentSlide = index;
    
    slides[currentSlide].classList.add('active');
    indicators[currentSlide].classList.add('active');
}

function startAutoSlide() {
    setInterval(() => {
        changeSlide(1);
    }, 5000);
}

// Collection Slider Functions
function changeCollectionSlide(direction) {
    const slides = document.querySelectorAll('.collection-slide');
    const container = document.querySelector('.collection-slide-container');
    
    currentCollectionSlide = (currentCollectionSlide + direction + slides.length) % slides.length;
    
    container.style.transform = `translateX(-${currentCollectionSlide * 100}%)`;
}

// Auto-play collection slider
setInterval(() => {
    changeCollectionSlide(1);
}, 4000);

// Product Functions
function renderProducts() {
    const products = getProducts();
    productGrid.innerHTML = '';
    
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='https://via.placeholder.com/400x300?text=Image+non+disponible'">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">${product.price} MAD</div>
                <button class="btn-add-cart" onclick="addToCart(${product.id})">
                    Ajouter au panier
                </button>
            </div>
        `;
        productGrid.appendChild(card);
    });
}

function addToCart(productId) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        showNotification('Produit non trouvé', 'error');
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartCount();
    showNotification('Produit ajouté au panier!', 'success');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    renderCart();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            renderCart();
        }
    }
    updateCartCount();
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = count;
}

function calculateTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function openCart() {
    renderCart();
    cartModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartModal.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

function renderCart() {
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart"><p>Votre panier est vide</p></div>';
        document.getElementById('orderFormSection').style.display = 'none';
    } else {
        cartItems.innerHTML = '';
        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-image" onerror="this.src='https://via.placeholder.com/100?text=Image'">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${item.price} MAD</div>
                    <div class="cart-item-quantity">
                        <button class="btn-qty" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="btn-qty" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="btn-remove" onclick="removeFromCart(${item.id})">Supprimer</button>
            `;
            cartItems.appendChild(cartItem);
        });
        document.getElementById('orderFormSection').style.display = 'block';
    }
    cartTotal.textContent = calculateTotal();
}

function handleOrder(e) {
    e.preventDefault();
    
    if (cart.length === 0) {
        showNotification('Votre panier est vide', 'error');
        return;
    }

    const order = {
        id: Date.now(),
        customer: {
            name: document.getElementById('customerName').value,
            phone: document.getElementById('customerPhone').value,
            city: document.getElementById('customerCity').value
        },
        items: [...cart],
        total: calculateTotal(),
        date: new Date().toLocaleString('fr-FR'),
        status: 'pending'
    };

    saveOrder(order);
    
    // Reset cart and form
    cart = [];
    saveCart();
    updateCartCount();
    document.getElementById('orderForm').reset();
    closeCart();
    
    showNotification('Commande passée avec succès! Merci pour votre achat.', 'success');
}

// Contact Form Handler
function handleContactForm(e) {
    e.preventDefault();
    showNotification('Message envoyé avec succès! Nous vous contacterons bientôt.', 'success');
    e.target.reset();
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    const bgColor = type === 'success' 
        ? 'linear-gradient(135deg, #28a745, #20c997)' 
        : 'linear-gradient(135deg, #dc3545, #c82333)';
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${bgColor};
        color: white;
        padding: 20px 30px;
        border-radius: 15px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        z-index: 3000;
        font-weight: 600;
        max-width: 350px;
        font-size: 15px;
        border: 2px solid rgba(255, 255, 255, 0.3);
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(400px)';
        notification.style.transition = 'all 0.5s ease';
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// Close modal when clicking outside
cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) {
        closeCart();
    }
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add CSS animation for notification
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
