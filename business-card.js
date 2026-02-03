// 名刺データをLocalStorageから読み込み
let businessCards = JSON.parse(localStorage.getItem('businessCards')) || [];
let deleteTargetId = null;

// DOM要素
const cardList = document.getElementById('cardList');
const emptyState = document.getElementById('emptyState');
const cardCount = document.getElementById('cardCount');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const addCardBtn = document.getElementById('addCardBtn');
const cardModal = document.getElementById('cardModal');
const deleteModal = document.getElementById('deleteModal');
const cardForm = document.getElementById('cardForm');
const modalTitle = document.getElementById('modalTitle');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');
const closeDeleteModalBtn = document.getElementById('closeDeleteModalBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const deleteTargetName = document.getElementById('deleteTargetName');

// フォーム要素
const cardIdInput = document.getElementById('cardId');
const nameInput = document.getElementById('name');
const companyInput = document.getElementById('company');
const departmentInput = document.getElementById('department');
const positionInput = document.getElementById('position');
const phoneInput = document.getElementById('phone');
const mobileInput = document.getElementById('mobile');
const emailInput = document.getElementById('email');
const addressInput = document.getElementById('address');
const notesInput = document.getElementById('notes');

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    renderCards();
    setupEventListeners();
});

// イベントリスナーの設定
function setupEventListeners() {
    // 新規追加ボタン
    addCardBtn.addEventListener('click', () => openModal());

    // モーダルを閉じる
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    closeDeleteModalBtn.addEventListener('click', closeDeleteModal);
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);

    // モーダル外クリックで閉じる
    cardModal.addEventListener('click', (e) => {
        if (e.target === cardModal) closeModal();
    });
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });

    // フォーム送信
    cardForm.addEventListener('submit', handleFormSubmit);

    // 削除確認
    confirmDeleteBtn.addEventListener('click', handleDelete);

    // 検索
    searchInput.addEventListener('input', handleSearch);
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        renderCards();
    });

    // Escキーでモーダルを閉じる
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (cardModal.classList.contains('show')) closeModal();
            if (deleteModal.classList.contains('show')) closeDeleteModal();
        }
    });
}

// 名刺カードをレンダリング
function renderCards(cards = businessCards) {
    cardList.innerHTML = '';

    if (cards.length === 0) {
        emptyState.classList.add('show');
        cardList.style.display = 'none';
    } else {
        emptyState.classList.remove('show');
        cardList.style.display = 'grid';

        cards.forEach(card => {
            cardList.appendChild(createCardElement(card));
        });
    }

    cardCount.textContent = businessCards.length;
}

// 名刺カード要素を作成
function createCardElement(card) {
    const div = document.createElement('div');
    div.className = 'business-card';
    div.dataset.id = card.id;

    let detailsHtml = '';

    if (card.department || card.position) {
        const deptPos = [card.department, card.position].filter(Boolean).join(' / ');
        detailsHtml += `<p class="card-position">${escapeHtml(deptPos)}</p>`;
    }

    let contactDetails = '';

    if (card.phone) {
        contactDetails += `
            <div class="card-detail">
                <span class="card-detail-icon">📞</span>
                <a href="tel:${escapeHtml(card.phone)}">${escapeHtml(card.phone)}</a>
            </div>
        `;
    }

    if (card.mobile) {
        contactDetails += `
            <div class="card-detail">
                <span class="card-detail-icon">📱</span>
                <a href="tel:${escapeHtml(card.mobile)}">${escapeHtml(card.mobile)}</a>
            </div>
        `;
    }

    if (card.email) {
        contactDetails += `
            <div class="card-detail">
                <span class="card-detail-icon">✉️</span>
                <a href="mailto:${escapeHtml(card.email)}">${escapeHtml(card.email)}</a>
            </div>
        `;
    }

    if (card.address) {
        contactDetails += `
            <div class="card-detail">
                <span class="card-detail-icon">📍</span>
                <span>${escapeHtml(card.address)}</span>
            </div>
        `;
    }

    let notesHtml = '';
    if (card.notes) {
        notesHtml = `<div class="card-notes">📝 ${escapeHtml(card.notes)}</div>`;
    }

    div.innerHTML = `
        <div class="card-header">
            <div>
                <h3 class="card-name">${escapeHtml(card.name)}</h3>
                ${card.company ? `<p class="card-company">${escapeHtml(card.company)}</p>` : ''}
                ${detailsHtml}
            </div>
            <div class="card-actions">
                <button class="edit-btn" title="編集" onclick="openModal('${card.id}')">✏️</button>
                <button class="delete-btn" title="削除" onclick="openDeleteModal('${card.id}')">🗑️</button>
            </div>
        </div>
        ${contactDetails ? `<div class="card-details">${contactDetails}</div>` : ''}
        ${notesHtml}
    `;

    return div;
}

// HTMLエスケープ
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// モーダルを開く
function openModal(cardId = null) {
    cardForm.reset();
    cardIdInput.value = '';

    if (cardId) {
        modalTitle.textContent = '名刺を編集';
        const card = businessCards.find(c => c.id === cardId);
        if (card) {
            cardIdInput.value = card.id;
            nameInput.value = card.name || '';
            companyInput.value = card.company || '';
            departmentInput.value = card.department || '';
            positionInput.value = card.position || '';
            phoneInput.value = card.phone || '';
            mobileInput.value = card.mobile || '';
            emailInput.value = card.email || '';
            addressInput.value = card.address || '';
            notesInput.value = card.notes || '';
        }
    } else {
        modalTitle.textContent = '名刺を追加';
    }

    cardModal.classList.add('show');
    nameInput.focus();
}

// モーダルを閉じる
function closeModal() {
    cardModal.classList.remove('show');
}

// 削除モーダルを開く
function openDeleteModal(cardId) {
    deleteTargetId = cardId;
    const card = businessCards.find(c => c.id === cardId);
    if (card) {
        deleteTargetName.textContent = card.name + (card.company ? ` (${card.company})` : '');
    }
    deleteModal.classList.add('show');
}

// 削除モーダルを閉じる
function closeDeleteModal() {
    deleteModal.classList.remove('show');
    deleteTargetId = null;
}

// フォーム送信処理
function handleFormSubmit(e) {
    e.preventDefault();

    const cardData = {
        id: cardIdInput.value || generateId(),
        name: nameInput.value.trim(),
        company: companyInput.value.trim(),
        department: departmentInput.value.trim(),
        position: positionInput.value.trim(),
        phone: phoneInput.value.trim(),
        mobile: mobileInput.value.trim(),
        email: emailInput.value.trim(),
        address: addressInput.value.trim(),
        notes: notesInput.value.trim(),
        updatedAt: new Date().toISOString()
    };

    if (cardIdInput.value) {
        // 更新
        const index = businessCards.findIndex(c => c.id === cardIdInput.value);
        if (index !== -1) {
            cardData.createdAt = businessCards[index].createdAt;
            businessCards[index] = cardData;
        }
    } else {
        // 新規追加
        cardData.createdAt = new Date().toISOString();
        businessCards.unshift(cardData);
    }

    saveAndRender();
    closeModal();
}

// 削除処理
function handleDelete() {
    if (deleteTargetId) {
        businessCards = businessCards.filter(c => c.id !== deleteTargetId);
        saveAndRender();
        closeDeleteModal();
    }
}

// 検索処理
function handleSearch() {
    const query = searchInput.value.toLowerCase().trim();

    if (!query) {
        renderCards();
        return;
    }

    const filtered = businessCards.filter(card => {
        return (
            (card.name && card.name.toLowerCase().includes(query)) ||
            (card.company && card.company.toLowerCase().includes(query)) ||
            (card.department && card.department.toLowerCase().includes(query)) ||
            (card.position && card.position.toLowerCase().includes(query)) ||
            (card.email && card.email.toLowerCase().includes(query)) ||
            (card.phone && card.phone.includes(query)) ||
            (card.mobile && card.mobile.includes(query)) ||
            (card.notes && card.notes.toLowerCase().includes(query))
        );
    });

    renderCards(filtered);
}

// データを保存してレンダリング
function saveAndRender() {
    localStorage.setItem('businessCards', JSON.stringify(businessCards));
    renderCards();
}

// ユニークIDを生成
function generateId() {
    return 'card_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}
