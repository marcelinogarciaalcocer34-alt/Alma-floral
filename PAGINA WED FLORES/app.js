/* ==========================================================================
   Alma Floral - Core JS Application Logic
   ========================================================================== */

// 1. Default Catalog Products Data (in Bolivianos - Bs.)
const DEFAULT_PRODUCTS = [
    {
        id: 'ramo-amor-clasico',
        name: 'Ramo Amor Clásico',
        price: 250.00,
        category: 'clasicos',
        image: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=600&q=80',
        badge: 'Más Vendido',
        rating: 5,
        desc: 'Un majestuoso arreglo de 24 hermosas rosas rojas de tallo largo envuelto en papel coreano importado.'
    },
    {
        id: 'ramo-romance-primavera',
        name: 'Romance de Primavera',
        price: 280.00,
        category: 'romance',
        image: 'https://images.unsplash.com/photo-1533616688419-b7a585564566?auto=format&fit=crop&w=600&q=80',
        badge: 'Nuevo',
        rating: 5,
        desc: 'Delicada combinación de rosas rosadas y blancas, acompañadas de flores silvestres finas de estación.'
    },
    {
        id: 'box-elegancia-dorada',
        name: 'Box Elegancia Dorada',
        price: 450.00,
        category: 'lujo',
        image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
        badge: 'Premium',
        rating: 5,
        desc: 'Exclusiva caja cilíndrica de lujo color dorado metálico con 36 rosas rojas y detalles elegantes.'
    },
    {
        id: 'ramo-atardecer-calido',
        name: 'Ramo Atardecer Cálido',
        price: 260.00,
        category: 'clasicos',
        image: 'https://images.unsplash.com/photo-1596436889106-be35e843f974?auto=format&fit=crop&w=600&q=80',
        badge: null,
        rating: 4,
        desc: 'Combinación luminosa de rosas amarillas y color durazno, envuelto en yute de fibra natural rústica.'
    },
    {
        id: 'ramo-suspiro-rosa',
        name: 'Ramo Suspiro Rosa',
        price: 150.00,
        category: 'romance',
        image: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=600&q=80',
        badge: 'Oferta',
        rating: 5,
        desc: 'Un tierno detalle de 12 rosas rosadas premium envoltura de papel coreano suave, perfecto para agradecer.'
    },
    {
        id: 'box-noche-infinita',
        name: 'Box Noche Infinita',
        price: 490.00,
        category: 'lujo',
        image: 'https://images.unsplash.com/photo-1574889767711-2eb962f3a6cf?auto=format&fit=crop&w=600&q=80',
        badge: 'Exclusivo',
        rating: 5,
        desc: 'Sofisticada caja premium negra mate rellena con rosas rojas e impecables rosas blancas alternadas.'
    }
];

// Default Business Config Settings
const DEFAULT_SETTINGS = {
    whatsapp: '59170000000', // Bolivia code is 591 + mock number
    email: 'ventas@almafloral.com'
};

// 2. Active State
let products = JSON.parse(localStorage.getItem('alma_products')) || [];
if (products.length === 0) {
    products = [...DEFAULT_PRODUCTS];
    localStorage.setItem('alma_products', JSON.stringify(products));
}

let settings = JSON.parse(localStorage.getItem('alma_settings')) || { ...DEFAULT_SETTINGS };
let cart = JSON.parse(localStorage.getItem('alma_floral_cart')) || [];
let isAdmin = sessionStorage.getItem('alma_admin_active') === 'true';
let orders = JSON.parse(localStorage.getItem('alma_orders')) || [];
let activeCoupon = null;
let currentCatalogFilter = 'all';
const COUPON_DISCOUNTS = {
    ALMA10: 0.10,
    FLORES20: 0.20,
    ROSA15: 0.15
};
const TOAST_DURATION = 3200;

// Custom Bouquet designer choices
const customBouquetState = {
    color: 'red',
    colorName: 'Rojas',
    qty: 12,
    wrap: 'korean',
    wrapName: 'Papel Coreano',
    cardText: '',
    basePrice: 150.00 // base price in Bs.
};

// Color Hex Map for Custom Visualizer
const COLOR_HEX_MAP = {
    red: { fill: '#bb1b31', dark: '#8a0f1e', center: '#e64a5e' },
    pink: { fill: '#f7a8b8', dark: '#d66b81', center: '#ffffff' },
    white: { fill: '#f7f6f0', dark: '#d4d2c8', center: '#e5e3d7' },
    yellow: { fill: '#ffd15c', dark: '#dca61a', center: '#ffffff' }
};

// Wrapper Colors for Preview Customizer
const WRAPPER_COLORS = {
    korean: { back: '#e5c5b5', front: '#d4b4a3' },
    rustic: { back: '#d2bba8', front: '#bfa38a' },
    box: { back: '#3d3737', front: '#252121' }
};

// Image placeholder in case upload is blank (for edits/creates)
let uploadedPhotoBase64 = '';

// 3. Document Elements Ready
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    applySettingsToUI();
    initVisualEffects();
    renderCatalog('all');
    setupEventListeners();
    updateCartUI();
    updateBouquetPreview();
    
    // Check if admin is active on reload
    if (isAdmin) {
        enableAdminMode();
    }
}

// Apply settings to the page
function applySettingsToUI() {
    const footerPhone = document.getElementById('footer-phone-text');
    const footerEmail = document.getElementById('footer-email-text');
    const floatWaBtn = document.getElementById('whatsapp-float-btn');
    
    if (footerPhone) footerPhone.textContent = `+${settings.whatsapp}`;
    if (footerEmail) footerEmail.textContent = settings.email;
    
    if (floatWaBtn) {
        floatWaBtn.href = `https://wa.me/${settings.whatsapp}?text=Hola!%20Quisiera%20hacer%20una%20consulta%20sobre%20sus%20ramos%20de%20rosas.`;
    }
}

// 4. Set Up DOM Event Listeners
function setupEventListeners() {
    // Scroll Header effect
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.site-header');
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        highlightActiveSection();
    });

    // Mobile Navigation Drawer Toggle
    const mobileBtn = document.getElementById('mobile-menu-toggle');
    const mainNav = document.getElementById('main-nav');
    
    mobileBtn.addEventListener('click', () => {
        mainNav.classList.toggle('open');
        const icon = mobileBtn.querySelector('i');
        if (mainNav.classList.contains('open')) {
            icon.className = 'fa-solid fa-times';
        } else {
            icon.className = 'fa-solid fa-bars';
        }
    });

    // Close mobile nav when clicking a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            mainNav.classList.remove('open');
            mobileBtn.querySelector('i').className = 'fa-solid fa-bars';
            
            document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // Catalog Search, Filter and Sort
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderCatalog(btn.dataset.filter);
        });
    });

    const catalogSearch = document.getElementById('catalog-search');
    const catalogSort = document.getElementById('catalog-sort');
    if (catalogSearch) {
        catalogSearch.addEventListener('input', () => renderCatalog(currentCatalogFilter));
    }
    if (catalogSort) {
        catalogSort.addEventListener('change', () => renderCatalog(currentCatalogFilter));
    }

    // Cart Drawer Toggle
    const cartToggle = document.getElementById('cart-toggle-btn');
    const cartClose = document.getElementById('cart-close-btn');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');

    const openCart = () => {
        cartSidebar.classList.add('open');
        cartOverlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    };

    const closeCart = () => {
        cartSidebar.classList.remove('open');
        cartOverlay.classList.remove('open');
        document.body.style.overflow = '';
    };

    cartToggle.addEventListener('click', openCart);
    cartClose.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    // Checkout Modal
    const checkoutBtn = document.getElementById('checkout-btn');
    const modalClose = document.getElementById('modal-close-btn');
    const checkoutModal = document.getElementById('checkout-modal');
    const modalOverlay = document.getElementById('modal-overlay');

    const openModal = () => {
        checkoutModal.classList.add('open');
        modalOverlay.classList.add('open');
    };

    const closeModal = () => {
        checkoutModal.classList.remove('open');
        if (!document.querySelector('.checkout-modal.open')) {
            modalOverlay.classList.remove('open');
        }
    };

    checkoutBtn.addEventListener('click', () => {
        closeCart();
        openModal();
    });
    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', () => {
        closeModal();
        closeAllModalWindows();
    });

    // Quick View Modal
    const quickViewModal = document.getElementById('quick-view-modal');
    const quickViewClose = document.getElementById('quick-view-close-btn');
    const qvAddCartBtn = document.getElementById('qv-add-cart-btn');

    quickViewClose.addEventListener('click', () => closeAllModalWindows());
    qvAddCartBtn.addEventListener('click', () => {
        const productId = qvAddCartBtn.dataset.productId;
        if (productId) {
            addStandardProductToCart(productId);
            closeAllModalWindows();
        }
    });

    // Order Tracker Modal
    const trackerOpenBtn = document.getElementById('open-tracker-btn');
    const trackerModal = document.getElementById('order-tracker-modal');
    const trackerClose = document.getElementById('tracker-close-btn');
    const trackerSearchBtn = document.getElementById('tracker-search-btn');
    const trackerCodeInput = document.getElementById('tracker-code-input');

    trackerOpenBtn.addEventListener('click', () => {
        openTrackerModal();
    });
    trackerClose.addEventListener('click', () => closeAllModalWindows());
    trackerSearchBtn.addEventListener('click', () => searchOrderByCode());
    trackerCodeInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            searchOrderByCode();
        }
    });

    // Coupon actions
    const applyCouponBtn = document.getElementById('apply-coupon-btn');
    applyCouponBtn.addEventListener('click', applyCoupon);

    // Admin Login Modal Toggle
    const adminLoginBtn = document.getElementById('admin-login-btn');
    const adminModalClose = document.getElementById('admin-modal-close-btn');
    const adminLoginModal = document.getElementById('admin-login-modal');
    
    adminLoginBtn.addEventListener('click', () => {
        if (isAdmin) {
            // Already admin -> log out
            disableAdminMode();
        } else {
            // Open modal
            adminLoginModal.classList.add('open');
            modalOverlay.classList.add('open');
            document.getElementById('admin-password').value = '';
            document.getElementById('admin-login-error').style.display = 'none';
        }
    });

    adminModalClose.addEventListener('click', () => {
        adminLoginModal.classList.remove('open');
        if (!document.querySelector('.checkout-modal.open')) {
            modalOverlay.classList.remove('open');
        }
    });

    // Admin Password Submission
    const adminLoginForm = document.getElementById('admin-login-form');
    adminLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pw = document.getElementById('admin-password').value;
        if (pw === 'admin123') {
            enableAdminMode();
            adminLoginModal.classList.remove('open');
            if (!document.querySelector('.checkout-modal.open')) {
                modalOverlay.classList.remove('open');
            }
        } else {
            document.getElementById('admin-login-error').style.display = 'block';
        }
    });

    // Admin Logout Card Click
    document.getElementById('admin-logout-btn').addEventListener('click', disableAdminMode);

    // Admin Photo File Upload Reader (Base64 conversion)
    const adminPhotoInput = document.getElementById('admin-photo');
    const adminPhotoPreview = document.getElementById('admin-photo-preview');
    const adminPhotoPlaceholder = document.getElementById('admin-photo-placeholder');

    adminPhotoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                uploadedPhotoBase64 = event.target.result;
                adminPhotoPreview.src = uploadedPhotoBase64;
                adminPhotoPreview.style.display = 'block';
                adminPhotoPlaceholder.style.display = 'none';
            };
            reader.readAsDataURL(file);
        }
    });

    // Admin Save Product Form Submit
    const adminProductForm = document.getElementById('admin-product-form');
    adminProductForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveProductFromAdmin();
    });

    // Admin Cancel Edit Button
    document.getElementById('admin-cancel-btn').addEventListener('click', resetAdminForm);

    // Admin Configuration Settings Form
    const adminSettingsForm = document.getElementById('admin-settings-form');
    adminSettingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveSettingsFromAdmin();
    });

    // Custom Bouquet Options Controls
    const colorItems = document.querySelectorAll('.color-item');
    colorItems.forEach(item => {
        item.addEventListener('click', () => {
            colorItems.forEach(c => c.classList.remove('active'));
            item.classList.add('active');
            customBouquetState.color = item.dataset.color;
            customBouquetState.colorName = item.dataset.colorName;
            updateBouquetPreview();
        });
    });

    const qtyItems = document.querySelectorAll('.qty-item');
    qtyItems.forEach(item => {
        item.addEventListener('click', () => {
            qtyItems.forEach(q => q.classList.remove('active'));
            item.classList.add('active');
            customBouquetState.qty = parseInt(item.dataset.qty);
            updateBouquetPreview();
        });
    });

    const wrapItems = document.querySelectorAll('.wrap-item');
    wrapItems.forEach(item => {
        item.addEventListener('click', () => {
            wrapItems.forEach(w => w.classList.remove('active'));
            item.classList.add('active');
            customBouquetState.wrap = item.dataset.wrap;
            customBouquetState.wrapName = item.dataset.wrapName;
            updateBouquetPreview();
        });
    });

    const cardTextarea = document.getElementById('custom-card-text');
    cardTextarea.addEventListener('input', () => {
        customBouquetState.cardText = cardTextarea.value;
    });

    const addCustomBtn = document.getElementById('add-custom-bouquet-btn');
    addCustomBtn.addEventListener('click', () => {
        addCustomBouquetToCart();
        openCart();
    });

    // FAQ Accordions
    const faqTriggers = document.querySelectorAll('.faq-trigger');
    faqTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const faqItem = trigger.parentElement;
            const content = trigger.nextElementSibling;
            
            faqItem.classList.toggle('active');
            
            if (faqItem.classList.contains('active')) {
                content.style.maxHeight = content.scrollHeight + 'px';
            } else {
                content.style.maxHeight = '0px';
            }
        });
    });

    // Checkout Form Submit -> WhatsApp Message + Email
    const checkoutForm = document.getElementById('checkout-form');
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        sendOrderDualNotifications();
        closeModal();
    });

    // Keyboard shortcuts for better modal and drawer navigation
    window.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;

        event.preventDefault();

        const cartSidebar = document.getElementById('cart-sidebar');
        const cartOverlay = document.getElementById('cart-overlay');
        const mainNav = document.getElementById('main-nav');

        if (cartSidebar?.classList.contains('open')) {
            cartSidebar.classList.remove('open');
            cartOverlay?.classList.remove('open');
            document.body.style.overflow = '';
            return;
        }

        if (mainNav?.classList.contains('open')) {
            mainNav.classList.remove('open');
            const mobileBtn = document.getElementById('mobile-menu-toggle');
            const icon = mobileBtn?.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-bars';
            return;
        }

        closeAllModalWindows();
    });
}

// 5. Render Catalog
function getFilteredProducts() {
    const searchValue = document.getElementById('catalog-search')?.value?.trim().toLowerCase() || '';
    const sortValue = document.getElementById('catalog-sort')?.value || 'featured';

    let filtered = products.filter(p => currentCatalogFilter === 'all' ? true : p.category === currentCatalogFilter);

    if (searchValue) {
        filtered = filtered.filter(p => {
            const haystack = `${p.name} ${p.desc} ${p.category}`.toLowerCase();
            return haystack.includes(searchValue);
        });
    }

    const sorted = [...filtered];
    if (sortValue === 'price-asc') {
        sorted.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'price-desc') {
        sorted.sort((a, b) => b.price - a.price);
    } else if (sortValue === 'rating') {
        sorted.sort((a, b) => b.rating - a.rating);
    }

    return sorted;
}

function renderCatalog(filter = 'all') {
    currentCatalogFilter = filter;
    const grid = document.getElementById('products-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const filtered = getFilteredProducts();

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-magnifying-glass"></i>
                <h3>No encontramos ramos con ese criterio</h3>
                <p>Prueba con otro nombre, categoría o limpia la búsqueda.</p>
            </div>
        `;
        return;
    }

    filtered.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.setAttribute('data-category', product.category);

        let badgeHtml = product.badge  
            ? `<span class="product-badge">${product.badge}</span>` 
            : '';

        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            starsHtml += i <= product.rating 
                ? '<i class="fa-solid fa-star"></i>' 
                : '<i class="fa-regular fa-star"></i>';
        }

        // Add Edit / Delete Actions block for administrators
        const adminActionsHtml = `
            <div class="product-admin-actions">
                <button class="btn-admin-action btn-admin-edit" onclick="editProduct('${product.id}')" title="Editar Producto">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="btn-admin-action btn-admin-delete" onclick="deleteProduct('${product.id}')" title="Eliminar Producto">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;

        card.innerHTML = `
            ${adminActionsHtml}
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.name}">
                ${badgeHtml}
            </div>
            <div class="product-info">
                <div class="product-rating">${starsHtml}</div>
                <h3>${product.name}</h3>
                <p class="product-desc">${product.desc}</p>
                <div class="product-footer">
                    <span class="product-price">${product.price.toFixed(2)} Bs.</span>
                    <div class="product-actions">
                        <button class="btn-view-product" onclick="openQuickView('${product.id}')" aria-label="Ver detalle">
                            <i class="fa-solid fa-eye"></i>
                        </button>
                        <button class="btn-add-cart" onclick="addStandardProductToCart('${product.id}')" aria-label="Agregar al carrito">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// 6. Navigation highlighting helper
function highlightActiveSection() {
    const sections = document.querySelectorAll('section, footer');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let currentId = '';
    const scrollPosition = window.scrollY + 100;

    sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');
        
        if (id && scrollPosition >= top && scrollPosition < top + height) {
            currentId = id;
        }
    });

    if (currentId) {
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentId}`) {
                link.classList.add('active');
            }
        });
    }
}

function closeAllModalWindows() {
    document.querySelectorAll('.checkout-modal.open').forEach(modal => modal.classList.remove('open'));
    document.getElementById('modal-overlay').classList.remove('open');
}

function initVisualEffects() {
    const canvas = document.getElementById('petals-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const petals = [];

    const resizeCanvas = () => {
        const dpr = window.devicePixelRatio || 1;
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        petals.length = 0;

        const count = Math.min(70, Math.max(35, Math.floor(window.innerWidth / 22)));
        for (let i = 0; i < count; i++) {
            petals.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                size: Math.random() * 10 + 8,
                speed: Math.random() * 0.8 + 0.35,
                sway: Math.random() * 0.025 + 0.01,
                drift: Math.random() * 2 + 1
            });
        }
    };

    const drawPetal = (petal) => {
        ctx.save();
        ctx.translate(petal.x, petal.y);
        ctx.scale(1, 0.8);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(petal.size * 0.7, petal.size * 0.3, petal.size * 0.3, petal.size * 0.8);
        ctx.quadraticCurveTo(0, petal.size * 1.1, -petal.size * 0.3, petal.size * 0.8);
        ctx.quadraticCurveTo(-petal.size * 0.7, petal.size * 0.3, 0, 0);
        ctx.fillStyle = `rgba(255, 182, 193, ${0.35 + petal.size / 40})`;
        ctx.fill();
        ctx.restore();
    };

    const animate = () => {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        petals.forEach((petal) => {
            petal.y += petal.speed;
            petal.x += Math.sin((petal.y + petal.drift) / 80) * petal.sway;
            if (petal.y > window.innerHeight + 20) {
                petal.y = -20;
                petal.x = Math.random() * window.innerWidth;
            }
            drawPetal(petal);
        });
        requestAnimationFrame(animate);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    animate();
}

function showToast(title, message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
    `;

    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));

    clearTimeout(toast.timeoutId);
    toast.timeoutId = setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 260);
    }, TOAST_DURATION);
}

function openQuickView(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const categoryLabel = product.category === 'lujo' ? 'Cajas de Lujo' : product.category === 'romance' ? 'Románticos' : 'Clásicos';
    document.getElementById('qv-image').src = product.image;
    document.getElementById('qv-image').alt = product.name;
    document.getElementById('qv-badge').textContent = product.badge || 'Colección';
    document.getElementById('qv-category').textContent = categoryLabel;
    document.getElementById('qv-title').textContent = product.name;
    document.getElementById('qv-price').textContent = `${product.price.toFixed(2)} Bs.`;
    document.getElementById('qv-desc').textContent = product.desc;

    const ratingContainer = document.getElementById('qv-rating');
    ratingContainer.innerHTML = '';
    for (let i = 0; i < 5; i++) {
        const icon = document.createElement('i');
        icon.className = i < product.rating ? 'fa-solid fa-star' : 'fa-regular fa-star';
        ratingContainer.appendChild(icon);
    }

    document.getElementById('qv-add-cart-btn').dataset.productId = product.id;
    document.getElementById('quick-view-modal').classList.add('open');
    document.getElementById('modal-overlay').classList.add('open');
}

function openTrackerModal() {
    const trackerModal = document.getElementById('order-tracker-modal');
    const modalOverlay = document.getElementById('modal-overlay');

    if (orders.length > 0) {
        const latestOrder = orders[0];
        document.getElementById('tracker-code-input').value = latestOrder.code;
        updateTrackerView(latestOrder);
    } else {
        document.getElementById('tracker-code-input').value = '';
        document.getElementById('tracker-not-found').style.display = 'none';
        document.getElementById('tracker-details-container').style.display = 'block';
        document.getElementById('tracker-order-code').textContent = '#AF-0000';
        document.getElementById('tracker-customer-name').textContent = 'Tu pedido aparecerá aquí';
        document.getElementById('tracker-recipient-name').textContent = '---';
        document.getElementById('tracker-delivery-time').textContent = 'Aún no hay entregas registradas';
    }

    trackerModal.classList.add('open');
    modalOverlay.classList.add('open');
}

function updateTrackerView(order) {
    const detailsContainer = document.getElementById('tracker-details-container');
    const notFound = document.getElementById('tracker-not-found');
    const waLink = document.getElementById('tracker-wa-link');

    if (!order) {
        detailsContainer.style.display = 'none';
        notFound.style.display = 'block';
        return;
    }

    document.getElementById('tracker-order-code').textContent = order.code;
    document.getElementById('tracker-customer-name').textContent = order.customerName;
    document.getElementById('tracker-recipient-name').textContent = order.recipientName;
    document.getElementById('tracker-delivery-time').textContent = `${order.deliveryDate} · ${order.deliveryTime}`;
    waLink.href = `https://wa.me/${settings.whatsapp}?text=Hola%20quiero%20consultar%20mi%20pedido%20${order.code}`;

    const stepOrder = ['received', 'preparing', 'shipping', 'delivered'];
    const activeIndex = stepOrder.indexOf(order.status || 'preparing');
    stepOrder.forEach((step, index) => {
        const element = document.getElementById(`step-${step}`);
        if (element) {
            element.classList.toggle('active', index <= activeIndex);
        }
    });

    notFound.style.display = 'none';
    detailsContainer.style.display = 'block';
}

function searchOrderByCode() {
    const code = document.getElementById('tracker-code-input').value.trim().toUpperCase();
    const order = orders.find(entry => entry.code.toUpperCase() === code);
    updateTrackerView(order || null);
}

function applyCoupon() {
    const input = document.getElementById('coupon-code-input');
    const message = document.getElementById('coupon-msg');

    if (!cart.length) {
        activeCoupon = null;
        updateCartUI();
        message.textContent = 'Agrega un ramo al carrito antes de usar un cupón.';
        message.className = 'coupon-msg error';
        showToast('Cupón no aplicado', 'El carrito está vacío.');
        return;
    }

    const code = input.value.trim().toUpperCase();
    if (!code) {
        activeCoupon = null;
        updateCartUI();
        message.textContent = 'Escribe un código para aplicar.';
        message.className = 'coupon-msg error';
        return;
    }

    if (COUPON_DISCOUNTS[code]) {
        activeCoupon = code;
        updateCartUI();
        message.textContent = `Cupón aplicado: ${code} (${COUPON_DISCOUNTS[code] * 100}%).`;
        message.className = 'coupon-msg success';
        showToast('Cupón aplicado', `Se aplicó un descuento del ${COUPON_DISCOUNTS[code] * 100}%.`);
    } else {
        activeCoupon = null;
        updateCartUI();
        message.textContent = 'Código inválido o caducado.';
        message.className = 'coupon-msg error';
        showToast('Cupón inválido', 'El código ingresado no está disponible.');
    }
}

// 7. Dynamic Customizer Bouquet Pricing & SVG Drawing
function updateBouquetPreview() {
    let price = customBouquetState.basePrice;
    
    // Addons based on quantities
    const qtyBtn = document.querySelector(`.qty-item[data-qty="${customBouquetState.qty}"]`);
    if (qtyBtn) price += parseFloat(qtyBtn.dataset.price);

    // Addons based on wrap style
    const wrapBtn = document.querySelector(`.wrap-item[data-wrap="${customBouquetState.wrap}"]`);
    if (wrapBtn) price += parseFloat(wrapBtn.dataset.price);

    customBouquetState.currentPrice = price;

    document.getElementById('preview-total-price').textContent = `${price.toFixed(2)} Bs.`;
    
    const summaryText = `Ramo de Rosas ${customBouquetState.colorName} x${customBouquetState.qty} con ${customBouquetState.wrapName}`;
    document.getElementById('preview-text-summary').textContent = summaryText;

    const wrapperColors = WRAPPER_COLORS[customBouquetState.wrap];
    document.getElementById('preview-wrap-back').setAttribute('fill', wrapperColors.back);
    document.getElementById('preview-wrap-front').setAttribute('fill', wrapperColors.front);

    drawRosesInSVG();
}

function drawRosesInSVG() {
    const rosesGroup = document.getElementById('preview-roses-group');
    rosesGroup.innerHTML = ''; // Clear previous

    const colorConfig = COLOR_HEX_MAP[customBouquetState.color];
    const qty = customBouquetState.qty;

    const rosePoints = [];
    const centerX = 100;
    const centerY = 85;

    if (qty === 12) {
        rosePoints.push({ x: centerX, y: centerY });
        for (let i = 0; i < 7; i++) {
            const angle = (i * 2 * Math.PI) / 7;
            rosePoints.push({ x: centerX + 18 * Math.cos(angle), y: centerY + 16 * Math.sin(angle) });
        }
        for (let i = 0; i < 4; i++) {
            const angle = (i * 2 * Math.PI) / 4 + Math.PI/6;
            rosePoints.push({ x: centerX + 30 * Math.cos(angle), y: centerY + 28 * Math.sin(angle) });
        }
    } else if (qty === 24) {
        rosePoints.push({ x: centerX, y: centerY });
        for (let i = 0; i < 8; i++) {
            const angle = (i * 2 * Math.PI) / 8;
            rosePoints.push({ x: centerX + 16 * Math.cos(angle), y: centerY + 14 * Math.sin(angle) });
        }
        for (let i = 0; i < 15; i++) {
            const angle = (i * 2 * Math.PI) / 15 + Math.PI/10;
            rosePoints.push({ x: centerX + 34 * Math.cos(angle), y: centerY + 30 * Math.sin(angle) });
        }
    } else if (qty === 50) {
        rosePoints.push({ x: centerX, y: centerY });
        for (let i = 0; i < 8; i++) {
            const angle = (i * 2 * Math.PI) / 8;
            rosePoints.push({ x: centerX + 15 * Math.cos(angle), y: centerY + 13 * Math.sin(angle) });
        }
        for (let i = 0; i < 16; i++) {
            const angle = (i * 2 * Math.PI) / 16 + Math.PI/16;
            rosePoints.push({ x: centerX + 30 * Math.cos(angle), y: centerY + 25 * Math.sin(angle) });
        }
        for (let i = 0; i < 25; i++) {
            const angle = (i * 2 * Math.PI) / 25;
            rosePoints.push({ x: centerX + 48 * Math.cos(angle), y: centerY + 40 * Math.sin(angle) });
        }
    } else { // 100 roses
        rosePoints.push({ x: centerX, y: centerY });
        const rings = [
            { count: 8, rx: 12, ry: 10 },
            { count: 16, rx: 25, ry: 20 },
            { count: 28, rx: 42, ry: 34 },
            { count: 48, rx: 58, ry: 48 }
        ];
        
        rings.forEach((ring, ringIdx) => {
            for (let i = 0; i < ring.count; i++) {
                const angle = (i * 2 * Math.PI) / ring.count + (ringIdx * Math.PI / 8);
                rosePoints.push({
                    x: centerX + ring.rx * Math.cos(angle),
                    y: centerY + ring.ry * Math.sin(angle)
                });
            }
        });
    }

    rosePoints.sort((a, b) => a.y - b.y);

    rosePoints.forEach((point) => {
        let r = 8;
        if (qty === 24) r = 7;
        if (qty === 50) r = 6.2;
        if (qty === 100) r = 5.2;

        const roseG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        roseG.setAttribute('transform', `translate(${point.x}, ${point.y})`);

        const baseCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        baseCircle.setAttribute('cx', '0');
        baseCircle.setAttribute('cy', '0');
        baseCircle.setAttribute('r', (r + 1.5).toString());
        baseCircle.setAttribute('fill', colorConfig.dark);
        roseG.appendChild(baseCircle);

        const coreCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        coreCircle.setAttribute('cx', '0');
        coreCircle.setAttribute('cy', '0');
        coreCircle.setAttribute('r', r.toString());
        coreCircle.setAttribute('fill', colorConfig.fill);
        roseG.appendChild(coreCircle);

        const petal1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        petal1.setAttribute('d', `M ${-r/2} ${-r/4} Q 0 ${-r} ${r/2} ${-r/4}`);
        petal1.setAttribute('stroke', colorConfig.dark);
        petal1.setAttribute('stroke-width', '1.2');
        petal1.setAttribute('fill', 'none');
        roseG.appendChild(petal1);

        const petal2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        petal2.setAttribute('d', `M ${-r*0.6} ${r/5} Q 0 ${r*0.8} ${r*0.6} ${r/5}`);
        petal2.setAttribute('stroke', colorConfig.dark);
        petal2.setAttribute('stroke-width', '1.2');
        petal2.setAttribute('fill', 'none');
        roseG.appendChild(petal2);

        const centerCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        centerCircle.setAttribute('cx', '0');
        centerCircle.setAttribute('cy', '0');
        centerCircle.setAttribute('r', (r * 0.35).toString());
        centerCircle.setAttribute('fill', colorConfig.center);
        roseG.appendChild(centerCircle);

        rosesGroup.appendChild(roseG);
    });
}

// 8. Admin Panel System Logic
function enableAdminMode() {
    isAdmin = true;
    sessionStorage.setItem('alma_admin_active', 'true');
    document.body.classList.add('admin-mode-active');
    
    const dashboard = document.getElementById('admin-dashboard');
    if (dashboard) dashboard.style.display = 'block';
    
    // Fill Config panel inputs
    document.getElementById('settings-whatsapp').value = settings.whatsapp;
    document.getElementById('settings-email').value = settings.email;
    
    // Change lock gear icon to check-double or highlighted active mode
    const adminLoginBtn = document.getElementById('admin-login-btn');
    if (adminLoginBtn) {
        adminLoginBtn.title = "Cerrar Modo Admin";
        adminLoginBtn.querySelector('i').className = "fa-solid fa-unlock-keyhole";
    }

    renderCatalog('all');
}

function disableAdminMode() {
    isAdmin = false;
    sessionStorage.removeItem('alma_admin_active');
    document.body.classList.remove('admin-mode-active');
    
    const dashboard = document.getElementById('admin-dashboard');
    if (dashboard) dashboard.style.display = 'none';
    
    const adminLoginBtn = document.getElementById('admin-login-btn');
    if (adminLoginBtn) {
        adminLoginBtn.title = "Acceso Administrador";
        adminLoginBtn.querySelector('i').className = "fa-solid fa-user-gear";
    }

    resetAdminForm();
    renderCatalog('all');
}

// Save/Update product from Admin panel form
function saveProductFromAdmin() {
    const id = document.getElementById('admin-product-id').value;
    const title = document.getElementById('admin-title').value;
    const price = parseFloat(document.getElementById('admin-price').value);
    const category = document.getElementById('admin-category').value;
    const desc = document.getElementById('admin-desc').value;

    if (id) {
        // Mode: Edit
        const productIndex = products.findIndex(p => p.id === id);
        if (productIndex !== -1) {
            products[productIndex].name = title;
            products[productIndex].price = price;
            products[productIndex].category = category;
            products[productIndex].desc = desc;
            
            // Only update photo if a new one was uploaded
            if (uploadedPhotoBase64) {
                products[productIndex].image = uploadedPhotoBase64;
            }
            alert('¡El ramo ha sido actualizado con éxito!');
        }
    } else {
        // Mode: Create
        if (!uploadedPhotoBase64) {
            alert('Por favor, selecciona una foto para el nuevo ramo.');
            return;
        }

        const newProduct = {
            id: `ramo-${Date.now()}`,
            name: title,
            price: price,
            category: category,
            image: uploadedPhotoBase64,
            badge: 'Nuevo',
            rating: 5,
            desc: desc
        };

        products.push(newProduct);
        alert('¡El ramo ha sido agregado exitosamente!');
    }

    localStorage.setItem('alma_products', JSON.stringify(products));
    resetAdminForm();
    renderCatalog('all');
}

// Edit handler triggered from card buttons
window.editProduct = function(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    // Fill form fields
    document.getElementById('admin-product-id').value = product.id;
    document.getElementById('admin-title').value = product.name;
    document.getElementById('admin-price').value = product.price;
    document.getElementById('admin-category').value = product.category;
    document.getElementById('admin-desc').value = product.desc;

    // Set preview photo
    const preview = document.getElementById('admin-photo-preview');
    const placeholder = document.getElementById('admin-photo-placeholder');
    preview.src = product.image;
    preview.style.display = 'block';
    placeholder.style.display = 'none';

    // Show cancel button, change form title
    document.getElementById('admin-cancel-btn').style.display = 'inline-flex';
    document.getElementById('admin-form-title').textContent = 'Editar Ramo';

    // Reset uploaded temp variable
    uploadedPhotoBase64 = '';

    // Scroll to form smoothly
    document.getElementById('admin-dashboard').scrollIntoView({ behavior: 'smooth' });
};

// Delete handler triggered from card buttons
window.deleteProduct = function(productId) {
    if (confirm('¿Estás seguro de que deseas eliminar este ramo del catálogo?')) {
        products = products.filter(p => p.id !== productId);
        localStorage.setItem('alma_products', JSON.stringify(products));
        
        // Remove from cart too if it's there
        cart = cart.filter(item => item.id !== productId);
        localStorage.setItem('alma_floral_cart', JSON.stringify(cart));
        
        updateCartUI();
        renderCatalog('all');
        alert('Ramo eliminado correctamente.');
    }
};

function resetAdminForm() {
    document.getElementById('admin-product-form').reset();
    document.getElementById('admin-product-id').value = '';
    
    // Clear photo previews
    document.getElementById('admin-photo-preview').style.display = 'none';
    document.getElementById('admin-photo-preview').src = '';
    document.getElementById('admin-photo-placeholder').style.display = 'block';
    
    // Reset buttons/headers
    document.getElementById('admin-cancel-btn').style.display = 'none';
    document.getElementById('admin-form-title').textContent = 'Agregar Nuevo Ramo';
    
    uploadedPhotoBase64 = '';
}

// Business Configurations Settings form save
function saveSettingsFromAdmin() {
    const wa = document.getElementById('settings-whatsapp').value.replace(/\D/g, ''); // strip non-numeric
    const mail = document.getElementById('settings-email').value;

    settings.whatsapp = wa;
    settings.email = mail;

    localStorage.setItem('alma_settings', JSON.stringify(settings));
    applySettingsToUI();
    
    alert('Configuraciones guardadas. Se ha actualizado el WhatsApp de envíos y el Correo.');
}


// 9. Shopping Cart Management
function saveCartToStorage() {
    localStorage.setItem('alma_floral_cart', JSON.stringify(cart));
}

window.addStandardProductToCart = function(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId && !item.isCustom);
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            cartItemId: `standard-${Date.now()}`,
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            isCustom: false,
            quantity: 1
        });
    }

    saveCartToStorage();
    updateCartUI();
    animateCartBadge();
    showToast('Agregado al carrito', `${product.name} se agregó a tu pedido.`);
};

function addCustomBouquetToCart() {
    const customId = `custom-${Date.now()}`;
    const name = `Ramo Personalizado (${customBouquetState.qty} Rosas)`;
    const descText = `Rosas: ${customBouquetState.colorName} | Envoltura: ${customBouquetState.wrapName}${customBouquetState.cardText ? ` | Tarjeta: "${customBouquetState.cardText}"` : ''}`;
    
    let customImg = 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=200&q=80'; // default red
    if (customBouquetState.color === 'pink') {
        customImg = 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=200&q=80';
    } else if (customBouquetState.color === 'white') {
        customImg = 'https://images.unsplash.com/photo-1533616688419-b7a585564566?auto=format&fit=crop&w=200&q=80';
    } else if (customBouquetState.color === 'yellow') {
        customImg = 'https://images.unsplash.com/photo-1596436889106-be35e843f974?auto=format&fit=crop&w=200&q=80';
    }

    cart.push({
        cartItemId: customId,
        id: 'custom-bouquet',
        name: name,
        price: customBouquetState.currentPrice,
        image: customImg,
        isCustom: true,
        details: {
            color: customBouquetState.colorName,
            qty: customBouquetState.qty,
            wrap: customBouquetState.wrapName,
            cardText: customBouquetState.cardText
        },
        description: descText,
        quantity: 1
    });

    document.getElementById('custom-card-text').value = '';
    customBouquetState.cardText = '';

    saveCartToStorage();
    updateCartUI();
    animateCartBadge();
}

window.removeCartItem = function(cartItemId) {
    cart = cart.filter(item => item.cartItemId !== cartItemId);
    saveCartToStorage();
    updateCartUI();
};

window.changeCartItemQty = function(cartItemId, amount) {
    const item = cart.find(item => item.cartItemId === cartItemId);
    if (!item) return;

    item.quantity += amount;
    if (item.quantity <= 0) {
        removeCartItem(cartItemId);
    } else {
        saveCartToStorage();
        updateCartUI();
    }
};

function getCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = activeCoupon && COUPON_DISCOUNTS[activeCoupon]
        ? subtotal * COUPON_DISCOUNTS[activeCoupon]
        : 0;
    return { subtotal, discount, total: subtotal - discount };
}

function updateCartUI() {
    const badge = document.getElementById('cart-count-badge');
    const cartContainer = document.getElementById('cart-items-container');
    const totalAmount = document.getElementById('cart-total-amount');
    const subtotalAmount = document.getElementById('cart-subtotal-amount');
    const discountSummaryRow = document.getElementById('discount-summary-row');
    const discountAmount = document.getElementById('cart-discount-amount');
    const discountTag = document.getElementById('discount-tag');
    const checkoutBtn = document.getElementById('checkout-btn');

    let totalQty = 0;

    cart.forEach(item => {
        totalQty += item.quantity;
    });

    const summary = getCartSummary();

    badge.textContent = totalQty;
    subtotalAmount.textContent = `${summary.subtotal.toFixed(2)} Bs.`;
    totalAmount.textContent = `${summary.total.toFixed(2)} Bs.`;

    if (summary.discount > 0 && activeCoupon) {
        discountSummaryRow.style.display = 'flex';
        discountTag.textContent = `${activeCoupon} (${COUPON_DISCOUNTS[activeCoupon] * 100}%)`;
        discountAmount.textContent = `-${summary.discount.toFixed(2)} Bs.`;
    } else {
        discountSummaryRow.style.display = 'none';
        discountAmount.textContent = '-0.00 Bs.';
    }

    checkoutBtn.disabled = cart.length === 0;

    if (cart.length === 0) {
        activeCoupon = null;
        document.getElementById('coupon-code-input').value = '';
        document.getElementById('coupon-msg').textContent = '';
        document.getElementById('coupon-msg').className = 'coupon-msg';
        cartContainer.innerHTML = `
            <div class="empty-cart-message">
                <i class="fa-solid fa-shopping-basket"></i>
                <p>Tu carrito está vacío. ¡Diseña o elige un ramo!</p>
            </div>
        `;
    } else {
        cartContainer.innerHTML = '';
        cart.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item';
            
            const metaInfo = item.isCustom 
                ? `<div class="cart-item-meta">${item.description}</div>` 
                : `<div class="cart-item-meta">Arreglo de Colección</div>`;

            itemElement.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    ${metaInfo}
                    <div class="cart-item-price">${item.price.toFixed(2)} Bs.</div>
                </div>
                <div class="cart-item-actions">
                    <button class="cart-item-remove" onclick="removeCartItem('${item.cartItemId}')" aria-label="Eliminar item">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                    <div class="cart-qty-ctrl">
                        <button class="cart-qty-btn" onclick="changeCartItemQty('${item.cartItemId}', -1)">
                            <i class="fa-solid fa-minus"></i>
                        </button>
                        <span class="cart-qty-val">${item.quantity}</span>
                        <button class="cart-qty-btn" onclick="changeCartItemQty('${item.cartItemId}', 1)">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                </div>
            `;
            cartContainer.appendChild(itemElement);
        });
    }
}

function animateCartBadge() {
    const badge = document.getElementById('cart-count-badge');
    badge.style.transform = 'scale(1.4)';
    badge.style.transition = 'transform 0.15s ease-out';
    setTimeout(() => {
        badge.style.transform = 'scale(1)';
    }, 150);
}

// 10. Dual checkout notifier (WhatsApp message + mailto link setup)
function sendOrderDualNotifications() {
    if (!cart.length) {
        showToast('Carrito vacío', 'Agrega al menos un ramo antes de confirmar.');
        return;
    }

    const name = document.getElementById('checkout-name').value;
    const phone = document.getElementById('checkout-phone').value;
    const recipient = document.getElementById('checkout-recipient').value;
    const date = document.getElementById('checkout-date').value;
    const address = document.getElementById('checkout-address').value;
    const note = document.getElementById('checkout-note').value || 'Ninguna';
    const deliveryTime = document.getElementById('checkout-time').value;
    const summary = getCartSummary();

    // Format products text list
    let productsText = '';

    cart.forEach((item, index) => {
        const itemSubtotal = item.price * item.quantity;

        productsText += `${index + 1}. ${item.quantity}x ${item.name} - ${item.price.toFixed(2)} Bs. \n`;
        if (item.isCustom) {
            productsText += `   Colores: ${item.details.color}\n`;
            productsText += `   Envoltura: ${item.details.wrap}\n`;
            if (item.details.cardText) {
                productsText += `   Dedicatoria: "${item.details.cardText}"\n`;
            }
        }
        productsText += `   Subtotal: ${itemSubtotal.toFixed(2)} Bs.\n\n`;
    });

    const code = `#AF-${Math.floor(1000 + Math.random() * 9000)}`;
    const order = {
        code,
        customerName: name,
        recipientName: recipient,
        deliveryDate: date,
        deliveryTime,
        address,
        note,
        items: cart,
        subtotal: summary.subtotal,
        discountAmount: summary.discount,
        total: summary.total,
        discountCode: activeCoupon || null,
        status: 'preparing',
        createdAt: new Date().toLocaleString('es-BO')
    };

    orders.unshift(order);
    localStorage.setItem('alma_orders', JSON.stringify(orders));

    // 10a. WhatsApp message formatting (uses asterisks for bolding)
    const introMsg = '🌸 NUEVO PEDIDO - ALMA FLORAL 🌸\n\n';
    const clientDetails = `*Datos de Entrega:*\n` +
                          `- *Cliente:* ${name}\n` +
                          `- *Teléfono:* ${phone}\n` +
                          `- *Recibe:* ${recipient}\n` +
                          `- *Fecha de Entrega:* ${date}\n` +
                          `- *Horario:* ${deliveryTime}\n` +
                          `- *Dirección:* ${address}\n` +
                          `- *Indicaciones/Ref:* ${note}\n\n`;
    
    const itemsTitle = `*Detalle de la Compra:*\n${productsText.replace(/\*/g, '')}`; // strip plain formatting if any
    const totalMsg = `*TOTAL A PAGAR: ${summary.total.toFixed(2)} Bs.*\n\n` +
                     `¡Hola! Acabo de hacer este pedido en su página web y me gustaría coordinar el pago. 😊💐`;

    const fullMessage = introMsg + clientDetails + itemsTitle + totalMsg;
    const encodedMessage = encodeURIComponent(fullMessage);
    
    // 10b. Email mailto link formatting
    const emailSubject = `Nuevo Pedido Alma Floral - ${name}`;
    const emailBody = `Hola Admin,\n\nSe ha generado un nuevo pedido desde el sitio web:\n\n` + 
                      `DATOS DE ENTREGA:\n` +
                      `- Cliente: ${name}\n` +
                      `- Teléfono: ${phone}\n` +
                      `- Recibe: ${recipient}\n` +
                      `- Fecha de Entrega: ${date}\n` +
                      `- Horario: ${deliveryTime}\n` +
                      `- Dirección: ${address}\n` +
                      `- Referencia: ${note}\n\n` +
                      `PRODUCTOS:\n${productsText}` +
                      `TOTAL DEL PEDIDO: ${summary.total.toFixed(2)} Bs.\n\n` +
                      `Mensaje enviado al WhatsApp del cliente.`;
    const encodedEmailBody = encodeURIComponent(emailBody);

    // Open WhatsApp order
    window.open(`https://wa.me/${settings.whatsapp}?text=${encodedMessage}`, '_blank');

    // Delay slightly to allow the WhatsApp tab to initialize, then launch the local Mail Client
    setTimeout(() => {
        window.open(`mailto:${settings.email}?subject=${encodeURIComponent(emailSubject)}&body=${encodedEmailBody}`, '_self');
    }, 1500);

    // Clear cart after order is submitted
    cart = [];
    activeCoupon = null;
    saveCartToStorage();
    updateCartUI();
    document.getElementById('checkout-form').reset();
    showToast('Pedido confirmado', `Tu código es ${code}. Puedes rastrearlo anytime.`);
    document.getElementById('tracker-code-input').value = code;
    updateTrackerView(order);
    openTrackerModal();
}
