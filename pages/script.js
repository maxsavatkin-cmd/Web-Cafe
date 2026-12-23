// Загружаем корзину из памяти браузера
let cart = JSON.parse(localStorage.getItem('webcafe_cart')) || [];
// Способ получения: 'delivery' или 'pickup'
let deliveryMethod = localStorage.getItem('webcafe_delivery') || 'delivery';

// --- КОРЗИНА ---
function addToCart(id, name, price) {
    let existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ id: id, name: name, price: price, quantity: 1 });
    }
    localStorage.setItem('webcafe_cart', JSON.stringify(cart));
    updateCartCount();
    alert(`Блюдо "${name}" добавлено в корзину!`);
}

function updateCartCount() {
    let totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll('.cart-count').forEach(btn => {
        btn.innerText = `Корзина (${totalCount})`;
    });
}

function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('webcafe_cart', JSON.stringify(cart));
    renderCheckout();
    updateCartCount();
}

function clearCart() {
    localStorage.removeItem('webcafe_cart');
    cart = [];
    renderCheckout();
    updateCartCount();
}

// --- САМОВЫВОЗ И ДОСТАВКА ---
function selectDeliveryMethod(method, element) {
    deliveryMethod = method;
    localStorage.setItem('webcafe_delivery', method);

    // Подсветка активной кнопки
    document.querySelectorAll('.radio-btn').forEach(btn => btn.classList.remove('active'));
    if (element) {
        element.classList.add('active');
    } else {
        const target = document.querySelector(`.radio-btn[data-method="${method}"]`);
        if (target) target.classList.add('active');
    }

    const addressGroup = document.getElementById('address-group');
    const pickupInfo = document.getElementById('pickup-info');
    const addressInput = document.getElementById('address-input');

    if (method === 'pickup') {
        if (addressGroup) addressGroup.style.display = 'none';
        if (addressInput) addressInput.required = false;
        if (pickupInfo) pickupInfo.style.display = 'block';
    } else {
        if (addressGroup) addressGroup.style.display = 'block';
        if (addressInput) addressInput.required = true;
        if (pickupInfo) pickupInfo.style.display = 'none';
    }

    renderCheckout();
}

// --- ОТРИСОВКА КОРЗИНЫ НА CHECKOUT.HTML ---
function renderCheckout() {
    let cartContainer = document.getElementById('cart-items');
    let subtotalElement = document.getElementById('cart-subtotal');
    let deliveryRow = document.getElementById('delivery-cost-row');
    let deliveryCostEl = document.getElementById('delivery-cost');
    let totalElement = document.getElementById('cart-total');

    if (!cartContainer || !totalElement) return;

    cartContainer.innerHTML = '';
    let subtotal = 0;

    if (cart.length === 0) {
        cartContainer.innerHTML = '<p style="color:#777; text-align:center; padding: 20px 0;">Ваша корзина пуста</p>';
        if (subtotalElement) subtotalElement.innerText = '0 ₽';
        if (deliveryRow) deliveryRow.style.display = 'none';
        totalElement.innerText = '0 ₽';
        return;
    }

    cart.forEach((item, index) => {
        let itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        cartContainer.innerHTML += `
            <div class="order-item" style="align-items: center;">
                <div>
                    <span style="font-weight: bold;">${item.name}</span><br>
                    <span style="font-size: 13px; color: #777;">${item.quantity} шт. × ${item.price} ₽</span>
                </div>
                <div style="display: flex; align-items: center; gap: 15px;">
                    <span style="font-weight: bold;">${itemTotal} ₽</span>
                    <button onclick="removeFromCart(${index})" style="background:none; border:none; color:red; cursor:pointer; font-size:18px;">✕</button>
                </div>
            </div>
        `;
    });

    // Расчет доставки (по условиям на сайте: от 1000 ₽ бесплатно, иначе 200 ₽)
    let deliveryCost = 0;
    if (deliveryMethod === 'delivery') {
        deliveryCost = subtotal >= 1000 ? 0 : 200;
        if (deliveryRow) {
            deliveryRow.style.display = 'flex';
            deliveryCostEl.innerText = deliveryCost === 0 ? 'Бесплатно' : `${deliveryCost} ₽`;
        }
    } else {
        if (deliveryRow) deliveryRow.style.display = 'none';
    }

    if (subtotalElement) subtotalElement.innerText = subtotal + ' ₽';
    totalElement.innerText = (subtotal + deliveryCost) + ' ₽';
}

function confirmOrder() {
    if (cart.length === 0) {
        alert('Ваша корзина пуста! Добавьте блюда из меню.');
        return;
    }

    const name = document.getElementById('client-name')?.value.trim();
    const phone = document.getElementById('client-phone')?.value.trim();
    const address = document.getElementById('address-input')?.value.trim();

    if (!name || !phone) {
        alert('Пожалуйста, укажите ваше имя и номер телефона.');
        return;
    }

    if (deliveryMethod === 'delivery' && !address) {
        alert('Пожалуйста, укажите адрес доставки.');
        return;
    }

    if (deliveryMethod === 'pickup') {
        alert('Заказ успешно оформлен на САМОВЫВОЗ!\nЖдем вас по адресу: г. Петрозаводск, ул. Пушкина, д. 10.\nЗаказ будет готов через 20–30 минут.');
    } else {
        alert('Заказ успешно оформлен на ДОСТАВКУ! Курьер свяжется с вами в ближайшее время.');
    }

    clearCart();
    localStorage.removeItem('webcafe_delivery');
    window.location.href = 'index.html';
}

// --- ФИЛЬТРАЦИЯ И СОРТИРОВКА МЕНЮ ---
function filterMenu(category, element) {
    if (element) {
        document.querySelectorAll('.category-list li').forEach(li => li.classList.remove('active'));
        element.classList.add('active');
    }

    document.querySelectorAll('.menu-card').forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });

    const title = document.getElementById('catalog-title');
    if (title) {
        const names = {
            all: 'Все блюда',
            pizza: 'Пицца',
            burger: 'Бургеры',
            salad: 'Салаты',
            hot: 'Горячее',
            drink: 'Напитки',
            dessert: 'Десерты'
        };
        title.innerText = names[category] || 'Меню';
    }
}

function sortMenu() {
    const select = document.getElementById('sort-select');
    const grid = document.getElementById('menu-grid');
    if (!select || !grid) return;

    const cards = Array.from(grid.querySelectorAll('.menu-card'));
    const value = select.value;

    cards.sort((a, b) => {
        const priceA = parseFloat(a.dataset.price);
        const priceB = parseFloat(b.dataset.price);
        const popA = parseInt(a.dataset.popularity);
        const popB = parseInt(b.dataset.popularity);

        if (value === 'price-asc') return priceA - priceB;
        if (value === 'price-desc') return priceB - priceA;
        return popB - popA;
    });

    cards.forEach(card => grid.appendChild(card));
}

// Инициализация
document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    selectDeliveryMethod(deliveryMethod);
    renderCheckout();
    sortMenu();
});