// Admin State Management
let isLoggedIn = false;
let currentSection = 'overview';
let currentFilter = 'all';
let uploadType = 'file';
let selectedImageData = null;

// Default products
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

// Get data from localStorage
function getProducts() {
    const storedProducts = localStorage.getItem('products');
    if (!storedProducts) {
        // Initialize with default products if none exist
        localStorage.setItem('products', JSON.stringify(defaultProducts));
        return defaultProducts;
    }
    return JSON.parse(storedProducts);
}

function getOrders() {
    return JSON.parse(localStorage.getItem('orders')) || [];
}

function saveProducts(products) {
    localStorage.setItem('products', JSON.stringify(products));
}

function saveOrders(orders) {
    localStorage.setItem('orders', JSON.stringify(orders));
}

// Toggle Password Visibility
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const eyeIcon = document.getElementById('eyeIcon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        eyeIcon.classList.remove('fa-eye');
        eyeIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        eyeIcon.classList.remove('fa-eye-slash');
        eyeIcon.classList.add('fa-eye');
    }
}

// Login Handler
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Check credentials (you should change this!)
    if (username === 'admin' && password === 'Admin@123') {
        isLoggedIn = true;
        document.getElementById('loginSection').classList.add('hidden');
        document.getElementById('adminDashboard').classList.remove('hidden');
        document.getElementById('adminName').textContent = username;
        
        initializeDashboard();
        showNotification('Connexion réussie!', 'success');
    } else {
        showNotification('Identifiants incorrects!', 'error');
    }
});

// Logout Handler
function handleLogout() {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter?')) {
        isLoggedIn = false;
        document.getElementById('adminDashboard').classList.add('hidden');
        document.getElementById('loginSection').classList.remove('hidden');
        document.getElementById('loginForm').reset();
        showNotification('Déconnexion réussie', 'success');
    }
}

// Initialize Dashboard
function initializeDashboard() {
    console.log('Initializing dashboard...'); // Debug
    
    // Load all data
    const products = getProducts();
    const orders = getOrders();
    
    console.log('Products loaded:', products.length); // Debug
    console.log('Orders loaded:', orders.length); // Debug
    
    updateStatistics();
    renderRecentOrders();
    renderAllOrders();
    renderProducts();
    setupNavigationListeners();
    setupUploadOptions();
    
    console.log('Dashboard initialized successfully!'); // Debug
}

// Navigation Listeners
function setupNavigationListeners() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            switchSection(section);
        });
    });
}

function switchSection(sectionName) {
    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');
    
    // Update sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(`${sectionName}Section`).classList.add('active');
    
    // Update page title
    const titles = {
        'overview': { title: 'Aperçu', subtitle: 'Vue d\'ensemble de votre boutique' },
        'orders': { title: 'Gestion des Commandes', subtitle: 'Gérez et suivez toutes vos commandes' },
        'products': { title: 'Gestion des Produits', subtitle: 'Gérez votre catalogue de produits' },
        'settings': { title: 'Paramètres', subtitle: 'Configurez votre espace administrateur' }
    };
    
    document.getElementById('pageTitle').textContent = titles[sectionName].title;
    document.getElementById('pageSubtitle').textContent = titles[sectionName].subtitle;
    
    currentSection = sectionName;
    
    // Reload data when switching to specific sections
    if (sectionName === 'products') {
        console.log('Loading products...'); // Debug
        renderProducts();
    } else if (sectionName === 'orders') {
        renderAllOrders();
    } else if (sectionName === 'overview') {
        updateStatistics();
        renderRecentOrders();
    }
}

// Update Statistics
function updateStatistics() {
    const orders = getOrders();
    const products = getProducts();
    
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const confirmedOrders = orders.filter(o => o.status === 'confirmed').length;
    const totalRevenue = orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0);
    const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
    
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('pendingOrders').textContent = pendingOrders;
    document.getElementById('confirmedOrders').textContent = confirmedOrders;
    document.getElementById('totalRevenue').textContent = totalRevenue.toLocaleString();
    document.getElementById('totalProducts').textContent = products.length;
    document.getElementById('avgOrderValue').textContent = avgOrderValue.toLocaleString();
    document.getElementById('orderBadge').textContent = pendingOrders;
    
    // Update filter counts
    updateFilterCounts();
}

function updateFilterCounts() {
    const orders = getOrders();
    
    document.getElementById('allCount').textContent = orders.length;
    document.getElementById('pendingCount').textContent = orders.filter(o => o.status === 'pending').length;
    document.getElementById('confirmedCount').textContent = orders.filter(o => o.status === 'confirmed').length;
    document.getElementById('deliveredCount').textContent = orders.filter(o => o.status === 'delivered').length;
    document.getElementById('cancelledCount').textContent = orders.filter(o => o.status === 'cancelled').length;
}

// Render Recent Orders
function renderRecentOrders() {
    const orders = getOrders().slice(-5).reverse();
    const container = document.getElementById('recentOrdersList');
    
    if (orders.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #b0b0b0;">Aucune commande récente</p>';
        return;
    }
    
    container.innerHTML = orders.map(order => `
        <div class="recent-order-item">
            <div class="order-info">
                <h4>Commande #${order.id}</h4>
                <p><i class="fas fa-user"></i> ${order.customer.name} • <i class="fas fa-clock"></i> ${order.date}</p>
            </div>
            <div class="order-amount">${order.total} MAD</div>
        </div>
    `).join('');
}

// Render All Orders
function renderAllOrders() {
    const orders = getOrders();
    const container = document.getElementById('ordersListContainer');
    
    let filteredOrders = currentFilter === 'all' 
        ? orders 
        : orders.filter(o => o.status === currentFilter);
    
    // Search filter
    const searchTerm = document.getElementById('orderSearch')?.value.toLowerCase() || '';
    if (searchTerm) {
        filteredOrders = filteredOrders.filter(order => 
            order.id.toString().includes(searchTerm) ||
            order.customer.name.toLowerCase().includes(searchTerm) ||
            order.customer.phone.includes(searchTerm)
        );
    }
    
    if (filteredOrders.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #b0b0b0; padding: 40px;">Aucune commande trouvée</p>';
        return;
    }
    
    container.innerHTML = filteredOrders.reverse().map(order => `
        <div class="order-card">
            <div class="order-header">
                <span class="order-id">Commande #${order.id}</span>
                <span class="order-status ${order.status || 'pending'}">${getStatusText(order.status || 'pending')}</span>
            </div>
            <div class="order-body">
                <div class="order-customer">
                    <div class="customer-field">
                        <i class="fas fa-user"></i>
                        <div><strong>Client:</strong> <span>${order.customer.name}</span></div>
                    </div>
                    <div class="customer-field">
                        <i class="fas fa-phone"></i>
                        <div><strong>Téléphone:</strong> <span>${order.customer.phone}</span></div>
                    </div>
                    <div class="customer-field">
                        <i class="fas fa-map-marker-alt"></i>
                        <div><strong>Ville:</strong> <span>${order.customer.city}</span></div>
                    </div>
                    <div class="customer-field">
                        <i class="fas fa-calendar"></i>
                        <div><strong>Date:</strong> <span>${order.date}</span></div>
                    </div>
                </div>
                <div class="order-items">
                    <h4><i class="fas fa-shopping-bag"></i> Produits commandés:</h4>
                    ${order.items.map(item => `
                        <div class="order-item">
                            <i class="fas fa-box"></i> ${item.name} x${item.quantity} - ${item.price * item.quantity} MAD
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="order-footer">
                <div class="order-total">Total: ${order.total} MAD</div>
                <div class="order-actions">
                    ${order.status === 'pending' ? `
                        <button class="btn-confirm" onclick="updateOrderStatus(${order.id}, 'confirmed')">
                            <i class="fas fa-check"></i> Confirmer
                        </button>
                    ` : ''}
                    ${order.status === 'confirmed' ? `
                        <button class="btn-confirm" onclick="updateOrderStatus(${order.id}, 'delivered')">
                            <i class="fas fa-truck"></i> Marquer Livrée
                        </button>
                    ` : ''}
                    ${order.status !== 'cancelled' && order.status !== 'delivered' ? `
                        <button class="btn-cancel" onclick="updateOrderStatus(${order.id}, 'cancelled')">
                            <i class="fas fa-times"></i> Annuler
                        </button>
                    ` : ''}
                    <button class="btn-delete-order" onclick="deleteOrder(${order.id})">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function getStatusText(status) {
    const statusTexts = {
        'pending': 'En Attente',
        'confirmed': 'Confirmée',
        'delivered': 'Livrée',
        'cancelled': 'Annulée'
    };
    return statusTexts[status] || 'En Attente';
}

function updateOrderStatus(orderId, newStatus) {
    const orders = getOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);

    if (orderIndex !== -1) {
        orders[orderIndex].status = newStatus;
        saveOrders(orders);
        updateStatistics();
        renderAllOrders();
        renderRecentOrders();
        showNotification(`Commande #${orderId} mise à jour: ${getStatusText(newStatus)}`, 'success');
    }
}

function deleteOrder(orderId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette commande?')) {
        let orders = getOrders();
        orders = orders.filter(o => o.id !== orderId);
        saveOrders(orders);
        updateStatistics();
        renderAllOrders();
        renderRecentOrders();
        showNotification('Commande supprimée avec succès', 'success');
    }
}

// Filter Orders
document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', function() {
        document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.dataset.status;
        renderAllOrders();
    });
});

// Search Orders
document.addEventListener('DOMContentLoaded', function() {
    const orderSearch = document.getElementById('orderSearch');
    if (orderSearch) {
        orderSearch.addEventListener('input', renderAllOrders);
    }
    
    const productSearch = document.getElementById('productSearch');
    if (productSearch) {
        productSearch.addEventListener('input', renderProducts);
    }
});

// Render Products
function renderProducts() {
    const products = getProducts();
    const container = document.getElementById('productsListContainer');
    
    if (!container) {
        console.error('Container productsListContainer not found!');
        return;
    }
    
    console.log('Rendering products:', products); // Debug
    
    // Search filter
    const searchTerm = document.getElementById('productSearch')?.value.toLowerCase() || '';
    let filteredProducts = products;
    
    if (searchTerm) {
        filteredProducts = products.filter(product => 
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm)
        );
    }
    
    if (!filteredProducts || filteredProducts.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px;">
                <i class="fas fa-box-open" style="font-size: 80px; color: #666; margin-bottom: 20px;"></i>
                <p style="color: #b0b0b0; font-size: 1.2rem; margin-bottom: 20px;">Aucun produit trouvé</p>
                <button onclick="switchSection('add-product')" class="btn-primary" style="width: auto; padding: 15px 30px;">
                    <i class="fas fa-plus-circle"></i> Ajouter votre premier produit
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredProducts.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='https://via.placeholder.com/400x300?text=Image+non+disponible'">
            <div class="product-body">
                <div class="product-name">${product.name}</div>
                <div class="product-description">${product.description}</div>
                <div class="product-price">${product.price} MAD</div>
                <div class="product-actions">
                    <button class="btn-edit" onclick="editProduct(${product.id})">
                        <i class="fas fa-edit"></i> Modifier
                    </button>
                    <button class="btn-delete" onclick="deleteProduct(${product.id})">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function deleteProduct(productId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce produit?')) {
        let products = getProducts();
        products = products.filter(p => p.id !== productId);
        saveProducts(products);
        renderProducts();
        updateStatistics();
        showNotification('Produit supprimé avec succès', 'success');
    }
}

// Setup Upload Options
function setupUploadOptions() {
    const uploadOptions = document.querySelectorAll('.upload-option');
    
    uploadOptions.forEach(option => {
        option.addEventListener('click', function() {
            uploadOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            
            uploadType = this.dataset.type;
            
            if (uploadType === 'file') {
                document.getElementById('fileUploadArea').classList.remove('hidden');
                document.getElementById('urlUploadArea').classList.add('hidden');
            } else {
                document.getElementById('fileUploadArea').classList.add('hidden');
                document.getElementById('urlUploadArea').classList.remove('hidden');
            }
            
            // Reset previews
            selectedImageData = null;
            document.getElementById('imagePreview').classList.add('hidden');
            document.getElementById('urlImagePreview').classList.add('hidden');
        });
    });
    
    // File upload handler
    const fileInput = document.getElementById('productImageFile');
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                showNotification('Le fichier est trop volumineux (max 5MB)', 'error');
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(e) {
                selectedImageData = e.target.result;
                showImagePreview(selectedImageData, 'imagePreview');
            };
            reader.readAsDataURL(file);
        }
    });
    
    // URL upload handler
    const urlInput = document.getElementById('productImageUrl');
    urlInput.addEventListener('input', function() {
        const url = this.value.trim();
        if (url) {
            selectedImageData = url;
            showImagePreview(url, 'urlImagePreview');
        }
    });
}

function showImagePreview(imageSrc, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = `
        <img src="${imageSrc}" alt="Preview">
        <button type="button" onclick="removeImagePreview('${containerId}')">
            <i class="fas fa-times"></i>
        </button>
    `;
    container.classList.remove('hidden');
}

function removeImagePreview(containerId) {
    selectedImageData = null;
    document.getElementById(containerId).classList.add('hidden');
    document.getElementById('productImageFile').value = '';
    document.getElementById('productImageUrl').value = '';
}

// Add Product Form
document.getElementById('addProductForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (!selectedImageData) {
        showNotification('Veuillez ajouter une image pour le produit', 'error');
        return;
    }
    
    const newProduct = {
        id: Date.now(),
        name: document.getElementById('productName').value,
        price: parseFloat(document.getElementById('productPrice').value),
        description: document.getElementById('productDescription').value,
        image: selectedImageData
    };
    
    const products = getProducts();
    products.push(newProduct);
    saveProducts(products);
    
    // Reset form
    resetForm();
    
    renderProducts();
    updateStatistics();
    showNotification('Produit ajouté avec succès!', 'success');
    
    // Switch to products view
    switchSection('products');
});

// Reset form function
function resetForm() {
    document.getElementById('addProductForm').reset();
    selectedImageData = null;
    document.getElementById('imagePreview').classList.add('hidden');
    document.getElementById('urlImagePreview').classList.add('hidden');
    document.getElementById('imagePreview').innerHTML = '';
    document.getElementById('urlImagePreview').innerHTML = '';
    document.getElementById('productImageFile').value = '';
    document.getElementById('productImageUrl').value = '';
}

// Change Password
document.getElementById('changePasswordForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (newPassword !== confirmPassword) {
        showNotification('Les mots de passe ne correspondent pas', 'error');
        return;
    }
    
    if (newPassword.length < 6) {
        showNotification('Le mot de passe doit contenir au moins 6 caractères', 'error');
        return;
    }
    
    // In a real application, you would send this to a server
    // For now, we just show a success message
    showNotification('Mot de passe changé avec succès! (Note: Cette fonctionnalité nécessite un backend)', 'success');
    this.reset();
});

// Export Data
function exportData() {
    const data = {
        products: getProducts(),
        orders: getOrders(),
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zaynaluxe-data-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    showNotification('Données exportées avec succès!', 'success');
}

// Clear All Data
function clearAllData() {
    if (confirm('⚠️ ATTENTION: Cette action supprimera TOUTES les données (produits et commandes). Êtes-vous absolument sûr?')) {
        if (confirm('Dernière confirmation: Voulez-vous vraiment supprimer toutes les données?')) {
            localStorage.removeItem('products');
            localStorage.removeItem('orders');
            updateStatistics();
            renderProducts();
            renderAllOrders();
            renderRecentOrders();
            showNotification('Toutes les données ont été supprimées', 'success');
        }
    }
}

// Notification System
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    const bgColor = type === 'success' 
        ? 'linear-gradient(135deg, #4caf50, #45a049)' 
        : 'linear-gradient(135deg, #f44336, #d32f2f)';
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${bgColor};
        color: white;
        padding: 20px 30px;
        border-radius: 15px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        z-index: 10000;
        font-weight: 600;
        max-width: 400px;
        animation: slideIn 0.3s ease;
        border: 2px solid rgba(255, 255, 255, 0.3);
    `;
    
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        ${message}
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add CSS animations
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
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Toggle Inline Add Product Form
document.getElementById('toggleAddForm').addEventListener('click', function() {
    const form = document.getElementById('addProductInline');
    const isHidden = form.classList.contains('hidden');

    if (isHidden) {
        form.classList.remove('hidden');
        this.innerHTML = '<i class="fas fa-times"></i> Annuler';
        this.classList.add('active');
    } else {
        hideAddForm();
    }
});

function hideAddForm() {
    const form = document.getElementById('addProductInline');
    const button = document.getElementById('toggleAddForm');

    form.classList.add('hidden');
    button.innerHTML = '<i class="fas fa-plus-circle"></i> Ajouter un Produit';
    button.classList.remove('active');
    resetInlineForm();
}

// Setup Inline Upload Options
function setupInlineUploadOptions() {
    const uploadOptions = document.querySelectorAll('#fileOptionInline, #urlOptionInline');

    uploadOptions.forEach(option => {
        option.addEventListener('click', function() {
            uploadOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');

            const uploadType = this.dataset.type;

            if (uploadType === 'file') {
                document.getElementById('fileUploadAreaInline').classList.remove('hidden');
                document.getElementById('urlUploadAreaInline').classList.add('hidden');
            } else {
                document.getElementById('fileUploadAreaInline').classList.add('hidden');
                document.getElementById('urlUploadAreaInline').classList.remove('hidden');
            }

            // Reset previews
            selectedImageData = null;
            document.getElementById('imagePreviewInline').classList.add('hidden');
            document.getElementById('urlImagePreviewInline').classList.add('hidden');
        });
    });

    // File upload handler for inline form
    const fileInput = document.getElementById('productImageFileInline');
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                showNotification('Le fichier est trop volumineux (max 5MB)', 'error');
                return;
            }

            const reader = new FileReader();
            reader.onload = function(e) {
                selectedImageData = e.target.result;
                showImagePreview(selectedImageData, 'imagePreviewInline');
            };
            reader.readAsDataURL(file);
        }
    });

    // URL upload handler for inline form
    const urlInput = document.getElementById('productImageUrlInline');
    urlInput.addEventListener('input', function() {
        const url = this.value.trim();
        if (url) {
            selectedImageData = url;
            showImagePreview(url, 'urlImagePreviewInline');
        }
    });
}

// Add Product Inline Form
document.getElementById('addProductInlineForm').addEventListener('submit', function(e) {
    e.preventDefault();

    if (!selectedImageData) {
        showNotification('Veuillez ajouter une image pour le produit', 'error');
        return;
    }

    const newProduct = {
        id: Date.now(),
        name: document.getElementById('productNameInline').value,
        price: parseFloat(document.getElementById('productPriceInline').value),
        description: document.getElementById('productDescriptionInline').value,
        image: selectedImageData
    };

    const products = getProducts();
    products.push(newProduct);
    saveProducts(products);

    // Reset form and hide
    resetInlineForm();
    hideAddForm();

    renderProducts();
    updateStatistics();
    showNotification('Produit ajouté avec succès!', 'success');

    // Scroll to the new product
    setTimeout(() => {
        const newProductCard = document.querySelector(`.product-card:last-child`);
        if (newProductCard) {
            newProductCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 100);
});

// Reset Inline Form
function resetInlineForm() {
    document.getElementById('addProductInlineForm').reset();
    selectedImageData = null;
    document.getElementById('imagePreviewInline').classList.add('hidden');
    document.getElementById('urlImagePreviewInline').classList.add('hidden');
    document.getElementById('imagePreviewInline').innerHTML = '';
    document.getElementById('urlImagePreviewInline').innerHTML = '';
    document.getElementById('productImageFileInline').value = '';
    document.getElementById('productImageUrlInline').value = '';

    // Reset upload options
    document.getElementById('fileOptionInline').classList.add('active');
    document.getElementById('urlOptionInline').classList.remove('active');
    document.getElementById('fileUploadAreaInline').classList.remove('hidden');
    document.getElementById('urlUploadAreaInline').classList.add('hidden');
}

// Edit Product Function
function editProduct(productId) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);

    if (!product) {
        showNotification('Produit non trouvé', 'error');
        return;
    }

    // Populate edit form
    document.getElementById('editProductId').value = product.id;
    document.getElementById('editProductName').value = product.name;
    document.getElementById('editProductPrice').value = product.price;
    document.getElementById('editProductDescription').value = product.description;

    // Handle image
    selectedImageData = product.image;
    if (product.image.startsWith('data:') || product.image.startsWith('blob:')) {
        // Base64 or blob image
        showImagePreview(product.image, 'editImagePreviewInline');
        document.getElementById('editFileOptionInline').classList.add('active');
        document.getElementById('editUrlOptionInline').classList.remove('active');
        document.getElementById('editFileUploadAreaInline').classList.remove('hidden');
        document.getElementById('editUrlUploadAreaInline').classList.add('hidden');
    } else {
        // URL image
        document.getElementById('editProductImageUrlInline').value = product.image;
        showImagePreview(product.image, 'editUrlImagePreviewInline');
        document.getElementById('editUrlOptionInline').classList.add('active');
        document.getElementById('editFileOptionInline').classList.remove('active');
        document.getElementById('editUrlUploadAreaInline').classList.remove('hidden');
        document.getElementById('editFileUploadAreaInline').classList.add('hidden');
    }

    // Show edit form and hide add form if visible
    document.getElementById('editProductInline').classList.remove('hidden');
    document.getElementById('addProductInline').classList.add('hidden');
    document.getElementById('toggleAddForm').innerHTML = '<i class="fas fa-plus-circle"></i> Ajouter un Produit';
    document.getElementById('toggleAddForm').classList.remove('active');

    // Scroll to edit form
    document.getElementById('editProductInline').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Setup Edit Inline Upload Options
function setupEditInlineUploadOptions() {
    const uploadOptions = document.querySelectorAll('#editFileOptionInline, #editUrlOptionInline');

    uploadOptions.forEach(option => {
        option.addEventListener('click', function() {
            uploadOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');

            const uploadType = this.dataset.type;

            if (uploadType === 'file') {
                document.getElementById('editFileUploadAreaInline').classList.remove('hidden');
                document.getElementById('editUrlUploadAreaInline').classList.add('hidden');
            } else {
                document.getElementById('editFileUploadAreaInline').classList.add('hidden');
                document.getElementById('editUrlUploadAreaInline').classList.remove('hidden');
            }

            // Reset previews
            selectedImageData = null;
            document.getElementById('editImagePreviewInline').classList.add('hidden');
            document.getElementById('editUrlImagePreviewInline').classList.add('hidden');
        });
    });

    // File upload handler for edit form
    const fileInput = document.getElementById('editProductImageFileInline');
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                showNotification('Le fichier est trop volumineux (max 5MB)', 'error');
                return;
            }

            const reader = new FileReader();
            reader.onload = function(e) {
                selectedImageData = e.target.result;
                showImagePreview(selectedImageData, 'editImagePreviewInline');
            };
            reader.readAsDataURL(file);
        }
    });

    // URL upload handler for edit form
    const urlInput = document.getElementById('editProductImageUrlInline');
    urlInput.addEventListener('input', function() {
        const url = this.value.trim();
        if (url) {
            selectedImageData = url;
            showImagePreview(url, 'editUrlImagePreviewInline');
        }
    });
}

function hideEditForm() {
    document.getElementById('editProductInline').classList.add('hidden');
    resetEditInlineForm();
}

// Edit Product Inline Form
document.getElementById('editProductInlineForm').addEventListener('submit', function(e) {
    e.preventDefault();

    if (!selectedImageData) {
        showNotification('Veuillez ajouter une image pour le produit', 'error');
        return;
    }

    const productId = parseInt(document.getElementById('editProductId').value);
    const products = getProducts();
    const productIndex = products.findIndex(p => p.id === productId);

    if (productIndex === -1) {
        showNotification('Produit non trouvé', 'error');
        return;
    }

    // Update product
    products[productIndex] = {
        ...products[productIndex],
        name: document.getElementById('editProductName').value,
        price: parseFloat(document.getElementById('editProductPrice').value),
        description: document.getElementById('editProductDescription').value,
        image: selectedImageData
    };

    saveProducts(products);

    // Reset form and hide
    resetEditInlineForm();
    hideEditForm();

    renderProducts();
    updateStatistics();
    showNotification('Produit modifié avec succès!', 'success');

    // Scroll to the updated product
    setTimeout(() => {
        const updatedProductCard = document.querySelector(`.product-card button[onclick="editProduct(${productId})"]`);
        if (updatedProductCard) {
            updatedProductCard.closest('.product-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 100);
});

// Reset Edit Inline Form
function resetEditInlineForm() {
    document.getElementById('editProductInlineForm').reset();
    selectedImageData = null;
    document.getElementById('editImagePreviewInline').classList.add('hidden');
    document.getElementById('editUrlImagePreviewInline').classList.add('hidden');
    document.getElementById('editImagePreviewInline').innerHTML = '';
    document.getElementById('editUrlImagePreviewInline').innerHTML = '';
    document.getElementById('editProductImageFileInline').value = '';
    document.getElementById('editProductImageUrlInline').value = '';

    // Reset upload options
    document.getElementById('editFileOptionInline').classList.add('active');
    document.getElementById('editUrlOptionInline').classList.remove('active');
    document.getElementById('editFileUploadAreaInline').classList.remove('hidden');
    document.getElementById('editUrlUploadAreaInline').classList.add('hidden');
}

// Initialize Inline Upload Options
window.addEventListener('DOMContentLoaded', function() {
    setupInlineUploadOptions();
    setupEditInlineUploadOptions();
    // You could add session management here
});
