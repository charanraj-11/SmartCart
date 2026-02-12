/**
 * SmartCart App Logic
 * Handles navigation, state management, and interaction simulations.
 */

window.app = (() => {
    // --- State ---
    const state = {
        currentScreen: 'login',
        isLoggedIn: false,
        userName: '',
        userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Daisy&backgroundColor=45b3e0&eyes=happy&mouth=smile', // Vibrant default
        mobileNumber: '',
        walletBalance: 1250.00,
        selectedAddAmount: 0,
        selectedPaymentMethod: null,
        cart: [],
        receipts: [],
        locations: [
            'SmartCart - Nexus Mall, Bangalore',
            'SmartCart - Indiranagar, Bangalore',
            'SmartCart - Phoenix Marketcity, Mumbai',
            'SmartCart - Select Citywalk, Delhi'
        ],
        currentLocation: 'SmartCart - Nexus Mall, Bangalore',
        transactions: [
            { id: 1, title: 'Grocery Run', date: 'Oct 24, 2023', amount: -450, type: 'debit', location: 'SmartCart - Nexus Mall, Bangalore' },
            { id: 2, title: 'Wallet Top-up', date: 'Oct 22, 2023', amount: 1000, type: 'credit' }
        ],
        products: [
            { id: 101, name: 'Amul Gold Milk', price: 32, unit: '500ml', icon: 'fa-bottle-droplet', color: 'bg-blue-100 text-blue-600' },
            { id: 102, name: 'Whole Wheat Bread', price: 45, unit: '400g', icon: 'fa-bread-slice', color: 'bg-yellow-100 text-yellow-700' },
            { id: 103, name: 'Robusta Bananas', price: 60, unit: '1 Dozen', icon: 'fa-carrot', color: 'bg-green-100 text-green-600' },
            { id: 104, name: 'Lays Chips', price: 20, unit: '50g', icon: 'fa-cookie-bite', color: 'bg-red-100 text-red-600' },
            { id: 105, name: 'Coke Zero', price: 40, unit: '300ml', icon: 'fa-wine-bottle', color: 'bg-slate-800 text-white' }
        ]
    };

    // --- DOM Elements ---
    const els = {
        app: document.getElementById('app'),
        screens: document.querySelectorAll('.screen'),
        header: document.getElementById('main-header'),
        headerTitle: document.getElementById('page-title'),
        headerBalance: document.getElementById('header-balance'),
        backBtn: document.getElementById('back-btn'),
        bottomNav: document.getElementById('bottom-nav'),
        userBalanceClasses: document.querySelectorAll('.user-balance'),
        cartItemsContainer: document.getElementById('cart-items'),
        cartTotal: document.getElementById('cart-total'),
        holdAmount: document.getElementById('hold-amount'),
        totalQty: document.getElementById('total-qty'),
        cartEmptyState: document.getElementById('cart-empty'),
        exitBtn: document.getElementById('exit-btn'),
        billSubtotal: document.getElementById('bill-subtotal'),
        billTax: document.getElementById('bill-tax'),
        billTotal: document.getElementById('bill-total'),
        transactionList: document.getElementById('transaction-list'),
        profileName: document.getElementById('profile-name-display'),
        profileMobile: document.getElementById('profile-mobile-display'),
        invoiceList: document.getElementById('invoice-list'),
        walletModal: document.getElementById('wallet-modal'),
        walletModalContent: document.getElementById('wallet-modal-content'),
        confirmAddBtn: document.getElementById('confirm-add-money'),
        profileBtnInHeader: document.getElementById('profile-btn'),
        chatInput: document.getElementById('chat-input'),
        chatMessages: document.getElementById('chat-messages'),
        receiptModal: document.getElementById('receipt-modal'),
        receiptModalContent: document.getElementById('receipt-modal-content'),
        receiptModalItems: document.getElementById('receipt-modal-items'),
        receiptModalId: document.getElementById('receipt-modal-id'),
        receiptModalDate: document.getElementById('receipt-modal-date'),
        receiptModalTotal: document.getElementById('receipt-modal-total'),
        receiptModalLocation: document.getElementById('receipt-modal-location'),
        profileModal: document.getElementById('profile-modal'),
        profileModalContent: document.getElementById('profile-modal-content'),
        editNameInput: document.getElementById('edit-name-input'),
        avatarOptions: document.getElementById('avatar-options'),
        profileAvatarIcon: document.getElementById('profile-avatar-icon'),
        headerAvatarIcon: document.getElementById('header-avatar-icon')
    };

    let autoScanInterval = null;
    let autoScanCount = 0;

    // --- Navigation ---
    function navigateTo(screenId) {
        state.currentScreen = screenId;

        // Clear any existing auto-scan when leaving cart
        if (autoScanInterval) {
            clearInterval(autoScanInterval);
            autoScanInterval = null;
        }

        // Hide all screens
        els.screens.forEach(s => s.classList.add('hidden'));

        // Show target screen
        const targetScreen = document.getElementById(`screen-${screenId}`);
        if (targetScreen) targetScreen.classList.remove('hidden');

        // Update Header & Nav visibility
        updateChrome(screenId);

        // Screen specific setup
        if (screenId === 'wallet') renderTransactions();
        if (screenId === 'cart') {
            renderCart();
            startAutoScan();
        }
        if (screenId === 'profile') renderInvoices();

        // Scroll to top
        document.getElementById('main-content').scrollTop = 0;
    }

    // Attach profile button to nav
    if (els.profileBtnInHeader) {
        els.profileBtnInHeader.onclick = () => navigateTo('profile');
    }

    function startAutoScan() {
        autoScanCount = 0;
        const statusEl = document.getElementById('scan-status');
        if (statusEl) statusEl.innerHTML = '<i class="fas fa-satellite-dish mr-2"></i> Auto-detecting items...';

        // Finalize initial wait for first item (e.g. 2s)
        setTimeout(() => {
            if (state.currentScreen === 'cart' && autoScanCount < 5) performAutoScan();
        }, 1500);

        autoScanInterval = setInterval(() => {
            if (state.currentScreen !== 'cart' || autoScanCount >= 5) {
                clearInterval(autoScanInterval);
                if (statusEl && autoScanCount >= 5) {
                    statusEl.innerHTML = '<i class="fas fa-check-circle text-green-400 mr-2"></i> All items scanned';
                }
                return;
            }
            performAutoScan();
        }, 5000);
    }

    function performAutoScan() {
        addItemMock();
        autoScanCount++;
        // Flash effect on status
        const statusEl = document.getElementById('scan-status');
        if (statusEl) {
            statusEl.classList.add('text-green-500');
            setTimeout(() => statusEl.classList.remove('text-green-500'), 500);
        }
    }

    function updateChrome(screenId) {
        // Bottom Nav logic
        if (['dashboard', 'wallet', 'explore', 'profile'].includes(screenId)) {
            els.bottomNav.classList.remove('hidden');
            // Update active state
            document.querySelectorAll('.nav-item').forEach(btn => {
                const icon = btn.querySelector('i');
                const text = btn.querySelector('span');
                if (btn.onclick.toString().includes(screenId)) {
                    btn.classList.add('text-primary');
                    btn.classList.remove('text-slate-400');
                } else {
                    btn.classList.remove('text-primary');
                    btn.classList.add('text-slate-400');
                }
            });
        } else {
            els.bottomNav.classList.add('hidden');
        }

        // Header logic
        if (screenId === 'login') {
            els.header.classList.add('hidden');
        } else {
            els.header.classList.remove('hidden');

            // Title logic
            const titles = {
                'dashboard': 'SmartCart',
                'wallet': 'My Wallet',
                'qr-entry': 'Store Entry',
                'cart': 'Live Cart',
                'checkout': 'Receipt',
                'profile': 'My Invoices',
                'explore': 'Help & Explore',
                'chat': 'SmartBot AI'
            };
            els.headerTitle.innerText = titles[screenId] || 'SmartCart';

            // Back button
            if (['dashboard', 'checkout', 'explore'].includes(screenId)) {
                els.backBtn.classList.add('hidden');
            } else {
                els.backBtn.classList.remove('hidden');
                els.backBtn.onclick = () => {
                    if (screenId === 'cart') {
                        if (confirm("Exit store without buying?")) {
                            state.cart = [];
                            navigateTo('dashboard');
                        }
                    } else if (screenId === 'chat') {
                        navigateTo('explore');
                    } else {
                        navigateTo('dashboard');
                    }
                };
            }
        }
    }

    // --- AI Chat ---
    function sendChatMessage() {
        const text = els.chatInput.value.trim();
        if (!text) return;

        // Add User message
        appendChatMessage('user', text);
        els.chatInput.value = '';

        // Simulated AI thinking
        setTimeout(() => {
            const botResponse = getMockAIResponse(text);
            appendChatMessage('bot', botResponse);
        }, 1000);
    }

    function appendChatMessage(sender, text) {
        const html = sender === 'user' ? `
            <div class="flex justify-end">
                <div class="bg-primary text-white p-3 rounded-2xl rounded-tr-none text-sm max-w-[85%] shadow-md">
                    ${text}
                </div>
            </div>` : `
            <div class="flex items-start gap-2 animate-fade-in">
                <div class="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs shrink-0">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="bg-gray-100 p-3 rounded-2xl rounded-tl-none text-sm text-slate-800 max-w-[85%] shadow-sm">
                    ${text}
                </div>
            </div>`;

        els.chatMessages.insertAdjacentHTML('beforeend', html);
        els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
    }

    function getMockAIResponse(query) {
        const q = query.toLowerCase();
        if (q.includes('how can i add money') || q.includes('add money') || q.includes('recharge')) return "To add money, go to the Wallet screen and click on 'Add Money'. You can use Google Pay, UPI, or your linked bank cards!";
        if (q.includes('near') || q.includes('location')) return "You can find a SmartCart store in most major shopping malls in Bangalore, Mumbai, and Delhi!";
        if (q.includes('return')) return "Simply leave the item on the shelf before exiting! If you've already paid, please visit the Help Desk in-store within 24 hours.";
        if (q.includes('hi') || q.includes('hello')) return "Hello! I'm here to help with your shopping experience. Ask me anything about payments, locations, or products!";
        return "That's a great question! For specific account queries, our customer care is available at 1800-419-0123.";
    }

    // --- Authentication ---
    function sendOTP() {
        const name = document.getElementById('name-input').value;
        const mobile = document.getElementById('mobile-input').value;
        if (!name || name.length < 3) {
            alert("Please enter your name");
            return;
        }
        if (mobile.length < 10) {
            alert("Please enter a valid 10-digit mobile number");
            return;
        }
        state.userName = name;
        state.mobileNumber = mobile;

        document.getElementById('otp-mobile-display').innerText = `+91 ${mobile}`;

        // Animation transition
        document.getElementById('login-step-1').classList.add('hidden');
        document.getElementById('login-step-2').classList.remove('hidden');

        // Update profile displays for later
        els.profileName.innerText = name;
        els.profileMobile.innerText = `+91 ${mobile}`;

        // Set name in chat spans
        document.querySelectorAll('.user-name-span').forEach(s => s.innerText = name);

        // Auto focus first otp input
        setTimeout(() => document.querySelector('.otp-digit').focus(), 100);
    }

    function resetLogin() {
        document.getElementById('login-step-1').classList.remove('hidden');
        document.getElementById('login-step-2').classList.add('hidden');
    }

    function verifyOTP() {
        // Mock verification
        const digits = Array.from(document.querySelectorAll('.otp-digit')).map(i => i.value).join('');
        // Accept any 6 digit code for prototype

        state.isLoggedIn = true;
        updateBalanceDisplay();
        navigateTo('dashboard');
    }

    // --- Core Logic ---
    function updateBalanceDisplay() {
        els.userBalanceClasses.forEach(el => el.innerText = state.walletBalance.toFixed(2));
        els.headerBalance.innerText = state.walletBalance.toFixed(0);
    }

    // Wallet Modal Functions
    function openWalletModal() {
        els.walletModal.classList.remove('hidden');
        setTimeout(() => {
            els.walletModalContent.classList.remove('translate-y-full');
        }, 10);
    }

    function closeWalletModal() {
        els.walletModalContent.classList.add('translate-y-full');
        setTimeout(() => {
            els.walletModal.classList.add('hidden');
            resetWalletModal();
        }, 300);
    }

    function resetWalletModal() {
        state.selectedAddAmount = 0;
        state.selectedPaymentMethod = null;
        document.querySelectorAll('.amount-chip').forEach(c => c.classList.remove('bg-blue-50', 'border-primary', 'text-primary'));
        document.querySelectorAll('[class*="selection-dot"]').forEach(d => d.classList.add('hidden'));
        els.confirmAddBtn.disabled = true;
    }

    function setAddAmount(amount) {
        state.selectedAddAmount = amount;
        document.querySelectorAll('.amount-chip').forEach(c => {
            if (c.innerText.includes(amount)) {
                c.classList.add('bg-blue-50', 'border-primary', 'text-primary');
            } else {
                c.classList.remove('bg-blue-50', 'border-primary', 'text-primary');
            }
        });
        checkWalletModalCompletion();
    }

    function selectPaymentMethod(method) {
        state.selectedPaymentMethod = method;
        document.querySelectorAll('[class*="selection-dot"]').forEach(d => d.classList.add('hidden'));
        document.querySelector(`.selection-dot-${method}`).classList.remove('hidden');
        checkWalletModalCompletion();
    }

    function checkWalletModalCompletion() {
        if (state.selectedAddAmount > 0 && state.selectedPaymentMethod) {
            els.confirmAddBtn.disabled = false;
        }
    }

    function confirmAddMoney() {
        const amount = state.selectedAddAmount;
        state.walletBalance += amount;

        state.transactions.unshift({
            id: Date.now(),
            title: 'Wallet Top-up',
            date: 'Just now',
            amount: amount,
            type: 'credit'
        });

        updateBalanceDisplay();
        renderTransactions();
        closeWalletModal();
        alert(`₹${amount} added using ${state.selectedPaymentMethod.toUpperCase()}!`);
    }

    // Receipt Modal Functions
    function showReceiptDetails(id) {
        const receipt = state.receipts.find(r => r.id === id);
        if (!receipt) return;

        els.receiptModalId.innerText = `Inv #${receipt.id}`;
        els.receiptModalDate.innerText = receipt.date;
        els.receiptModalLocation.innerText = receipt.location;
        els.receiptModalTotal.innerText = receipt.total.toFixed(2);

        els.receiptModalItems.innerHTML = receipt.items.map(item => `
            <div class="flex justify-between items-center text-sm p-2 bg-gray-50 rounded-lg">
                <div class="flex items-center gap-2">
                    <span class="w-6 h-6 rounded bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold">${item.qty}x</span>
                    <div>
                        <p class="font-medium text-slate-800">${item.name}</p>
                        <p class="text-[10px] text-slate-400">@ ₹${item.price}</p>
                    </div>
                </div>
                <span class="font-bold text-slate-900">₹${(item.price * item.qty).toFixed(2)}</span>
            </div>
        `).join('');

        els.receiptModal.classList.remove('hidden');
        setTimeout(() => {
            els.receiptModalContent.classList.remove('translate-y-full');
        }, 10);
    }

    function closeReceiptModal() {
        els.receiptModalContent.classList.add('translate-y-full');
        setTimeout(() => {
            els.receiptModal.classList.add('hidden');
        }, 300);
    }

    // Profile Modal Functions
    function openEditProfileModal() {
        els.editNameInput.value = state.userName;
        updateAvatarSelectionUI();
        els.profileModal.classList.remove('hidden');
        setTimeout(() => {
            els.profileModalContent.classList.remove('translate-y-full');
        }, 10);
    }

    function closeEditProfileModal() {
        els.profileModalContent.classList.add('translate-y-full');
        setTimeout(() => {
            els.profileModal.classList.add('hidden');
        }, 300);
    }

    function selectAvatar(url) {
        state.userAvatar = url;
        updateAvatarSelectionUI();
    }

    function updateAvatarSelectionUI() {
        document.querySelectorAll('.avatar-option').forEach(opt => {
            if (opt.getAttribute('data-url') === state.userAvatar) {
                opt.classList.add('border-primary', 'bg-blue-50', 'ring-2', 'ring-primary/20');
            } else {
                opt.classList.remove('border-primary', 'bg-blue-50', 'ring-2', 'ring-primary/20');
            }
        });
    }

    function updateProfile() {
        const newName = els.editNameInput.value.trim();
        if (newName.length < 3) {
            alert("Please enter a valid name");
            return;
        }

        state.userName = newName;

        // Sync UI
        els.profileName.innerText = state.userName;
        document.querySelectorAll('.user-name-span').forEach(s => s.innerText = state.userName);

        // Update Images
        const allAvatarImgs = [els.profileAvatarIcon, els.headerAvatarIcon];
        allAvatarImgs.forEach(img => {
            if (img) {
                img.src = state.userAvatar;
            }
        });

        closeEditProfileModal();
    }

    function renderTransactions() {
        els.transactionList.innerHTML = state.transactions.map(tx => `
            <div class="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between cursor-pointer" onclick="${tx.location ? `app.showReceiptDetails(${state.receipts.find(r => r.total === Math.abs(tx.amount))?.id})` : ''}">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full ${tx.type === 'credit' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'} flex items-center justify-center">
                        <i class="fas ${tx.type === 'credit' ? 'fa-arrow-down' : 'fa-shopping-bag'}"></i>
                    </div>
                    <div>
                        <p class="font-medium text-slate-800">${tx.title}</p>
                        <p class="text-xs text-slate-500">${tx.date}${tx.location ? ' • ' + tx.location : ''}</p>
                    </div>
                </div>
                <span class="font-semibold ${tx.type === 'credit' ? 'text-green-600' : 'text-slate-900'}">
                    ${tx.type === 'credit' ? '+' : '-'} ₹${Math.abs(tx.amount).toFixed(2)}
                </span>
            </div>
        `).join('');
    }

    function renderInvoices() {
        if (state.receipts.length === 0) {
            els.invoiceList.innerHTML = `
                <div class="text-center py-8 text-slate-400">
                    <i class="fas fa-receipt text-3xl mb-2 opacity-20"></i>
                    <p>No invoices yet</p>
                </div>`;
            return;
        }

        els.invoiceList.innerHTML = state.receipts.map(r => `
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div class="bg-gray-100 px-4 py-2 border-b border-gray-200 flex justify-between items-center">
                    <div class="flex items-center gap-1.5">
                        <i class="fas fa-map-marker-alt text-[10px] text-primary"></i>
                        <span class="text-[10px] font-bold text-slate-600 uppercase tracking-tight truncate max-w-[150px]">${r.location}</span>
                    </div>
                    <span class="text-[10px] text-slate-500">${r.date}</span>
                </div>
                <div class="p-4">
                    <div class="flex justify-between items-start mb-2">
                        <div>
                            <p class="font-bold text-slate-900 leading-tight">Inv #${r.id}</p>
                            <p class="text-xs text-slate-500 mt-1">${r.items.length} Items: ${r.items.map(i => i.name).slice(0, 1).join('')}...</p>
                        </div>
                        <span class="text-lg font-bold text-slate-900">₹${r.total.toFixed(2)}</span>
                    </div>
                    <button onclick="app.showReceiptDetails(${r.id})" class="w-full mt-2 py-2 text-primary font-semibold text-sm border border-primary/20 rounded-lg hover:bg-primary/5 active:scale-95 transition-all">View Details</button>
                </div>
            </div>
        `).join('');
    }

    // --- QR & Store Entry ---
    function simulateScan() {
        const statusEl = document.getElementById('entry-status');

        statusEl.innerHTML = `<span class="flex items-center gap-2 text-blue-400"><i class="fas fa-spinner fa-spin"></i> Verifying Identity...</span>`;

        // Assign a random location for this session
        state.currentLocation = state.locations[Math.floor(Math.random() * state.locations.length)];

        setTimeout(() => {
            if (state.walletBalance > 100) {
                statusEl.innerHTML = `<span class="flex items-center gap-2 text-green-400 font-bold"><i class="fas fa-check-circle"></i> Wallet Verified. Welcome!</span>`;
                setTimeout(() => navigateTo('cart'), 1000); // Enter store
            } else {
                statusEl.innerHTML = `<span class="flex items-center gap-2 text-red-500 font-bold"><i class="fas fa-times-circle"></i> Low Balance (<₹100). Please recharge.</span>`;
            }
        }, 1500);
    }

    // --- Live Cart Logic ---
    function addItemMock() {
        // Randomly pick a product
        const product = state.products[Math.floor(Math.random() * state.products.length)];

        // Check if exists
        const existing = state.cart.find(item => item.id === product.id);

        if (existing) {
            existing.qty++;
        } else {
            state.cart.push({ ...product, qty: 1 });
        }
        renderCart();
    }

    function updateQty(id, change) {
        const item = state.cart.find(i => i.id === id);
        if (item) {
            item.qty += change;
            if (item.qty <= 0) {
                state.cart = state.cart.filter(i => i.id !== id);
            }
            renderCart();
        }
    }

    function renderCart() {
        // Calculate totals
        let total = 0;
        let qty = 0;

        els.cartItemsContainer.innerHTML = '';

        if (state.cart.length === 0) {
            els.cartEmptyState.classList.remove('hidden');
            els.exitBtn.disabled = true;
        } else {
            els.cartEmptyState.classList.add('hidden');
            els.exitBtn.disabled = false;

            state.cart.forEach(item => {
                const itemTotal = item.price * item.qty;
                total += itemTotal;
                qty += item.qty;

                const html = `
                <div class="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex gap-3 animate-fade-in">
                    <div class="w-16 h-16 rounded-lg ${item.color} flex items-center justify-center text-xl shrink-0">
                        <i class="fas ${item.icon}"></i>
                    </div>
                    <div class="flex-1 flex flex-col justify-between">
                        <div class="flex justify-between items-start">
                            <div>
                                <h4 class="font-semibold text-slate-800 text-sm">${item.name}</h4>
                                <p class="text-xs text-slate-500">${item.unit}</p>
                            </div>
                            <span class="font-bold text-slate-900">₹${itemTotal}</span>
                        </div>
                        
                        <div class="flex justify-between items-end mt-2">
                             <div class="text-xs text-slate-400">@ ₹${item.price}</div>
                             <div class="flex items-center gap-3 bg-gray-50 rounded-lg px-2 py-1 border border-100">
                                <button onclick="app.updateQty(${item.id}, -1)" class="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-red-500 active:scale-95 transition-all"><i class="fas fa-minus text-xs"></i></button>
                                <span class="text-sm font-medium w-4 text-center">${item.qty}</span>
                                <button onclick="app.updateQty(${item.id}, 1)" class="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-green-600 active:scale-95 transition-all"><i class="fas fa-plus text-xs"></i></button>
                             </div>
                        </div>
                    </div>
                </div>`;
                els.cartItemsContainer.insertAdjacentHTML('beforeend', html);
            });
        }

        // Update UI
        els.cartTotal.innerText = total.toFixed(2);
        els.holdAmount.innerText = total.toFixed(2);
        els.totalQty.innerText = qty;
    }

    function checkout() {
        // Calculate bill
        const subtotal = state.cart.reduce((acc, i) => acc + (i.price * i.qty), 0);
        const tax = 0; // Simplified for prototype
        const total = subtotal + tax;

        if (state.walletBalance < total) {
            alert("Insufficient Balance! Please add money to wallet.");
            return;
        }

        // Deduct
        state.walletBalance -= total;

        // Save Receipt
        state.receipts.unshift({
            id: Math.floor(1000 + Math.random() * 9000),
            date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
            items: [...state.cart],
            total: total,
            location: state.currentLocation
        });

        // Add transaction
        state.transactions.unshift({
            id: Date.now(),
            title: 'Store Purchase',
            date: 'Just now',
            amount: -total,
            type: 'debit',
            location: state.currentLocation
        });

        // Set Bill UI
        els.billSubtotal.innerText = subtotal.toFixed(2);
        els.billTax.innerText = tax.toFixed(2);
        els.billTotal.innerText = total.toFixed(2);

        // Clear cart
        state.cart = [];

        updateBalanceDisplay();
        navigateTo('checkout');
    }

    // --- Init ---
    // Handle OTP input auto-focus
    document.querySelectorAll('.otp-digit').forEach((input, index, inputs) => {
        input.addEventListener('input', (e) => {
            if (e.target.value.length === 1 && index < inputs.length - 1) {
                inputs[index + 1].focus();
            }
        });
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' && e.target.value.length === 0 && index > 0) {
                inputs[index - 1].focus();
            }
        });
    });

    // Handle chat input Enter key
    if (els.chatInput) {
        els.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') app.sendChatMessage();
        });
    }

    return {
        navigateTo,
        sendOTP,
        verifyOTP,
        resetLogin,
        openWalletModal,
        closeWalletModal,
        setAddAmount,
        selectPaymentMethod,
        confirmAddMoney,
        simulateScan,
        addItemMock,
        updateQty,
        checkout,
        sendChatMessage,
        showReceiptDetails,
        closeReceiptModal,
        openEditProfileModal,
        closeEditProfileModal,
        selectAvatar,
        updateProfile
    };

})();
