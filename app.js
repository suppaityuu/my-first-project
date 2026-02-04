// ========================================
// 名刺組織図アプリ - メインJavaScript
// ========================================

// ===== データモデル =====
class DataStore {
    constructor() {
        this.businessCards = [];
        this.persons = [];
        this.companies = [];
        this.employments = [];
        this.orgRelations = [];
        this.load();
    }

    load() {
        try {
            this.businessCards = JSON.parse(localStorage.getItem('businessCards')) || [];
            this.persons = JSON.parse(localStorage.getItem('persons')) || [];
            this.companies = JSON.parse(localStorage.getItem('companies')) || [];
            this.employments = JSON.parse(localStorage.getItem('employments')) || [];
            this.orgRelations = JSON.parse(localStorage.getItem('orgRelations')) || [];
        } catch (e) {
            console.error('データの読み込みに失敗しました:', e);
        }
    }

    save() {
        localStorage.setItem('businessCards', JSON.stringify(this.businessCards));
        localStorage.setItem('persons', JSON.stringify(this.persons));
        localStorage.setItem('companies', JSON.stringify(this.companies));
        localStorage.setItem('employments', JSON.stringify(this.employments));
        localStorage.setItem('orgRelations', JSON.stringify(this.orgRelations));
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // 会社関連
    addCompany(company) {
        company.id = this.generateId();
        company.createdAt = new Date().toISOString();
        company.updatedAt = new Date().toISOString();
        this.companies.push(company);
        this.save();
        return company;
    }

    findCompanyByName(name) {
        const normalizedName = this.normalizeCompanyName(name);
        return this.companies.find(c =>
            this.normalizeCompanyName(c.nameOfficial) === normalizedName ||
            (c.nameAliases && c.nameAliases.some(a => this.normalizeCompanyName(a) === normalizedName))
        );
    }

    findSimilarCompanies(name) {
        const normalizedName = this.normalizeCompanyName(name);
        return this.companies.filter(c => {
            const officialNorm = this.normalizeCompanyName(c.nameOfficial);
            return officialNorm.includes(normalizedName) || normalizedName.includes(officialNorm);
        });
    }

    normalizeCompanyName(name) {
        if (!name) return '';
        return name
            .replace(/株式会社|有限会社|合同会社|（株）|\(株\)|㈱/g, '')
            .replace(/\s+/g, '')
            .toLowerCase();
    }

    // 人物関連
    addPerson(person) {
        person.id = this.generateId();
        person.createdAt = new Date().toISOString();
        person.updatedAt = new Date().toISOString();
        this.persons.push(person);
        this.save();
        return person;
    }

    findDuplicatePerson(email, phone, name, companyId) {
        return this.persons.filter(p => {
            if (email && p.emails && p.emails.includes(email)) return true;
            if (phone && p.phones && p.phones.some(ph => ph.replace(/[-\s]/g, '') === phone.replace(/[-\s]/g, ''))) return true;
            const employment = this.employments.find(e => e.personId === p.id && e.companyId === companyId);
            if (employment && p.nameKanji === name) return true;
            return false;
        });
    }

    // 名刺関連
    addBusinessCard(card) {
        card.id = this.generateId();
        card.createdAt = new Date().toISOString();
        this.businessCards.push(card);
        this.save();
        return card;
    }

    // 雇用関係
    addEmployment(employment) {
        employment.id = this.generateId();
        employment.startDate = new Date().toISOString();
        this.employments.push(employment);
        this.save();
        return employment;
    }

    getEmploymentsByCompany(companyId) {
        return this.employments.filter(e => e.companyId === companyId && !e.endDate);
    }

    getEmploymentsByPerson(personId) {
        return this.employments.filter(e => e.personId === personId);
    }

    // 組織関係
    addOrgRelation(relation) {
        relation.id = this.generateId();
        this.orgRelations.push(relation);
        this.save();
        return relation;
    }

    getRelationsByCompany(companyId) {
        return this.orgRelations.filter(r => r.companyId === companyId);
    }

    getRelationsByPerson(personId) {
        return this.orgRelations.filter(r => r.fromPersonId === personId || r.toPersonId === personId);
    }
}

// ===== OCRシミュレーター =====
class OCRSimulator {
    constructor() {
        this.titleDictionary = {
            '代表取締役社長': 10,
            '代表取締役': 9,
            '取締役社長': 9,
            '社長': 9,
            '副社長': 8,
            '専務取締役': 8,
            '専務': 8,
            '常務取締役': 7,
            '常務': 7,
            '取締役': 7,
            '執行役員': 6,
            '本部長': 6,
            '事業部長': 5,
            '部長': 5,
            '副部長': 4,
            '次長': 4,
            '課長': 4,
            '係長': 3,
            '主任': 3,
            'マネージャー': 4,
            'シニアマネージャー': 5,
            'ディレクター': 5,
            'リーダー': 3,
            '担当': 2,
            '主事': 2,
            '': 1
        };

        this.sampleData = [
            {
                nameKanji: '山田 太郎',
                nameKana: 'やまだ たろう',
                nameEn: 'Taro Yamada',
                company: '株式会社テクノソリューションズ',
                department: '営業本部 第一営業部',
                title: '部長',
                email: 'yamada.taro@technosolutions.co.jp',
                phoneMain: '03-1234-5678',
                phoneDirect: '03-1234-5679',
                phoneMobile: '090-1234-5678',
                address: '東京都港区六本木1-2-3 テクノビル5F',
                website: 'https://www.technosolutions.co.jp'
            },
            {
                nameKanji: '鈴木 花子',
                nameKana: 'すずき はなこ',
                nameEn: 'Hanako Suzuki',
                company: '株式会社テクノソリューションズ',
                department: '営業本部 第一営業部',
                title: '課長',
                email: 'suzuki.hanako@technosolutions.co.jp',
                phoneMain: '03-1234-5678',
                phoneDirect: '03-1234-5680',
                phoneMobile: '090-2345-6789',
                address: '東京都港区六本木1-2-3 テクノビル5F',
                website: 'https://www.technosolutions.co.jp'
            },
            {
                nameKanji: '佐藤 健一',
                nameKana: 'さとう けんいち',
                nameEn: 'Kenichi Sato',
                company: '株式会社グローバルテック',
                department: '開発部',
                title: '取締役 CTO',
                email: 'k.sato@globaltech.jp',
                phoneMain: '06-9876-5432',
                phoneDirect: '06-9876-5433',
                phoneMobile: '080-1111-2222',
                address: '大阪府大阪市北区梅田2-3-4 グローバルビル10F',
                website: 'https://www.globaltech.jp'
            },
            {
                nameKanji: '田中 美咲',
                nameKana: 'たなか みさき',
                nameEn: 'Misaki Tanaka',
                company: '株式会社グローバルテック',
                department: '開発部',
                title: 'シニアエンジニア',
                email: 'm.tanaka@globaltech.jp',
                phoneMain: '06-9876-5432',
                phoneDirect: '06-9876-5434',
                phoneMobile: '080-3333-4444',
                address: '大阪府大阪市北区梅田2-3-4 グローバルビル10F',
                website: 'https://www.globaltech.jp'
            },
            {
                nameKanji: '高橋 誠',
                nameKana: 'たかはし まこと',
                nameEn: 'Makoto Takahashi',
                company: '株式会社イノベーションラボ',
                department: '経営企画室',
                title: '代表取締役社長',
                email: 'takahashi@innovationlab.co.jp',
                phoneMain: '03-5555-1234',
                phoneDirect: '03-5555-1235',
                phoneMobile: '090-5555-6666',
                address: '東京都渋谷区渋谷3-4-5 イノベーションタワー15F',
                website: 'https://www.innovationlab.co.jp'
            }
        ];
    }

    async processImage(imageData) {
        // 実際のOCRの代わりにシミュレーションを行う
        // ランダムなサンプルデータを返す
        await new Promise(resolve => setTimeout(resolve, 1500)); // 処理時間をシミュレート

        const sample = this.sampleData[Math.floor(Math.random() * this.sampleData.length)];

        return {
            extractedFields: { ...sample },
            confidence: {
                name: 0.95,
                company: 0.92,
                title: 0.88,
                email: 0.98,
                phone: 0.90
            }
        };
    }

    getTitleRank(title) {
        for (const [key, value] of Object.entries(this.titleDictionary)) {
            if (title && title.includes(key)) {
                return value;
            }
        }
        return 1;
    }
}

// ===== アプリケーションクラス =====
class BusinessCardApp {
    constructor() {
        this.store = new DataStore();
        this.ocr = new OCRSimulator();
        this.currentScreen = 'home';
        this.currentCompanyId = null;
        this.currentPersonId = null;
        this.editingCard = null;
        this.editingTags = [];
        this.captureQueue = [];
        this.zoomLevel = 1;

        this.init();
    }

    init() {
        this.bindEvents();
        this.updateStats();
        this.renderHomeScreen();
    }

    bindEvents() {
        // ナビゲーション
        document.querySelectorAll('.nav-item').forEach(btn => {
            btn.addEventListener('click', () => this.navigateTo(btn.dataset.screen));
        });

        // クイックアクション
        document.getElementById('quick-capture')?.addEventListener('click', () => this.navigateTo('capture'));
        document.getElementById('quick-search')?.addEventListener('click', () => this.navigateTo('search'));

        // ファイルアップロード
        const uploadZone = document.getElementById('upload-zone');
        const fileInput = document.getElementById('file-input');

        if (uploadZone) {
            uploadZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadZone.classList.add('dragover');
            });
            uploadZone.addEventListener('dragleave', () => {
                uploadZone.classList.remove('dragover');
            });
            uploadZone.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadZone.classList.remove('dragover');
                this.handleFiles(e.dataTransfer.files);
            });
        }

        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleFiles(e.target.files));
        }

        // 名刺取り込み
        document.getElementById('cancel-capture')?.addEventListener('click', () => this.cancelCapture());
        document.getElementById('process-capture')?.addEventListener('click', () => this.processCapture());

        // 名刺編集
        document.getElementById('cancel-edit')?.addEventListener('click', () => this.navigateTo('capture'));
        document.getElementById('save-card')?.addEventListener('click', () => this.saveCard());
        document.getElementById('tag-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.addTag(e.target.value);
                e.target.value = '';
            }
        });

        // 会社関連
        document.getElementById('company-search')?.addEventListener('input', (e) => this.filterCompanies(e.target.value));
        document.getElementById('back-from-company')?.addEventListener('click', () => this.navigateTo('companies'));
        document.getElementById('export-company-pdf')?.addEventListener('click', () => this.exportCompanyPDF());
        document.getElementById('edit-company')?.addEventListener('click', () => this.openCompanyEditModal());
        document.getElementById('save-company-memo')?.addEventListener('click', () => this.saveCompanyMemo());

        // 会社詳細ビュー切り替え
        document.querySelectorAll('.view-toggle .toggle-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchCompanyView(btn.dataset.view));
        });

        // 組織図ツールバー
        document.getElementById('zoom-in')?.addEventListener('click', () => this.zoomOrgChart(0.1));
        document.getElementById('zoom-out')?.addEventListener('click', () => this.zoomOrgChart(-0.1));
        document.getElementById('zoom-reset')?.addEventListener('click', () => this.resetOrgChartZoom());
        document.getElementById('add-department')?.addEventListener('click', () => this.openDepartmentModal());
        document.getElementById('edit-relations')?.addEventListener('click', () => this.toggleRelationEditMode());

        // 人物関連
        document.getElementById('person-search')?.addEventListener('input', (e) => this.filterPersons(e.target.value));
        document.getElementById('person-filter')?.addEventListener('change', (e) => this.filterPersonsByType(e.target.value));
        document.getElementById('back-from-person')?.addEventListener('click', () => this.navigateTo('persons'));
        document.getElementById('edit-person')?.addEventListener('click', () => this.editPerson());
        document.getElementById('delete-person')?.addEventListener('click', () => this.deletePerson());
        document.getElementById('save-person-memo')?.addEventListener('click', () => this.savePersonMemo());
        document.getElementById('add-relation')?.addEventListener('click', () => this.openRelationModal());

        // 検索
        document.getElementById('search-btn')?.addEventListener('click', () => this.performSearch());
        document.getElementById('main-search')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.performSearch();
        });

        // モーダル
        document.getElementById('close-company-modal')?.addEventListener('click', () => this.closeModal('company-edit-modal'));
        document.getElementById('cancel-company-edit')?.addEventListener('click', () => this.closeModal('company-edit-modal'));
        document.getElementById('save-company-edit')?.addEventListener('click', () => this.saveCompanyEdit());

        document.getElementById('close-relation-modal')?.addEventListener('click', () => this.closeModal('relation-modal'));
        document.getElementById('cancel-relation')?.addEventListener('click', () => this.closeModal('relation-modal'));
        document.getElementById('save-relation')?.addEventListener('click', () => this.saveRelation());

        document.getElementById('close-department-modal')?.addEventListener('click', () => this.closeModal('department-modal'));
        document.getElementById('cancel-department')?.addEventListener('click', () => this.closeModal('department-modal'));
        document.getElementById('save-department')?.addEventListener('click', () => this.saveDepartment());
    }

    // ===== ナビゲーション =====
    navigateTo(screen) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

        const screenEl = document.getElementById(`${screen}-screen`);
        const navEl = document.querySelector(`[data-screen="${screen}"]`);

        if (screenEl) screenEl.classList.add('active');
        if (navEl) navEl.classList.add('active');

        this.currentScreen = screen;

        // 画面ごとの初期化
        switch (screen) {
            case 'home':
                this.renderHomeScreen();
                break;
            case 'companies':
                this.renderCompaniesScreen();
                break;
            case 'persons':
                this.renderPersonsScreen();
                break;
            case 'search':
                this.initSearchScreen();
                break;
        }
    }

    // ===== 統計更新 =====
    updateStats() {
        document.getElementById('total-cards').textContent = this.store.businessCards.length;
        document.getElementById('total-companies').textContent = this.store.companies.length;
        document.getElementById('total-persons').textContent = this.store.persons.length;
    }

    // ===== ホーム画面 =====
    renderHomeScreen() {
        // 最近追加した名刺
        const recentCards = document.getElementById('recent-cards');
        const recentPersons = this.store.persons
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);

        if (recentPersons.length === 0) {
            recentCards.innerHTML = '<p class="empty-state">名刺がまだ登録されていません</p>';
        } else {
            recentCards.innerHTML = recentPersons.map(p => {
                const employment = this.store.employments.find(e => e.personId === p.id);
                const company = employment ? this.store.companies.find(c => c.id === employment.companyId) : null;
                return `
                    <div class="recent-card-item" data-person-id="${p.id}">
                        <div class="person-avatar">${p.nameKanji?.charAt(0) || '?'}</div>
                        <div>
                            <div style="font-weight: 600;">${p.nameKanji || '名前なし'}</div>
                            <div style="font-size: 0.85rem; color: var(--text-secondary);">
                                ${company?.nameOfficial || ''} ${employment?.title || ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');

            recentCards.querySelectorAll('.recent-card-item').forEach(item => {
                item.addEventListener('click', () => this.showPersonDetail(item.dataset.personId));
            });
        }

        // よく見る会社
        const frequentCompanies = document.getElementById('frequent-companies');
        const companies = this.store.companies.slice(0, 5);

        if (companies.length === 0) {
            frequentCompanies.innerHTML = '<p class="empty-state">会社がまだ登録されていません</p>';
        } else {
            frequentCompanies.innerHTML = companies.map(c => {
                const employeeCount = this.store.employments.filter(e => e.companyId === c.id && !e.endDate).length;
                return `
                    <div class="company-item-small" data-company-id="${c.id}">
                        <div class="company-icon">🏢</div>
                        <div>
                            <div style="font-weight: 600;">${c.nameOfficial}</div>
                            <div style="font-size: 0.85rem; color: var(--text-secondary);">${employeeCount}名</div>
                        </div>
                    </div>
                `;
            }).join('');

            frequentCompanies.querySelectorAll('.company-item-small').forEach(item => {
                item.addEventListener('click', () => this.showCompanyDetail(item.dataset.companyId));
            });
        }

        // 要確認タスク
        const pendingTasks = document.getElementById('pending-tasks');
        const lowConfidenceCards = this.store.businessCards.filter(c =>
            c.confidence && Object.values(c.confidence).some(v => v < 0.8)
        );

        if (lowConfidenceCards.length === 0) {
            pendingTasks.innerHTML = '<p class="empty-state">未確認タスクはありません</p>';
        } else {
            pendingTasks.innerHTML = `
                <div class="task-item">
                    <span>確認が必要な名刺: ${lowConfidenceCards.length}件</span>
                </div>
            `;
        }
    }

    // ===== 名刺取り込み =====
    handleFiles(files) {
        Array.from(files).forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.captureQueue.push({
                        id: Date.now().toString(),
                        imageData: e.target.result,
                        status: 'pending'
                    });
                    this.updateQueueDisplay();
                    this.showPreview(e.target.result);
                };
                reader.readAsDataURL(file);
            }
        });
    }

    showPreview(imageData) {
        const uploadZone = document.getElementById('upload-zone');
        const preview = document.getElementById('capture-preview');
        const previewImage = document.getElementById('preview-image');

        uploadZone.style.display = 'none';
        preview.style.display = 'block';
        previewImage.src = imageData;
    }

    cancelCapture() {
        const uploadZone = document.getElementById('upload-zone');
        const preview = document.getElementById('capture-preview');

        uploadZone.style.display = 'block';
        preview.style.display = 'none';
        this.captureQueue = this.captureQueue.filter(q => q.status !== 'pending');
        this.updateQueueDisplay();
    }

    async processCapture() {
        const pendingItem = this.captureQueue.find(q => q.status === 'pending');
        if (!pendingItem) return;

        pendingItem.status = 'processing';
        this.updateQueueDisplay();

        try {
            const result = await this.ocr.processImage(pendingItem.imageData);
            pendingItem.status = 'done';
            pendingItem.result = result;
            this.updateQueueDisplay();

            // 編集画面に遷移
            this.editingCard = {
                imageData: pendingItem.imageData,
                ...result.extractedFields,
                confidence: result.confidence
            };
            this.editingTags = [];
            this.showEditScreen();
        } catch (error) {
            console.error('OCR処理エラー:', error);
            pendingItem.status = 'error';
            this.updateQueueDisplay();
        }
    }

    updateQueueDisplay() {
        const queueList = document.getElementById('queue-list');
        if (!queueList) return;

        if (this.captureQueue.length === 0) {
            queueList.innerHTML = '<p class="empty-state">処理待ちの名刺はありません</p>';
            return;
        }

        queueList.innerHTML = this.captureQueue.map(item => `
            <div class="queue-item">
                <img src="${item.imageData}" class="queue-item-thumb" alt="名刺">
                <span class="queue-item-status ${item.status}">
                    ${item.status === 'pending' ? '待機中' :
                      item.status === 'processing' ? '処理中...' :
                      item.status === 'done' ? '完了' : 'エラー'}
                </span>
            </div>
        `).join('');
    }

    // ===== 名刺編集画面 =====
    showEditScreen() {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('edit-screen').classList.add('active');

        const card = this.editingCard;

        document.getElementById('edit-original-image').src = card.imageData;
        document.getElementById('name-kanji').value = card.nameKanji || '';
        document.getElementById('name-kana').value = card.nameKana || '';
        document.getElementById('name-en').value = card.nameEn || '';
        document.getElementById('company-name').value = card.company || '';
        document.getElementById('department').value = card.department || '';
        document.getElementById('title').value = card.title || '';
        document.getElementById('email').value = card.email || '';
        document.getElementById('phone-main').value = card.phoneMain || '';
        document.getElementById('phone-direct').value = card.phoneDirect || '';
        document.getElementById('phone-mobile').value = card.phoneMobile || '';
        document.getElementById('address').value = card.address || '';
        document.getElementById('website').value = card.website || '';
        document.getElementById('memo').value = '';

        // 信頼度バッジ
        this.updateConfidenceBadge('conf-name', card.confidence?.name);
        this.updateConfidenceBadge('conf-company', card.confidence?.company);
        this.updateConfidenceBadge('conf-title', card.confidence?.title);

        // 類似会社の提案
        const similarCompanies = this.store.findSimilarCompanies(card.company);
        const suggestionEl = document.getElementById('company-suggestion');
        const suggestionList = document.getElementById('company-suggestion-list');

        if (similarCompanies.length > 0) {
            suggestionEl.style.display = 'block';
            suggestionList.innerHTML = similarCompanies.map(c => `
                <div class="suggestion-item">
                    <span>${c.nameOfficial}</span>
                    <button class="btn" onclick="app.selectCompanySuggestion('${c.id}')">選択</button>
                </div>
            `).join('');
        } else {
            suggestionEl.style.display = 'none';
        }

        // 重複チェック
        this.checkDuplicates();

        // タグをリセット
        this.editingTags = [];
        this.renderTags();
    }

    updateConfidenceBadge(elementId, confidence) {
        const badge = document.getElementById(elementId);
        if (!badge || confidence === undefined) return;

        let level, text;
        if (confidence >= 0.9) {
            level = 'high';
            text = '高信頼';
        } else if (confidence >= 0.7) {
            level = 'medium';
            text = '要確認';
        } else {
            level = 'low';
            text = '低信頼';
        }

        badge.className = `confidence-badge ${level}`;
        badge.textContent = text;
    }

    selectCompanySuggestion(companyId) {
        const company = this.store.companies.find(c => c.id === companyId);
        if (company) {
            document.getElementById('company-name').value = company.nameOfficial;
            document.getElementById('company-suggestion').style.display = 'none';
        }
    }

    checkDuplicates() {
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone-mobile').value || document.getElementById('phone-direct').value;
        const name = document.getElementById('name-kanji').value;
        const companyName = document.getElementById('company-name').value;

        const company = this.store.findCompanyByName(companyName);
        const duplicates = this.store.findDuplicatePerson(email, phone, name, company?.id);

        const warningEl = document.getElementById('duplicate-warning');
        const listEl = document.getElementById('duplicate-list');

        if (duplicates.length > 0) {
            warningEl.style.display = 'block';
            listEl.innerHTML = duplicates.map(p => {
                const emp = this.store.employments.find(e => e.personId === p.id);
                const comp = emp ? this.store.companies.find(c => c.id === emp.companyId) : null;
                return `
                    <div class="duplicate-item">
                        ${p.nameKanji} - ${comp?.nameOfficial || ''} ${emp?.title || ''}
                    </div>
                `;
            }).join('');
        } else {
            warningEl.style.display = 'none';
        }
    }

    addTag(tagName) {
        if (tagName && !this.editingTags.includes(tagName)) {
            this.editingTags.push(tagName);
            this.renderTags();
        }
    }

    removeTag(tagName) {
        this.editingTags = this.editingTags.filter(t => t !== tagName);
        this.renderTags();
    }

    renderTags() {
        const tagsListEl = document.getElementById('tags-list');
        if (!tagsListEl) return;

        tagsListEl.innerHTML = this.editingTags.map(tag => `
            <span class="tag">
                ${tag}
                <button class="tag-remove" onclick="app.removeTag('${tag}')">&times;</button>
            </span>
        `).join('');
    }

    saveCard() {
        const companyName = document.getElementById('company-name').value;

        // 会社を取得または作成
        let company = this.store.findCompanyByName(companyName);
        if (!company && companyName) {
            company = this.store.addCompany({
                nameOfficial: companyName,
                nameAliases: [],
                domains: this.extractDomain(document.getElementById('email').value),
                notes: '',
                tags: []
            });
        }

        // 人物を作成
        const person = this.store.addPerson({
            nameKanji: document.getElementById('name-kanji').value,
            nameKana: document.getElementById('name-kana').value,
            nameEn: document.getElementById('name-en').value,
            emails: [document.getElementById('email').value].filter(Boolean),
            phones: [
                document.getElementById('phone-main').value,
                document.getElementById('phone-direct').value,
                document.getElementById('phone-mobile').value
            ].filter(Boolean),
            notes: document.getElementById('memo').value,
            tags: [...this.editingTags]
        });

        // 名刺データを保存
        this.store.addBusinessCard({
            imageUri: this.editingCard.imageData,
            extractedFields: this.editingCard,
            verifiedFields: {
                nameKanji: document.getElementById('name-kanji').value,
                company: companyName,
                department: document.getElementById('department').value,
                title: document.getElementById('title').value
            },
            confidence: this.editingCard.confidence,
            personId: person.id
        });

        // 雇用関係を作成
        if (company) {
            this.store.addEmployment({
                personId: person.id,
                companyId: company.id,
                department: document.getElementById('department').value,
                title: document.getElementById('title').value,
                confidence: 1.0
            });
        }

        this.updateStats();
        this.captureQueue = this.captureQueue.filter(q => q.status !== 'done');

        // キャプチャ画面に戻る
        const uploadZone = document.getElementById('upload-zone');
        const preview = document.getElementById('capture-preview');
        uploadZone.style.display = 'block';
        preview.style.display = 'none';

        this.navigateTo('capture');
        alert('名刺を保存しました');
    }

    extractDomain(email) {
        if (!email) return [];
        const match = email.match(/@(.+)$/);
        return match ? [match[1]] : [];
    }

    // ===== 会社一覧 =====
    renderCompaniesScreen() {
        const grid = document.getElementById('companies-grid');

        if (this.store.companies.length === 0) {
            grid.innerHTML = '<p class="empty-state">会社がまだ登録されていません</p>';
            return;
        }

        grid.innerHTML = this.store.companies.map(company => {
            const employeeCount = this.store.employments.filter(e => e.companyId === company.id && !e.endDate).length;
            return `
                <div class="company-card" data-company-id="${company.id}">
                    <div class="company-card-header">
                        <div class="company-icon">🏢</div>
                        <div>
                            <div class="company-card-name">${company.nameOfficial}</div>
                            <div class="company-card-domain">${company.domains?.[0] || ''}</div>
                        </div>
                    </div>
                    <div class="company-card-stats">
                        <span>👥 ${employeeCount}名</span>
                    </div>
                </div>
            `;
        }).join('');

        grid.querySelectorAll('.company-card').forEach(card => {
            card.addEventListener('click', () => this.showCompanyDetail(card.dataset.companyId));
        });
    }

    filterCompanies(query) {
        const cards = document.querySelectorAll('.company-card');
        const normalizedQuery = query.toLowerCase();

        cards.forEach(card => {
            const name = card.querySelector('.company-card-name').textContent.toLowerCase();
            card.style.display = name.includes(normalizedQuery) ? 'block' : 'none';
        });
    }

    // ===== 会社詳細 =====
    showCompanyDetail(companyId) {
        this.currentCompanyId = companyId;
        const company = this.store.companies.find(c => c.id === companyId);
        if (!company) return;

        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('company-detail-screen').classList.add('active');

        document.getElementById('company-detail-name').textContent = company.nameOfficial;

        // 会社情報
        const infoGrid = document.getElementById('company-info-grid');
        infoGrid.innerHTML = `
            <div class="info-row">
                <span class="info-label">ドメイン</span>
                <span>${company.domains?.[0] || '-'}</span>
            </div>
            <div class="info-row">
                <span class="info-label">業種</span>
                <span>${company.industry || '-'}</span>
            </div>
            <div class="info-row">
                <span class="info-label">所在地</span>
                <span>${company.address || '-'}</span>
            </div>
        `;

        // メモ
        document.getElementById('company-memo-input').value = company.notes || '';

        // タグ
        const tagsList = document.getElementById('company-tags-list');
        tagsList.innerHTML = (company.tags || []).map(tag => `
            <span class="tag">${tag}</span>
        `).join('') || '<span class="empty-state">タグなし</span>';

        // 組織図を描画
        this.renderOrgChart(companyId);

        // 人物一覧を描画
        this.renderCompanyPersonsList(companyId);
    }

    switchCompanyView(view) {
        document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`[data-view="${view}"]`).classList.add('active');

        document.getElementById('orgchart-view').style.display = view === 'orgchart' ? 'block' : 'none';
        document.getElementById('persons-list-view').style.display = view === 'list' ? 'block' : 'none';
    }

    // ===== 組織図 =====
    renderOrgChart(companyId) {
        const container = document.getElementById('orgchart-container');
        const employments = this.store.getEmploymentsByCompany(companyId);

        if (employments.length === 0) {
            container.innerHTML = '<p class="empty-state">この会社にはまだ人物が登録されていません</p>';
            return;
        }

        // 役職でソートして階層を作成
        const sortedEmployments = employments.map(emp => {
            const person = this.store.persons.find(p => p.id === emp.personId);
            return { ...emp, person, rank: this.ocr.getTitleRank(emp.title) };
        }).sort((a, b) => b.rank - a.rank);

        // 部署でグループ化
        const departments = {};
        sortedEmployments.forEach(emp => {
            const dept = emp.department || '未分類';
            if (!departments[dept]) departments[dept] = [];
            departments[dept].push(emp);
        });

        // 組織図を構築
        let html = '';

        // トップレベル（役職ランク7以上）の人物
        const topLevel = sortedEmployments.filter(e => e.rank >= 7);
        if (topLevel.length > 0) {
            html += `<div class="org-level">`;
            topLevel.forEach(emp => {
                html += this.createOrgNode(emp);
            });
            html += `</div>`;
        }

        // 部署ごとに表示
        html += `<div class="org-level" style="flex-wrap: wrap;">`;
        Object.entries(departments).forEach(([deptName, members]) => {
            const deptMembers = members.filter(m => m.rank < 7);
            if (deptMembers.length === 0) return;

            html += `
                <div class="org-department">
                    <div class="org-department-name">${deptName}</div>
                    <div class="org-department-members">
                        ${deptMembers.map(emp => this.createOrgNode(emp, true)).join('')}
                    </div>
                </div>
            `;
        });
        html += `</div>`;

        container.innerHTML = html;

        // クリックイベント
        container.querySelectorAll('.org-node').forEach(node => {
            node.addEventListener('click', () => this.showPersonDetail(node.dataset.personId));
        });
    }

    createOrgNode(employment, small = false) {
        const person = employment.person;
        const relation = this.store.orgRelations.find(r =>
            r.companyId === this.currentCompanyId &&
            (r.fromPersonId === person.id || r.toPersonId === person.id)
        );
        const isConfirmed = relation?.userFixed || false;

        return `
            <div class="org-node ${isConfirmed ? 'confirmed' : 'estimated'}"
                 data-person-id="${person.id}"
                 ${small ? 'style="min-width: 150px; padding: 10px;"' : ''}>
                <div class="org-node-title">${employment.title || '役職不明'}</div>
                <div class="org-node-name">${person.nameKanji || '名前不明'}</div>
                ${!small ? `<div class="org-node-dept">${employment.department || ''}</div>` : ''}
            </div>
        `;
    }

    zoomOrgChart(delta) {
        this.zoomLevel = Math.max(0.5, Math.min(2, this.zoomLevel + delta));
        const container = document.getElementById('orgchart-container');
        container.style.transform = `scale(${this.zoomLevel})`;
        container.style.transformOrigin = 'top center';
    }

    resetOrgChartZoom() {
        this.zoomLevel = 1;
        const container = document.getElementById('orgchart-container');
        container.style.transform = 'scale(1)';
    }

    renderCompanyPersonsList(companyId) {
        const container = document.getElementById('persons-by-dept');
        const employments = this.store.getEmploymentsByCompany(companyId);

        if (employments.length === 0) {
            container.innerHTML = '<p class="empty-state">この会社にはまだ人物が登録されていません</p>';
            return;
        }

        // 部署でグループ化
        const departments = {};
        employments.forEach(emp => {
            const dept = emp.department || '未分類';
            if (!departments[dept]) departments[dept] = [];
            const person = this.store.persons.find(p => p.id === emp.personId);
            departments[dept].push({ ...emp, person });
        });

        container.innerHTML = Object.entries(departments).map(([deptName, members]) => `
            <div class="dept-section">
                <div class="dept-section-header">${deptName}</div>
                <div class="dept-person-list">
                    ${members.map(emp => `
                        <div class="dept-person-item" data-person-id="${emp.personId}">
                            <div class="person-avatar">${emp.person?.nameKanji?.charAt(0) || '?'}</div>
                            <div>
                                <div style="font-weight: 600;">${emp.person?.nameKanji || '名前不明'}</div>
                                <div style="font-size: 0.85rem; color: var(--text-secondary);">${emp.title || ''}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');

        container.querySelectorAll('.dept-person-item').forEach(item => {
            item.addEventListener('click', () => this.showPersonDetail(item.dataset.personId));
        });
    }

    saveCompanyMemo() {
        const company = this.store.companies.find(c => c.id === this.currentCompanyId);
        if (company) {
            company.notes = document.getElementById('company-memo-input').value;
            company.updatedAt = new Date().toISOString();
            this.store.save();
            alert('メモを保存しました');
        }
    }

    openCompanyEditModal() {
        const company = this.store.companies.find(c => c.id === this.currentCompanyId);
        if (!company) return;

        document.getElementById('edit-company-name').value = company.nameOfficial;
        document.getElementById('edit-company-aliases').value = (company.nameAliases || []).join(', ');
        document.getElementById('edit-company-domain').value = (company.domains || [])[0] || '';
        document.getElementById('edit-company-industry').value = company.industry || '';
        document.getElementById('edit-company-address').value = company.address || '';

        document.getElementById('company-edit-modal').classList.add('active');
    }

    saveCompanyEdit() {
        const company = this.store.companies.find(c => c.id === this.currentCompanyId);
        if (!company) return;

        company.nameOfficial = document.getElementById('edit-company-name').value;
        company.nameAliases = document.getElementById('edit-company-aliases').value
            .split(',').map(s => s.trim()).filter(Boolean);
        company.domains = [document.getElementById('edit-company-domain').value].filter(Boolean);
        company.industry = document.getElementById('edit-company-industry').value;
        company.address = document.getElementById('edit-company-address').value;
        company.updatedAt = new Date().toISOString();

        this.store.save();
        this.closeModal('company-edit-modal');
        this.showCompanyDetail(this.currentCompanyId);
    }

    // ===== PDF出力 =====
    async exportCompanyPDF() {
        const company = this.store.companies.find(c => c.id === this.currentCompanyId);
        if (!company) return;

        const employments = this.store.getEmploymentsByCompany(this.currentCompanyId);

        // jsPDFを使用
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // フォント設定（日本語対応のため簡易的な処理）
        doc.setFont('helvetica');

        // タイトル
        doc.setFontSize(20);
        doc.text(company.nameOfficial, 20, 20);

        doc.setFontSize(12);
        let y = 40;

        // 会社情報
        doc.text(`Domain: ${company.domains?.[0] || '-'}`, 20, y);
        y += 10;

        // 人物一覧
        doc.setFontSize(14);
        doc.text('Members:', 20, y);
        y += 10;

        doc.setFontSize(10);
        employments.forEach(emp => {
            const person = this.store.persons.find(p => p.id === emp.personId);
            if (person && y < 280) {
                doc.text(`- ${person.nameKanji || 'Unknown'} / ${emp.title || ''} / ${emp.department || ''}`, 25, y);
                y += 7;
            }
        });

        // 保存
        doc.save(`${company.nameOfficial}_org_chart.pdf`);
    }

    // ===== 人物一覧 =====
    renderPersonsScreen() {
        const grid = document.getElementById('persons-grid');

        if (this.store.persons.length === 0) {
            grid.innerHTML = '<p class="empty-state">人物がまだ登録されていません</p>';
            return;
        }

        grid.innerHTML = this.store.persons.map(person => {
            const employment = this.store.employments.find(e => e.personId === person.id);
            const company = employment ? this.store.companies.find(c => c.id === employment.companyId) : null;

            return `
                <div class="person-card" data-person-id="${person.id}">
                    <div class="person-card-header">
                        <div class="person-avatar">${person.nameKanji?.charAt(0) || '?'}</div>
                        <div>
                            <div class="person-card-name">${person.nameKanji || '名前不明'}</div>
                            <div class="person-card-company">${company?.nameOfficial || ''}</div>
                        </div>
                    </div>
                    <div class="person-card-info">
                        <div>${employment?.department || ''} ${employment?.title || ''}</div>
                        <div>${person.emails?.[0] || ''}</div>
                    </div>
                    ${person.tags?.length > 0 ? `
                        <div class="person-card-tags">
                            ${person.tags.slice(0, 3).map(t => `<span class="tag">${t}</span>`).join('')}
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');

        grid.querySelectorAll('.person-card').forEach(card => {
            card.addEventListener('click', () => this.showPersonDetail(card.dataset.personId));
        });
    }

    filterPersons(query) {
        const cards = document.querySelectorAll('.person-card');
        const normalizedQuery = query.toLowerCase();

        cards.forEach(card => {
            const name = card.querySelector('.person-card-name').textContent.toLowerCase();
            const company = card.querySelector('.person-card-company').textContent.toLowerCase();
            card.style.display = (name.includes(normalizedQuery) || company.includes(normalizedQuery)) ? 'block' : 'none';
        });
    }

    filterPersonsByType(type) {
        // フィルター実装（将来拡張用）
        this.renderPersonsScreen();
    }

    // ===== 人物詳細 =====
    showPersonDetail(personId) {
        this.currentPersonId = personId;
        const person = this.store.persons.find(p => p.id === personId);
        if (!person) return;

        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('person-detail-screen').classList.add('active');

        document.getElementById('person-detail-name').textContent = person.nameKanji || '名前不明';

        // 名刺画像
        const card = this.store.businessCards.find(c => c.personId === personId);
        const imgEl = document.getElementById('person-card-img');
        if (card?.imageUri) {
            imgEl.src = card.imageUri;
            imgEl.style.display = 'block';
        } else {
            imgEl.style.display = 'none';
        }

        // 基本情報
        const employment = this.store.employments.find(e => e.personId === personId);
        const company = employment ? this.store.companies.find(c => c.id === employment.companyId) : null;

        const basicInfo = document.getElementById('person-basic-info');
        basicInfo.innerHTML = `
            <div><strong>会社:</strong> ${company?.nameOfficial || '-'}</div>
            <div><strong>部署:</strong> ${employment?.department || '-'}</div>
            <div><strong>役職:</strong> ${employment?.title || '-'}</div>
            <div><strong>メール:</strong> ${person.emails?.join(', ') || '-'}</div>
            <div><strong>電話:</strong> ${person.phones?.join(', ') || '-'}</div>
        `;

        // 履歴
        const historyEl = document.getElementById('person-history');
        const employments = this.store.getEmploymentsByPerson(personId);
        historyEl.innerHTML = employments.length > 0
            ? employments.map(emp => {
                const comp = this.store.companies.find(c => c.id === emp.companyId);
                return `
                    <div class="history-item">
                        <div class="history-date">${new Date(emp.startDate).toLocaleDateString('ja-JP')}</div>
                        <div class="history-content">
                            ${comp?.nameOfficial || ''} ${emp.department || ''} ${emp.title || ''}
                        </div>
                    </div>
                `;
            }).join('')
            : '<p class="empty-state">履歴なし</p>';

        // メモ
        document.getElementById('person-memo-input').value = person.notes || '';

        // タグ
        this.renderPersonTags();

        // 関係
        this.renderPersonRelations();
    }

    renderPersonTags() {
        const person = this.store.persons.find(p => p.id === this.currentPersonId);
        const tagsList = document.getElementById('person-tags-list');
        tagsList.innerHTML = (person?.tags || []).map(tag => `
            <span class="tag">${tag}<button class="tag-remove" onclick="app.removePersonTag('${tag}')">&times;</button></span>
        `).join('') || '';

        // タグ追加イベント
        const tagInput = document.getElementById('person-tag-input');
        tagInput.onkeypress = (e) => {
            if (e.key === 'Enter' && tagInput.value) {
                this.addPersonTag(tagInput.value);
                tagInput.value = '';
            }
        };
    }

    addPersonTag(tag) {
        const person = this.store.persons.find(p => p.id === this.currentPersonId);
        if (person) {
            if (!person.tags) person.tags = [];
            if (!person.tags.includes(tag)) {
                person.tags.push(tag);
                this.store.save();
                this.renderPersonTags();
            }
        }
    }

    removePersonTag(tag) {
        const person = this.store.persons.find(p => p.id === this.currentPersonId);
        if (person && person.tags) {
            person.tags = person.tags.filter(t => t !== tag);
            this.store.save();
            this.renderPersonTags();
        }
    }

    renderPersonRelations() {
        const relations = this.store.getRelationsByPerson(this.currentPersonId);
        const listEl = document.getElementById('person-relations');

        const relationTypeLabels = {
            superior: '上長',
            subordinate: '部下',
            colleague: '同僚',
            project: 'プロジェクト関係',
            introducer: '紹介者',
            contact: '窓口'
        };

        if (relations.length === 0) {
            listEl.innerHTML = '<p class="empty-state">関係が設定されていません</p>';
            return;
        }

        listEl.innerHTML = relations.map(rel => {
            const otherId = rel.fromPersonId === this.currentPersonId ? rel.toPersonId : rel.fromPersonId;
            const other = this.store.persons.find(p => p.id === otherId);
            return `
                <div class="relation-item">
                    <div>
                        <span class="relation-type">${relationTypeLabels[rel.type] || rel.type}</span>
                        <span style="margin-left: 8px;">${other?.nameKanji || '不明'}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    savePersonMemo() {
        const person = this.store.persons.find(p => p.id === this.currentPersonId);
        if (person) {
            person.notes = document.getElementById('person-memo-input').value;
            person.updatedAt = new Date().toISOString();
            this.store.save();
            alert('メモを保存しました');
        }
    }

    editPerson() {
        // 人物編集機能（将来実装）
        alert('編集機能は今後実装予定です');
    }

    deletePerson() {
        if (!confirm('この人物を削除しますか？')) return;

        const personId = this.currentPersonId;
        this.store.persons = this.store.persons.filter(p => p.id !== personId);
        this.store.employments = this.store.employments.filter(e => e.personId !== personId);
        this.store.orgRelations = this.store.orgRelations.filter(r =>
            r.fromPersonId !== personId && r.toPersonId !== personId
        );
        this.store.businessCards = this.store.businessCards.filter(c => c.personId !== personId);
        this.store.save();

        this.updateStats();
        this.navigateTo('persons');
    }

    openRelationModal() {
        const employment = this.store.employments.find(e => e.personId === this.currentPersonId);
        if (!employment) {
            alert('関係を追加するには、まず会社への所属が必要です');
            return;
        }

        const companyEmployments = this.store.getEmploymentsByCompany(employment.companyId);
        const targetSelect = document.getElementById('relation-target');

        targetSelect.innerHTML = companyEmployments
            .filter(e => e.personId !== this.currentPersonId)
            .map(e => {
                const person = this.store.persons.find(p => p.id === e.personId);
                return `<option value="${e.personId}">${person?.nameKanji || '不明'}</option>`;
            }).join('');

        if (targetSelect.options.length === 0) {
            alert('関係を追加できる他の人物がいません');
            return;
        }

        document.getElementById('relation-modal').classList.add('active');
    }

    saveRelation() {
        const targetId = document.getElementById('relation-target').value;
        const type = document.getElementById('relation-type').value;
        const memo = document.getElementById('relation-memo').value;

        const employment = this.store.employments.find(e => e.personId === this.currentPersonId);

        this.store.addOrgRelation({
            companyId: employment.companyId,
            fromPersonId: this.currentPersonId,
            toPersonId: targetId,
            type: type,
            memo: memo,
            confidence: 1.0,
            userFixed: true
        });

        this.closeModal('relation-modal');
        this.renderPersonRelations();
    }

    // ===== 検索 =====
    initSearchScreen() {
        // 会社フィルター
        const companySelect = document.getElementById('filter-company');
        companySelect.innerHTML = '<option value="">すべて</option>' +
            this.store.companies.map(c => `<option value="${c.id}">${c.nameOfficial}</option>`).join('');

        // タグフィルター
        const allTags = new Set();
        this.store.persons.forEach(p => (p.tags || []).forEach(t => allTags.add(t)));

        const tagSelect = document.getElementById('filter-tag');
        tagSelect.innerHTML = '<option value="">すべて</option>' +
            Array.from(allTags).map(t => `<option value="${t}">${t}</option>`).join('');
    }

    performSearch() {
        const query = document.getElementById('main-search').value.toLowerCase();
        const companyFilter = document.getElementById('filter-company').value;
        const tagFilter = document.getElementById('filter-tag').value;
        const dateFrom = document.getElementById('filter-date-from').value;
        const dateTo = document.getElementById('filter-date-to').value;

        let results = this.store.persons.filter(person => {
            // テキスト検索
            if (query) {
                const searchFields = [
                    person.nameKanji,
                    person.nameKana,
                    person.nameEn,
                    person.notes,
                    ...(person.tags || [])
                ].filter(Boolean).join(' ').toLowerCase();

                if (!searchFields.includes(query)) return false;
            }

            // 会社フィルター
            if (companyFilter) {
                const employment = this.store.employments.find(e => e.personId === person.id);
                if (!employment || employment.companyId !== companyFilter) return false;
            }

            // タグフィルター
            if (tagFilter) {
                if (!person.tags || !person.tags.includes(tagFilter)) return false;
            }

            // 日付フィルター
            if (dateFrom) {
                if (new Date(person.createdAt) < new Date(dateFrom)) return false;
            }
            if (dateTo) {
                if (new Date(person.createdAt) > new Date(dateTo)) return false;
            }

            return true;
        });

        this.renderSearchResults(results);
    }

    renderSearchResults(results) {
        const container = document.getElementById('search-results');

        if (results.length === 0) {
            container.innerHTML = '<p class="search-placeholder">検索結果がありません</p>';
            return;
        }

        container.innerHTML = results.map(person => {
            const employment = this.store.employments.find(e => e.personId === person.id);
            const company = employment ? this.store.companies.find(c => c.id === employment.companyId) : null;

            return `
                <div class="search-result-item" data-person-id="${person.id}">
                    <div class="result-avatar">${person.nameKanji?.charAt(0) || '?'}</div>
                    <div class="result-info">
                        <div class="result-name">${person.nameKanji || '名前不明'}</div>
                        <div class="result-detail">
                            ${company?.nameOfficial || ''} ${employment?.department || ''} ${employment?.title || ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        container.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', () => this.showPersonDetail(item.dataset.personId));
        });
    }

    // ===== 部署モーダル =====
    openDepartmentModal() {
        document.getElementById('department-modal').classList.add('active');
    }

    saveDepartment() {
        const deptName = document.getElementById('new-department-name').value;
        if (!deptName) return;

        // 部署は雇用データで管理されるため、単独での追加は現在サポートしていない
        alert('部署の追加は、人物を登録する際に自動的に行われます');
        this.closeModal('department-modal');
    }

    toggleRelationEditMode() {
        alert('関係編集モードは今後実装予定です。ドラッグ&ドロップでの配置変更が可能になります。');
    }

    // ===== モーダル共通 =====
    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }
}

// ===== アプリ起動 =====
const app = new BusinessCardApp();
