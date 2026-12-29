// LocalStorage Hafızasından Verileri Çekme
let customers = JSON.parse(localStorage.getItem('customers')) || [];
let sales = JSON.parse(localStorage.getItem('sales')) || [];

// Element Seçimleri
const customerForm = document.getElementById('customer-form');
const customerList = document.getElementById('customer-list');
const saleCustomerSelect = document.getElementById('sale-customer');
const saleCategorySelect = document.getElementById('sale-category');
const saleForm = document.getElementById('sale-form');
const saleList = document.getElementById('sale-list');
const salePriceInput = document.getElementById('sale-price');
const productOnlyFields = document.querySelectorAll('.product-only-field');

const deleteModal = document.getElementById('delete-modal');
const modalText = document.getElementById('modal-text');
const modalConfirmBtn = document.getElementById('modal-confirm-btn');
const modalCancelBtn = document.getElementById('modal-cancel-btn');

let targetDeleteIndex = null;
let targetDeleteType = null;
let profitChart = null; // Chart.js nesnesi

// KATEGORİYE GÖRE FORM ALANLARINI GÜNCELLE (TAMİRAT KONTROLÜ)
function updateSaleFormFields() {
    const isRepair = saleCategorySelect.value === 'Tamirat';

    productOnlyFields.forEach(field => {
        if (isRepair) {
            field.classList.add('hidden');
            field.required = false;
            field.value = '';
        } else {
            field.classList.remove('hidden');
            // Müşteri seçimi normal satışta da opsiyonel kalmalı
            field.required = field.id !== 'sale-customer';
        }
    });

    salePriceInput.placeholder = isRepair ? 'Tamirat Ücreti (TL)' : 'Satış Fiyatı (TL)';
}

saleCategorySelect.addEventListener('change', updateSaleFormFields);

// 1. OTOMATİK ID OLUŞTURUCU
function generateCustomerID() {
    return 'MUST-' + Math.floor(1000 + Math.random() * 9000);
}

// 2. MÜŞTERİ EKLEME
customerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const newCustomer = {
        id: generateCustomerID(),
        name: document.getElementById('cust-name').value,
        phone: document.getElementById('cust-phone').value,
        email: document.getElementById('cust-email').value || 'Belirtilmedi'
    };

    customers.push(newCustomer);
    localStorage.setItem('customers', JSON.stringify(customers));
    
    customerForm.reset();
    renderCustomers();
});

// 3. SATIŞ EKLEME (Müşteri ID Opsiyonel + Tamirat Desteği)
saleForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const category = saleCategorySelect.value;
    const isRepair = category === 'Tamirat';

    const price = parseFloat(salePriceInput.value);
    const cost = isRepair ? 0 : parseFloat(document.getElementById('sale-cost').value);
    const profit = price - cost;

    const newSale = {
        id: 'SATIS-' + Date.now(),
        customerID: isRepair ? null : (saleCustomerSelect.value || null),
        category: category,
        motif: isRepair ? '-' : document.getElementById('sale-motif').value,
        gram: isRepair ? 0 : document.getElementById('sale-gram').value,
        cost: cost,
        price: price,
        profit: profit,
        date: new Date().toLocaleDateString('tr-TR')
    };

    sales.push(newSale);
    localStorage.setItem('sales', JSON.stringify(sales));

    saleForm.reset();
    updateSaleFormFields();
    renderSales();
    updateAnalytics();
});

// 4. MÜŞTERİLERİ EKRANA YAZDIRMA
function renderCustomers() {
    customerList.innerHTML = '';
    saleCustomerSelect.innerHTML = '<option value="">-- Müşteri Seçin (Opsiyonel / Perakende) --</option>';

    customers.forEach((c, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div>
                <strong>[${c.id}]</strong> ${c.name} - 📞 ${c.phone} | ✉️ ${c.email}
            </div>
            <button class="delete-cust-btn" onclick="window.deleteCustomer(${index})">🗑️ Sil</button>
        `;
        customerList.appendChild(li);

        const option = document.createElement('option');
        option.value = c.id;
        option.textContent = `${c.name} (${c.id})`;
        saleCustomerSelect.appendChild(option);
    });
}

// 5. SATIŞLARI EKRANA YAZDIRMA
function renderSales() {
    saleList.innerHTML = '';

    sales.forEach((s, index) => {
        let customerName = 'Perakende / Kayıtsız Müşteri';
        if (s.customerID) {
            const customer = customers.find(c => c.id === s.customerID);
            customerName = customer ? customer.name : 'Silinmiş Müşteri';
        }

        const li = document.createElement('li');
        if (s.category === 'Tamirat') {
            li.innerHTML = `
                <div class="sale-info">
                    <strong>${s.date}</strong><br>
                    🔧 <strong>Tamirat</strong><br>
                    💰 Ücret: <span class="profit">${s.price} TL</span>
                </div>
                <button class="delete-sale-btn" onclick="window.deleteSale(${index})">🗑️ Sil</button>
            `;
        } else {
            li.innerHTML = `
                <div class="sale-info">
                    <strong>${s.date}</strong> - 👤 ${customerName}<br>
                    📦 <strong>${s.category}</strong> (${s.motif}) - ${s.gram} gr<br>
                    💰 Maliyet: ${s.cost} TL | Satış: ${s.price} TL | <span class="profit">Kâr: ${s.profit} TL</span>
                </div>
                <button class="delete-sale-btn" onclick="window.deleteSale(${index})">🗑️ Sil</button>
            `;
        }
        saleList.appendChild(li);
    });
}

// 6. KÂR ANALİZİ VE GRAFİK GÜNCELLEME
function updateAnalytics() {
    let totalRevenue = 0;
    let totalCost = 0;
    let totalProfit = 0;

    const categoryProfits = {
        'Kolye': 0,
        'Bileklik': 0,
        'Küpe': 0,
        'Yüzük': 0,
        'Zincir Erkek': 0,
        'Bileklik Erkek': 0,
        'Tamirat': 0
    };

    sales.forEach(s => {
        totalRevenue += s.price;
        totalCost += s.cost;
        totalProfit += s.profit;

        if (categoryProfits.hasOwnProperty(s.category)) {
            categoryProfits[s.category] += s.profit;
        }
    });

    document.getElementById('total-revenue').textContent = totalRevenue.toLocaleString('tr-TR') + ' TL';
    document.getElementById('total-cost').textContent = totalCost.toLocaleString('tr-TR') + ' TL';
    document.getElementById('total-profit').textContent = totalProfit.toLocaleString('tr-TR') + ' TL';

    renderChart(categoryProfits);
}

// GRAFİK ÇİZME FONKSİYONU
function renderChart(categoryData) {
    const ctx = document.getElementById('profitChart').getContext('2d');
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#e0e0e0' : '#333333';
    const gridColor = isDark ? '#333333' : '#e5e5e5';

    if (profitChart) {
        profitChart.destroy();
    }

    profitChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(categoryData),
            datasets: [{
                label: 'Kategori Bazlı Kâr (TL)',
                data: Object.values(categoryData),
                backgroundColor: [
                    '#3498db', '#e67e22', '#9b59b6', 
                    '#2ecc71', '#f1c40f', '#e74c3c', '#1abc9c'
                ],
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    ticks: { color: textColor },
                    grid: { color: gridColor }
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: textColor },
                    grid: { color: gridColor }
                }
            }
        }
    });
}

// 7. MÜŞTERİ SİLME SORGUSU
window.deleteCustomer = function(index) {
    targetDeleteIndex = index;
    targetDeleteType = 'customer';
    const customer = customers[index];
    const customerSales = sales.filter(s => s.customerID === customer.id);

    let msg = `<strong>${customer.name}</strong> [${customer.id}] isimli müşteri silinecek.`;
    if (customerSales.length > 0) {
        msg += `<br><br>⚠️ Bu müşteriye ait <strong>${customerSales.length} adet satış kaydı</strong> da silinecektir!`;
    }

    modalText.innerHTML = msg;
    deleteModal.style.display = 'flex';
};

// 8. SATIŞ SİLME SORGUSU
window.deleteSale = function(index) {
    targetDeleteIndex = index;
    targetDeleteType = 'sale';
    const sale = sales[index];

    if (sale.category === 'Tamirat') {
        modalText.innerHTML = `<strong>Tamirat</strong> işlemine ait ${sale.price} TL tutarındaki kayıt silinecektir.`;
    } else {
        modalText.innerHTML = `<strong>${sale.category} (${sale.motif})</strong> ürününe ait ${sale.price} TL tutarındaki satış kaydı silinecektir.`;
    }
    deleteModal.style.display = 'flex';
};

// 9. ONAY KUTUSU BUTONLARI
modalCancelBtn.addEventListener('click', () => {
    deleteModal.style.display = 'none';
});

modalConfirmBtn.addEventListener('click', () => {
    if (targetDeleteType === 'customer') {
        const customer = customers[targetDeleteIndex];
        sales = sales.filter(s => s.customerID !== customer.id);
        customers.splice(targetDeleteIndex, 1);
    } else if (targetDeleteType === 'sale') {
        sales.splice(targetDeleteIndex, 1);
    }

    localStorage.setItem('customers', JSON.stringify(customers));
    localStorage.setItem('sales', JSON.stringify(sales));
    
    renderCustomers();
    renderSales();
    updateAnalytics();
    deleteModal.style.display = 'none';
});

// 10. KARANLIK MOD YÖNETİMİ
const themeToggleBtn = document.getElementById('theme-toggle');
let currentTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', currentTheme);

function updateThemeButtonText() {
    if (!themeToggleBtn) return;
    if (currentTheme === 'dark') {
        themeToggleBtn.textContent = '☀️ Aydınlık Mod';
        themeToggleBtn.style.backgroundColor = '#f39c12';
    } else {
        themeToggleBtn.textContent = '🌙 Karanlık Mod';
        themeToggleBtn.style.backgroundColor = '#2c3e50';
    }
}

if (themeToggleBtn) {
    updateThemeButtonText();
    themeToggleBtn.addEventListener('click', () => {
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        localStorage.setItem('theme', currentTheme);
        updateThemeButtonText();
        updateAnalytics(); // Grafik renklerini yeni temaya adapte et
    });
}

// 11. MÜŞTERİ KAYDI AÇ / KAPAT (ACCORDION)
const customerToggle = document.getElementById('customer-toggle');
const customerContent = document.getElementById('customer-content');

if (customerToggle && customerContent) {
    customerToggle.addEventListener('click', () => {
        customerToggle.classList.toggle('collapsed');
        customerContent.classList.toggle('collapsed');
    });
}

// SAYFA İLK AÇILDIĞINDA ÇALIŞTIR
updateSaleFormFields();
renderCustomers();
renderSales();
updateAnalytics();