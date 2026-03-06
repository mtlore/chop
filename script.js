// ========================================
// MARKETPLACE PAGE FUNCTIONS
// ========================================

// Load and display accounts in marketplace with real-time updates
function loadMarketplaceRealtimeMarketplace() {
    const grid = document.getElementById('accountsGrid');
    if (!grid) return;

    console.log('Firebase status:', getFirebaseStatus());

    if (!isFirebaseInitialized()) {
        // Fallback to localStorage if Firebase is not configured
        console.warn('Using localStorage fallback');
        loadMarketplaceLocalStorage();
        return;
    }

    // Setup real-time listener for accounts
    setupRealtimeApprovedAccounts((accounts) => {
        displayMarketplaceAccounts(accounts, grid);
    });
}

function loadMarketplaceLocalStorage() {
    const grid = document.getElementById('accountsGrid');
    const accounts = getAllAccountsLocal().filter(acc => acc.status === 'approved');
    displayMarketplaceAccounts(accounts, grid);
}

function displayMarketplaceAccounts(accounts, grid) {
    if (accounts.length === 0) {
        grid.innerHTML = `
            <div class="no-accounts" style="grid-column: 1/-1;">
                <i class="fas fa-search"></i>
                <p>لا توجد حسابات متاحة حالياً</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = accounts.map(account => `
        <div class="account-card" data-game="${account.gameName}" data-id="${account.id}">
            <div class="account-image">
                ${account.image ? `<img src="${account.image}" alt="${account.gameName}">` : getGameIcon(account.gameName)}
            </div>
            <div class="account-content">
                <div class="account-title">
                    <h3>${account.gameName}</h3>
                    <span class="account-level">${account.accountLevel}</span>
                </div>
                <p class="account-description">${account.description}</p>
                <div class="account-footer">
                    <div class="account-price">$${account.price.toFixed(2)}</div>
                    <button class="btn btn-primary btn-small" onclick="buyAccount('${account.id}', '${account.gameName}', ${account.price})">شراء</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Get icon for games
function getGameIcon(gameName) {
    const icons = {
        'Roblox': '<i class="fab fa-rocketchat"></i>',
        'PUBG': '<i class="fas fa-bomb"></i>',
        'Fortnite': '<i class="fas fa-fire"></i>',
        'Clash of Clans': '<i class="fas fa-crown"></i>',
        'Call of Duty': '<i class="fas fa-star"></i>',
        'Minecraft': '<i class="fas fa-cube"></i>'
    };
    return icons[gameName] || '<i class="fas fa-gamepad"></i>';
}

// Search accounts
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.account-card');
        
        cards.forEach(card => {
            const gameName = card.getAttribute('data-game').toLowerCase();
            const description = card.querySelector('.account-description').textContent.toLowerCase();
            
            if (gameName.includes(searchTerm) || description.includes(searchTerm)) {
                card.style.display = '';
            } else {
                card.style.display = 'none';
            }
        });
    });
}

// Buy account (show payment modal)
function buyAccount(id, gameName, price) {
    // Store account details for potential use
    window.selectedAccount = { id, gameName, price };
    
    // Reset modal to first step
    showBuyerInfoStep();
    
    // Show the payment modal
    const modal = document.getElementById('paymentModal');
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }
}

// Close payment modal
function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto'; // Restore scrolling
        // Reset form
        document.getElementById('buyerInfoForm').reset();
        showBuyerInfoStep();
    }
}

// Modal step management
function showBuyerInfoStep() {
    document.getElementById('buyerInfoStep').classList.remove('hidden');
    document.getElementById('paymentOptionsStep').classList.add('hidden');
    document.getElementById('paymentConfirmationStep').classList.add('hidden');
    document.getElementById('notificationLoading').classList.add('hidden');
    document.getElementById('notificationSuccess').classList.add('hidden');
}

function showPaymentOptionsStep() {
    document.getElementById('buyerInfoStep').classList.add('hidden');
    document.getElementById('paymentOptionsStep').classList.remove('hidden');
    document.getElementById('paymentConfirmationStep').classList.add('hidden');
    document.getElementById('notificationLoading').classList.add('hidden');
    document.getElementById('notificationSuccess').classList.add('hidden');
    
    // Update account summary
    const account = window.selectedAccount;
    document.getElementById('selectedAccountInfo').textContent = 
        `${account.gameName} - $${account.price.toFixed(2)}`;
}

function showPaymentConfirmationStep() {
    document.getElementById('buyerInfoStep').classList.add('hidden');
    document.getElementById('paymentOptionsStep').classList.add('hidden');
    document.getElementById('paymentConfirmationStep').classList.remove('hidden');
    document.getElementById('notificationLoading').classList.add('hidden');
    document.getElementById('notificationSuccess').classList.add('hidden');
}

function showLoadingState() {
    document.getElementById('buyerInfoStep').classList.add('hidden');
    document.getElementById('paymentOptionsStep').classList.add('hidden');
    document.getElementById('paymentConfirmationStep').classList.add('hidden');
    document.getElementById('notificationLoading').classList.remove('hidden');
    document.getElementById('notificationSuccess').classList.add('hidden');
}

function showSuccessState() {
    document.getElementById('buyerInfoStep').classList.add('hidden');
    document.getElementById('paymentOptionsStep').classList.add('hidden');
    document.getElementById('paymentConfirmationStep').classList.add('hidden');
    document.getElementById('notificationLoading').classList.add('hidden');
    document.getElementById('notificationSuccess').classList.remove('hidden');
}

// Navigation functions
function goBackToBuyerInfo() {
    showBuyerInfoStep();
}

function goBackToPaymentOptions() {
    showPaymentOptionsStep();
}

// Handle PayPal button click
function handlePayPalPayment() {
    // Open PayPal in new tab
    window.open('https://paypal.me/mohammedamine95', '_blank');
    // Show confirmation step
    showPaymentConfirmationStep();
}

// Send notification email
async function sendNotificationEmail(buyerInfo, accountInfo) {
    // Initialize EmailJS (you'll need to set up your service)
    // For now, this is a placeholder - you'll need to configure EmailJS
    
    const templateParams = {
        to_email: 'nigchtfalt@gmail.com', // Website owner's email
        buyer_name: buyerInfo.name,
        buyer_email: buyerInfo.email,
        buyer_phone: buyerInfo.phone || 'غير محدد',
        account_game: accountInfo.gameName,
        account_price: accountInfo.price,
        purchase_date: new Date().toLocaleString('ar-SA'),
        subject: `شراء حساب جديد: ${accountInfo.gameName}`
    };

    try {
        // This would work if EmailJS is configured
        // await emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', templateParams);
        
        // For now, simulate success
        console.log('Notification email would be sent with:', templateParams);
        return true;
    } catch (error) {
        console.error('Failed to send notification:', error);
        throw error;
    }
}

// Confirm payment and send notification
async function confirmPayment() {
    const buyerInfo = {
        name: document.getElementById('buyerName').value,
        email: document.getElementById('buyerEmail').value,
        phone: document.getElementById('buyerPhone').value
    };
    
    const accountInfo = window.selectedAccount;
    
    showLoadingState();
    
    try {
        await sendNotificationEmail(buyerInfo, accountInfo);
        showSuccessState();
    } catch (error) {
        alert('حدث خطأ في إرسال الإشعار. يرجى المحاولة مرة أخرى أو التواصل مباشرة.');
        showPaymentConfirmationStep();
    }
}

// ========================================
// SELL ACCOUNT PAGE FUNCTIONS
// ========================================

// Global variable to store form data temporarily
let pendingAccountData = null;

// Setup sell form
function setupSellForm() {
    const form = document.getElementById('sellAccountForm');
    if (!form) return;

    // Handle image upload and preview
    const imageInput = document.getElementById('accountImage');
    if (imageInput) {
        imageInput.addEventListener('change', (e) => {
            handleImageUpload(e);
        });

        // Drag and drop
        const fileLabel = document.querySelector('.file-label');
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            fileLabel.addEventListener(eventName, preventDefaults, false);
        });

        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }

        ['dragenter', 'dragover'].forEach(eventName => {
            fileLabel.addEventListener(eventName, () => {
                fileLabel.style.backgroundColor = 'rgba(0, 102, 255, 0.2)';
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            fileLabel.addEventListener(eventName, () => {
                fileLabel.style.backgroundColor = 'rgba(0, 102, 255, 0.05)';
            }, false);
        });

        fileLabel.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            imageInput.files = files;
            imageInput.dispatchEvent(new Event('change'));
        }, false);
    }

    // Handle form submission - Show listing fee modal instead of direct submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validate form
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        try {
            let imageUrl = null;

            // Upload image if selected
            const imageFile = imageInput?.files[0];
            if (imageFile) {
                console.log('Uploading image...');
                imageUrl = await uploadImage(imageFile);
                if (!imageUrl) {
                    throw new Error('فشل تحميل الصورة');
                }
            }

            // Store account data temporarily
            pendingAccountData = {
                gameName: document.getElementById('gameName').value,
                accountLevel: document.getElementById('accountLevel').value,
                description: document.getElementById('description').value,
                price: parseFloat(document.getElementById('price').value),
                image: imageUrl,
                status: 'pending',
                seller: document.getElementById('sellerName').value,
                email: document.getElementById('sellerEmail').value
            };

            // Show listing fee modal
            showListingFeeModal();

        } catch (error) {
            console.error('Error preparing account data:', error);
            alert('حدث خطأ: ' + error.message);
        }
    });

    // Setup listing fee modal events
    setupListingFeeModal();
}

// Setup listing fee modal functionality
function setupListingFeeModal() {
    const payListingFeeBtn = document.getElementById('payListingFeeBtn');
    if (payListingFeeBtn) {
        payListingFeeBtn.addEventListener('click', handleListingFeePayment);
    }
}

// Show listing fee modal
function showListingFeeModal() {
    // Update account summary in modal
    const summaryElement = document.getElementById('listingAccountSummary');
    if (summaryElement && pendingAccountData) {
        summaryElement.innerHTML = `
            <p><strong>اللعبة:</strong> ${pendingAccountData.gameName}</p>
            <p><strong>المستوى:</strong> ${pendingAccountData.accountLevel}</p>
            <p><strong>السعر:</strong> $${pendingAccountData.price.toFixed(2)}</p>
            <p><strong>البائع:</strong> ${pendingAccountData.seller}</p>
        `;
    }

    const modal = document.getElementById('listingFeeModal');
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

// Close listing fee modal
function closeListingFeeModal() {
    const modal = document.getElementById('listingFeeModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Handle listing fee payment
function handleListingFeePayment() {
    // Close listing fee modal
    closeListingFeeModal();
    
    // Open PayPal for listing fee payment
    // Note: You might want to create a separate PayPal.me link for listing fees
    // For now, using the same link
    window.open('https://paypal.me/mohammedamine95', '_blank');
    
    // Show confirmation modal
    showListingFeeConfirmationModal();
}

// Show listing fee confirmation modal
function showListingFeeConfirmationModal() {
    const modal = document.getElementById('listingFeeConfirmationModal');
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

// Close listing fee confirmation modal
function closeListingFeeConfirmationModal() {
    const modal = document.getElementById('listingFeeConfirmationModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Confirm listing fee payment and publish account
async function confirmListingFeePayment() {
    if (!pendingAccountData) {
        alert('لا توجد بيانات حساب للنشر');
        return;
    }

    try {
        // Close confirmation modal
        closeListingFeeConfirmationModal();
        
        // Show loading state (reuse existing loading function)
        showListingLoadingState();
        
        // Submit the account to database
        if (isFirebaseInitialized()) {
            await addAccountToDatabase(pendingAccountData);
        } else {
            addAccountLocal(pendingAccountData);
        }

        // Send notification to admin about new listing
        await sendListingNotificationEmail(pendingAccountData);
        
        // Show success modal
        showListingSuccessModal();
        
        // Reset form and clear pending data
        const form = document.getElementById('sellAccountForm');
        if (form) {
            form.reset();
            document.getElementById('imagePreview').innerHTML = '';
        }
        pendingAccountData = null;
        
    } catch (error) {
        console.error('Error publishing account:', error);
        alert('حدث خطأ في نشر الحساب: ' + error.message);
        closeListingFeeConfirmationModal();
    }
}

// Show listing loading state
function showListingLoadingState() {
    // You can add a loading modal or use existing loading state
    // For now, just show an alert or create a simple loading indicator
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'listingLoadingOverlay';
    loadingDiv.innerHTML = `
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                    background: rgba(0,0,0,0.5); z-index: 9999; display: flex; 
                    align-items: center; justify-content: center;">
            <div style="background: white; padding: 30px; border-radius: 10px; text-align: center;">
                <i class="fas fa-spinner fa-spin" style="font-size: 2rem; color: #0066ff; margin-bottom: 15px;"></i>
                <p>جاري نشر حسابك...</p>
            </div>
        </div>
    `;
    document.body.appendChild(loadingDiv);
}

// Show listing success modal
function showListingSuccessModal() {
    // Remove loading overlay if exists
    const loadingOverlay = document.getElementById('listingLoadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.remove();
    }
    
    const modal = document.getElementById('listingSuccessModal');
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

// Close listing success modal
function closeListingSuccessModal() {
    const modal = document.getElementById('listingSuccessModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Send notification email for new listing
async function sendListingNotificationEmail(accountData) {
    const templateParams = {
        to_email: 'nigchtfalt@gmail.com', // Website owner's email
        listing_type: 'حساب للبيع',
        account_game: accountData.gameName,
        account_level: accountData.accountLevel,
        account_price: accountData.price,
        seller_name: accountData.seller,
        seller_email: accountData.email,
        listing_date: new Date().toLocaleString('ar-SA'),
        subject: `قائمة جديدة: ${accountData.gameName} - ${accountData.seller}`
    };

    try {
        // This would work if EmailJS is configured
        // await emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', templateParams);
        
        // For now, simulate success
        console.log('Listing notification email would be sent with:', templateParams);
        return true;
    } catch (error) {
        console.error('Failed to send listing notification:', error);
        throw error;
    }
}

function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const preview = document.getElementById('imagePreview');
            preview.innerHTML = `<img src="${event.target.result}" alt="صورة الحساب">`;
        };
        reader.readAsDataURL(file);
    }
}

// ========================================
// ADMIN PANEL FUNCTIONS
// ========================================

let currentFilter = 'all';

// Load marketplace in admin
function loadAdminMarketplace() {
    const tableBody = document.getElementById('accountsTableBody');
    if (!tableBody) return;

    console.log('Firebase status:', getFirebaseStatus());

    if (!isFirebaseInitialized()) {
        console.warn('Using localStorage fallback');
        loadAdminMarketplaceLocalStorage();
        return;
    }

    // Setup real-time listener for all accounts
    getAllAccounts((accounts) => {
        updateAdminStatsCards(accounts);
        displayAdminAccounts(accounts);
    });
}

function loadAdminMarketplaceLocalStorage() {
    const accounts = getAllAccountsLocal();
    updateAdminStatsCardsLocal(accounts);
    displayAdminAccounts(accounts);
}

function displayAdminAccounts(accounts) {
    const tableBody = document.getElementById('accountsTableBody');
    let filteredAccounts = accounts;

    if (currentFilter === 'pending') {
        filteredAccounts = accounts.filter(acc => acc.status === 'pending');
    } else if (currentFilter === 'approved') {
        filteredAccounts = accounts.filter(acc => acc.status === 'approved');
    }

    if (filteredAccounts.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 30px;">لا توجد حسابات</td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = filteredAccounts.map(account => `
        <tr>
            <td>${account.gameName}</td>
            <td>${account.accountLevel}</td>
            <td>$${account.price.toFixed(2)}</td>
            <td>
                <span class="status-badge status-${account.status}">
                    ${account.status === 'pending' ? 'قيد المراجعة' : 'معتمد'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    ${account.status === 'pending' ? `
                        <button class="btn btn-success btn-small" onclick="approveAccount('${account.id}')">
                            <i class="fas fa-check"></i> موافقة
                        </button>
                    ` : ''}
                    <button class="btn btn-danger btn-small" onclick="deleteAccountAdmin('${account.id}')">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function filterAccounts(filter) {
    currentFilter = filter;

    // Update button styles
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    if (isFirebaseInitialized()) {
        getAllAccounts((accounts) => {
            displayAdminAccounts(accounts);
        });
    } else {
        displayAdminAccounts(getAllAccountsLocal());
    }
}

async function approveAccount(id) {
    try {
        if (isFirebaseInitialized()) {
            await updateAccountStatus(id, 'approved');
        } else {
            updateAccountStatusLocal(id, 'approved');
        }
        alert('تم معاملة الحساب');
    } catch (error) {
        console.error('Error approving account:', error);
        alert('حدث خطأ: ' + error.message);
    }
}

async function deleteAccountAdmin(id) {
    if (confirm('هل أنت متأكد من حذف هذا الحساب؟')) {
        try {
            if (isFirebaseInitialized()) {
                await deleteAccountFromDatabase(id);
            } else {
                deleteAccountLocal(id);
            }
        } catch (error) {
            console.error('Error deleting account:', error);
            alert('حدث خطأ: ' + error.message);
        }
    }
}

function updateAdminStatsCards(accounts) {
    const pending = accounts.filter(acc => acc.status === 'pending').length;
    const approved = accounts.filter(acc => acc.status === 'approved').length;

    const totalElement = document.getElementById('totalAccounts');
    const pendingElement = document.getElementById('pendingAccounts');
    const approvedElement = document.getElementById('approvedAccounts');

    if (totalElement) totalElement.textContent = accounts.length;
    if (pendingElement) pendingElement.textContent = pending;
    if (approvedElement) approvedElement.textContent = approved;
}

function updateAdminStatsCardsLocal(accounts) {
    updateAdminStatsCards(accounts);
}

// Setup admin add account form
function setupAdminForm() {
    const form = document.getElementById('adminAddAccountForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitButton = form.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.disabled = true;
        submitButton.textContent = 'جاري الإضافة...';

        try {
            const newAccount = {
                gameName: document.getElementById('adminGameName').value,
                accountLevel: document.getElementById('adminAccountLevel').value,
                description: document.getElementById('adminDescription').value,
                price: parseFloat(document.getElementById('adminPrice').value),
                image: null,
                status: document.getElementById('adminStatus').value,
                seller: 'Admin',
                email: 'admin@gaming-store.com'
            };

            if (isFirebaseInitialized()) {
                await addAccountToDatabase(newAccount);
            } else {
                addAccountLocal(newAccount);
            }

            form.reset();
            alert('تم إضافة الحساب بنجاح!');
        } catch (error) {
            console.error('Error adding account:', error);
            alert('حدث خطأ: ' + error.message);
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = originalText;
        }
    });
}

// ========================================
// LOCAL STORAGE FALLBACK FUNCTIONS
// ========================================

function initializeDataLocal() {
    if (!localStorage.getItem('gameAccounts')) {
        const defaultAccounts = [
            {
                id: '1',
                gameName: 'Roblox',
                accountLevel: 'المستوى 45',
                description: 'حساب عالي المستوى مع تجميع نقاط وملابس نادرة',
                price: 150,
                image: null,
                status: 'approved',
                seller: 'محمد',
                createdAt: Date.now()
            },
            {
                id: '2',
                gameName: 'PUBG',
                accountLevel: 'المستوى 55',
                description: 'حساب لاعب متقدم مع معدات نادرة وتمويلات عديدة',
                price: 200,
                image: null,
                status: 'approved',
                seller: 'أحمد',
                createdAt: Date.now()
            },
            {
                id: '3',
                gameName: 'Fortnite',
                accountLevel: 'المستوى 100',
                description: 'حساب مع ملابس حصرية وسلاح ذهبي',
                price: 250,
                image: null,
                status: 'approved',
                seller: 'علي',
                createdAt: Date.now()
            }
        ];
        localStorage.setItem('gameAccounts', JSON.stringify(defaultAccounts));
    }
    if (!localStorage.getItem('nextAccountId')) {
        localStorage.setItem('nextAccountId', '4');
    }
}

function getAllAccountsLocal() {
    return JSON.parse(localStorage.getItem('gameAccounts')) || [];
}

function addAccountLocal(account) {
    const accounts = getAllAccountsLocal();
    const newId = localStorage.getItem('nextAccountId') || '1';
    account.id = newId;
    account.createdAt = Date.now();
    accounts.push(account);
    localStorage.setItem('gameAccounts', JSON.stringify(accounts));
    localStorage.setItem('nextAccountId', (parseInt(newId) + 1).toString());
}

function deleteAccountLocal(id) {
    let accounts = getAllAccountsLocal();
    accounts = accounts.filter(acc => acc.id !== id);
    localStorage.setItem('gameAccounts', JSON.stringify(accounts));
}

function updateAccountStatusLocal(id, status) {
    let accounts = getAllAccountsLocal();
    const account = accounts.find(acc => acc.id === id);
    if (account) {
        account.status = status;
        localStorage.setItem('gameAccounts', JSON.stringify(accounts));
    }
}

// ========================================
// SMOOTH NAVIGATION
// ========================================

function setupNavigation() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    document.querySelectorAll('.nav-links a').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize local storage fallback
    initializeDataLocal();

    // Setup navigation
    setupNavigation();

    // Setup based on page
    if (document.getElementById('accountsGrid')) {
        loadMarketplaceRealtimeMarketplace();
        setupSearch();
    }

    if (document.getElementById('sellAccountForm')) {
        setupSellForm();
    }

    if (document.getElementById('accountsTableBody')) {
        loadAdminMarketplace();
        setupAdminForm();
    }

    // Show Firebase status in console
    setTimeout(() => {
        const status = getFirebaseStatus();
        console.log(status.message);
    }, 1000);

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const element = document.querySelector(href);
                if (element) {
                    element.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Modal event listeners
    const paymentModal = document.getElementById('paymentModal');
    if (paymentModal) {
        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === paymentModal) {
                closePaymentModal();
            }
        });
        
        // Buyer info form submission
        const buyerForm = document.getElementById('buyerInfoForm');
        if (buyerForm) {
            buyerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                showPaymentOptionsStep();
            });
        }
        
        // PayPal button click
        const paypalButton = document.getElementById('paypalButton');
        if (paypalButton) {
            paypalButton.addEventListener('click', handlePayPalPayment);
        }
    }
});

// Reload admin content when returning to admin page
window.addEventListener('pageshow', () => {
    if (window.location.pathname.includes('admin.html')) {
        loadAdminMarketplace();
    }
});
