// ════════════════════════════════════════════════════════════════
// 1. 単語カード & クイズ（既存機能）
// ════════════════════════════════════════════════════════════════

const vocabulary = [
    { english: "apple", japanese: "りんご" },
    { english: "book", japanese: "本" },
    { english: "cat", japanese: "猫" },
    { english: "dog", japanese: "犬" },
    { english: "elephant", japanese: "象" },
    { english: "flower", japanese: "花" },
    { english: "garden", japanese: "庭" },
    { english: "house", japanese: "家" },
    { english: "island", japanese: "島" },
    { english: "juice", japanese: "ジュース" },
    { english: "kitchen", japanese: "台所" },
    { english: "library", japanese: "図書館" },
    { english: "mountain", japanese: "山" },
    { english: "notebook", japanese: "ノート" },
    { english: "ocean", japanese: "海" },
    { english: "piano", japanese: "ピアノ" },
    { english: "question", japanese: "質問" },
    { english: "rainbow", japanese: "虹" },
    { english: "school", japanese: "学校" },
    { english: "tree", japanese: "木" },
    { english: "umbrella", japanese: "傘" },
    { english: "village", japanese: "村" },
    { english: "window", japanese: "窓" },
    { english: "yesterday", japanese: "昨日" },
    { english: "beautiful", japanese: "美しい" },
    { english: "difficult", japanese: "難しい" },
    { english: "important", japanese: "重要な" },
    { english: "delicious", japanese: "おいしい" },
    { english: "friend", japanese: "友達" },
    { english: "happy", japanese: "幸せな" }
];

let currentIndex = 0;
let learnedWords = new Set();
let quizScore = 0;
let quizQuestions = [];
let currentQuizIndex = 0;

const flashcard = document.getElementById('flashcard');
const wordEnglish = document.getElementById('word-english');
const wordJapanese = document.getElementById('word-japanese');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const knowBtn = document.getElementById('know-btn');
const flashcardProgress = document.getElementById('flashcard-progress');
const flashcardProgressText = document.getElementById('flashcard-progress-text');
const learnedCount = document.getElementById('learned-count');
const navBtns = document.querySelectorAll('.nav-btn');
const modeSections = document.querySelectorAll('.mode-section');

const quizWord = document.getElementById('quiz-word');
const quizOptions = document.getElementById('quiz-options');
const scoreElement = document.getElementById('score');
const totalQuestionsElement = document.getElementById('total-questions');
const quizResult = document.getElementById('quiz-result');
const resultTitle = document.getElementById('result-title');
const resultMessage = document.getElementById('result-message');
const restartQuizBtn = document.getElementById('restart-quiz');
const quizCard = document.querySelector('.quiz-card');

function loadLearnedWords() {
    const saved = localStorage.getItem('learnedWords');
    if (saved) {
        learnedWords = new Set(JSON.parse(saved));
        updateLearnedCount();
    }
}

function saveLearnedWords() {
    localStorage.setItem('learnedWords', JSON.stringify([...learnedWords]));
}

function updateFlashcard() {
    const word = vocabulary[currentIndex];
    wordEnglish.textContent = word.english;
    wordJapanese.textContent = word.japanese;
    flashcard.classList.remove('flipped');
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === vocabulary.length - 1;
    if (learnedWords.has(word.english)) {
        knowBtn.textContent = '✓ 覚えた';
        knowBtn.style.opacity = '0.7';
    } else {
        knowBtn.textContent = '覚えた!';
        knowBtn.style.opacity = '1';
    }
    updateProgress();
}

function updateProgress() {
    const progress = ((currentIndex + 1) / vocabulary.length) * 100;
    flashcardProgress.style.width = `${progress}%`;
    flashcardProgressText.textContent = `${currentIndex + 1} / ${vocabulary.length}`;
}

function updateLearnedCount() {
    learnedCount.textContent = learnedWords.size;
}

flashcard.addEventListener('click', () => {
    flashcard.classList.toggle('flipped');
});

prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) { currentIndex--; updateFlashcard(); }
});

nextBtn.addEventListener('click', () => {
    if (currentIndex < vocabulary.length - 1) { currentIndex++; updateFlashcard(); }
});

knowBtn.addEventListener('click', () => {
    const word = vocabulary[currentIndex].english;
    if (learnedWords.has(word)) { learnedWords.delete(word); }
    else { learnedWords.add(word); }
    saveLearnedWords();
    updateLearnedCount();
    updateFlashcard();
});

// モード切り替え
navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        navBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        modeSections.forEach(section => {
            section.classList.remove('active');
            if (section.id === `${mode}-mode`) { section.classList.add('active'); }
        });
        if (mode === 'quiz') { startQuiz(); }
        if (mode === 'translation') { initTranslationMode(); }
    });
});

function startQuiz() {
    quizScore = 0;
    currentQuizIndex = 0;
    quizQuestions = shuffleArray([...vocabulary]).slice(0, 10);
    scoreElement.textContent = '0';
    totalQuestionsElement.textContent = quizQuestions.length;
    quizResult.style.display = 'none';
    quizCard.style.display = 'block';
    showQuizQuestion();
}

function showQuizQuestion() {
    if (currentQuizIndex >= quizQuestions.length) { showQuizResult(); return; }
    const question = quizQuestions[currentQuizIndex];
    quizWord.textContent = question.english;
    const wrongAnswers = vocabulary
        .filter(w => w.english !== question.english)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(w => w.japanese);
    const options = shuffleArray([question.japanese, ...wrongAnswers]);
    quizOptions.innerHTML = '';
    options.forEach(option => {
        const button = document.createElement('button');
        button.className = 'quiz-option';
        button.textContent = option;
        button.addEventListener('click', () => handleAnswer(option, question.japanese, button));
        quizOptions.appendChild(button);
    });
}

function handleAnswer(selected, correct, button) {
    const buttons = quizOptions.querySelectorAll('.quiz-option');
    buttons.forEach(btn => btn.disabled = true);
    if (selected === correct) {
        button.classList.add('correct');
        quizScore++;
        scoreElement.textContent = quizScore;
    } else {
        button.classList.add('wrong');
        buttons.forEach(btn => {
            if (btn.textContent === correct) { btn.classList.add('correct'); }
        });
    }
    setTimeout(() => { currentQuizIndex++; showQuizQuestion(); }, 1500);
}

function showQuizResult() {
    quizCard.style.display = 'none';
    quizResult.style.display = 'block';
    const percentage = (quizScore / quizQuestions.length) * 100;
    if (percentage === 100) {
        resultTitle.textContent = 'パーフェクト!';
        resultMessage.textContent = '全問正解です! すばらしい!';
    } else if (percentage >= 80) {
        resultTitle.textContent = '素晴らしい!';
        resultMessage.textContent = `${quizQuestions.length}問中${quizScore}問正解!`;
    } else if (percentage >= 60) {
        resultTitle.textContent = 'よくできました!';
        resultMessage.textContent = `${quizQuestions.length}問中${quizScore}問正解! もう少し!`;
    } else {
        resultTitle.textContent = '頑張りましょう!';
        resultMessage.textContent = `${quizQuestions.length}問中${quizScore}問正解。復習しましょう!`;
    }
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

restartQuizBtn.addEventListener('click', startQuiz);
loadLearnedWords();
updateFlashcard();

// ════════════════════════════════════════════════════════════════
// 2. 口頭英作文モード
// ════════════════════════════════════════════════════════════════

// ─── Grammar tags constant (mirrors scripts/grammarTags.ts) ──
const GRAMMAR_TAGS = [
    "be動詞 現在",
    "一般動詞 現在",
    "三単現",
    "現在進行形",
    "過去形 be動詞",
    "過去形 一般動詞",
    "過去進行形",
    "未来 will / be going to",
    "現在完了 経験",
    "現在完了 完了",
    "現在完了 継続",
    "助動詞 can / may / must / should / have to",
    "命令文",
    "There is / There are",
    "疑問文 Yes/No",
    "疑問詞 what / who / when / where / why / how",
    "前置詞 in/on/at/for/from/to/with/by/into/over/under など",
    "代名詞 主格/目的格/所有格/所有代名詞",
    "目的語2つ give/show/tell など",
    "不定詞 名詞的 to do",
    "不定詞 形容詞的 to do",
    "不定詞 副詞的 to do",
    "動名詞 ing",
    "比較 原級 as as",
    "比較 比較級",
    "比較 最上級",
    "接続詞 and/but/or/so/because/when/if",
    "受動態 be + 過去分詞",
    "不規則動詞 基本（go-went-gone など）",
    "名詞の数 可算/不可算 some/any/many/much",
    "冠詞 a/an/the",
    "形容詞と副詞",
    "感嘆文 What/How",
    "間接疑問文 Do you know where など",
    "関係代名詞 主格 who/which/that",
    "付加疑問文 isn't it など",
];

// ─── Data loading ────────────────────────────────────────────
let translationItems = [];

async function loadTranslationData() {
    try {
        const response = await fetch('data/translation_items.json');
        translationItems = await response.json();
        // Validate: check all tags in data are known
        const knownTags = new Set(GRAMMAR_TAGS);
        for (const item of translationItems) {
            if (!knownTags.has(item.grammarTag)) {
                console.error('Unknown grammarTag in data:', item.grammarTag);
            }
        }
        console.log(`Loaded ${translationItems.length} translation items`);
    } catch (e) {
        console.error('Failed to load translation data:', e);
        translationItems = [];
    }
}

// ─── Seeded shuffle (deterministic) ─────────────────────────
function hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0;
    }
    return hash;
}

function seededRandom(seed) {
    let s = seed;
    return function () {
        s = (s * 1664525 + 1013904223) & 0x7fffffff;
        return s / 0x7fffffff;
    };
}

function seededShuffle(items, seed) {
    const arr = [...items];
    const rng = seededRandom(seed);
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// ─── Filtering & session picking ─────────────────────────────
function filterItems(items, selectedTags) {
    if (!selectedTags || selectedTags.length === 0) return items;
    const tagSet = new Set(selectedTags);
    return items.filter(item => tagSet.has(item.grammarTag));
}

function getTodaySeed(selectedTags) {
    const today = new Date().toISOString().slice(0, 10);
    const tagKey = selectedTags.sort().join(',');
    return Math.abs(hashCode(today + tagKey));
}

function getNewSeed() {
    const now = Date.now().toString();
    const salt = Math.random().toString(36).slice(2);
    return Math.abs(hashCode(now + salt));
}

// LocalStorage で最近出た問題を管理
const RECENT_KEY = 'translationRecentIds';
const RECENT_MAX = 100;

function getRecentIds() {
    try {
        const raw = localStorage.getItem(RECENT_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch { return []; }
}

function saveRecentIds(ids) {
    // 最新のもの（最大100個）だけ保持
    const trimmed = ids.slice(-RECENT_MAX);
    localStorage.setItem(RECENT_KEY, JSON.stringify(trimmed));
}

function addToRecent(ids) {
    const current = getRecentIds();
    const merged = [...current, ...ids];
    saveRecentIds(merged);
}

function pickSession(items, count, avoidRecent) {
    if (items.length === 0) return [];
    if (!avoidRecent) return items.slice(0, count);

    const recentSet = new Set(getRecentIds());
    const fresh = items.filter(item => !recentSet.has(item.id));
    const stale = items.filter(item => recentSet.has(item.id));

    // 新しいものを優先し、足りなければ既出からも取る
    const picked = [...fresh, ...stale].slice(0, count);
    return picked;
}

// ─── Translation mode state ─────────────────────────────────
let transState = {
    mode: 'theme',        // 'theme' | 'shuffle'
    selectedTags: [],
    count: 20,
    avoidRecent: true,
    seed: 0,
    sessionItems: [],
    currentIdx: 0,
    answerShown: false,
    initialized: false,
};

// ─── UI initialization ──────────────────────────────────────
function initTranslationMode() {
    if (transState.initialized) return;
    transState.initialized = true;

    loadTranslationData().then(() => {
        buildTagList();
    });
}

function buildTagList() {
    const container = document.getElementById('trans-tag-list');
    container.innerHTML = '';
    GRAMMAR_TAGS.forEach((tag, idx) => {
        const label = document.createElement('label');
        label.className = 'trans-tag-item';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.value = tag;
        cb.dataset.tagIdx = idx;
        // カウント表示
        const tagCount = translationItems.filter(i => i.grammarTag === tag).length;
        const span = document.createElement('span');
        span.textContent = `${tag}`;
        const countBadge = document.createElement('span');
        countBadge.className = 'trans-tag-count';
        countBadge.textContent = `${tagCount}`;
        label.appendChild(cb);
        label.appendChild(span);
        label.appendChild(countBadge);
        container.appendChild(label);
    });
}

// ─── Event bindings ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    // Mode selector (theme / shuffle)
    document.querySelectorAll('.trans-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.trans-mode-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            transState.mode = btn.dataset.transMode;
            const tagSection = document.getElementById('trans-tag-section');
            tagSection.style.display = transState.mode === 'shuffle' ? 'none' : '';
        });
    });

    // Count selector
    document.querySelectorAll('.trans-count-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.trans-count-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            transState.count = parseInt(btn.dataset.count);
        });
    });

    // Select all / Deselect all
    document.getElementById('trans-select-all').addEventListener('click', () => {
        document.querySelectorAll('#trans-tag-list input[type="checkbox"]').forEach(cb => cb.checked = true);
    });
    document.getElementById('trans-deselect-all').addEventListener('click', () => {
        document.querySelectorAll('#trans-tag-list input[type="checkbox"]').forEach(cb => cb.checked = false);
    });

    // Start button
    document.getElementById('trans-start-btn').addEventListener('click', () => {
        startTranslationSession(false);
    });

    // Show answer
    document.getElementById('trans-show-btn').addEventListener('click', showTransAnswer);
    document.getElementById('trans-card').addEventListener('click', () => {
        if (!transState.answerShown) showTransAnswer();
    });

    // Next
    document.getElementById('trans-next-btn').addEventListener('click', nextTransItem);

    // Result buttons
    document.getElementById('trans-reshuffle-btn').addEventListener('click', () => {
        startTranslationSession(true);
    });
    document.getElementById('trans-same-btn').addEventListener('click', () => {
        transState.currentIdx = 0;
        transState.answerShown = false;
        showTransScreen('practice');
        renderTransItem();
    });
    document.getElementById('trans-back-btn').addEventListener('click', () => {
        showTransScreen('setup');
    });
});

// ─── Session logic ──────────────────────────────────────────
function startTranslationSession(reshuffle) {
    // Collect selected tags
    if (transState.mode === 'theme') {
        const checked = document.querySelectorAll('#trans-tag-list input:checked');
        transState.selectedTags = Array.from(checked).map(cb => cb.value);
        if (transState.selectedTags.length === 0) {
            alert('文法テーマを1つ以上選択してください。');
            return;
        }
    } else {
        transState.selectedTags = [...GRAMMAR_TAGS];
    }

    transState.avoidRecent = document.getElementById('trans-avoid-recent').checked;

    // Generate seed
    if (reshuffle) {
        transState.seed = getNewSeed();
    } else {
        transState.seed = getTodaySeed(transState.selectedTags);
    }

    // Filter → shuffle → pick
    const filtered = filterItems(translationItems, transState.selectedTags);
    const shuffled = seededShuffle(filtered, transState.seed);
    transState.sessionItems = pickSession(shuffled, transState.count, transState.avoidRecent);
    transState.currentIdx = 0;
    transState.answerShown = false;

    if (transState.sessionItems.length === 0) {
        alert('選択したテーマに問題がありません。');
        return;
    }

    showTransScreen('practice');
    renderTransItem();
}

function showTransAnswer() {
    if (transState.answerShown) return;
    transState.answerShown = true;
    document.getElementById('trans-answer').style.display = 'block';
    document.getElementById('trans-tap-hint').style.display = 'none';
    document.getElementById('trans-show-btn').style.display = 'none';
    document.getElementById('trans-next-btn').style.display = '';
}

function nextTransItem() {
    transState.currentIdx++;
    if (transState.currentIdx >= transState.sessionItems.length) {
        // Session complete — save recent
        addToRecent(transState.sessionItems.map(i => i.id));
        showTransResult();
        return;
    }
    transState.answerShown = false;
    renderTransItem();
}

function renderTransItem() {
    const item = transState.sessionItems[transState.currentIdx];
    const total = transState.sessionItems.length;
    const idx = transState.currentIdx;

    document.getElementById('trans-jp-text').textContent = item.jp;
    document.getElementById('trans-en-text').textContent = item.en;
    document.getElementById('trans-current-tag').textContent = item.grammarTag;
    document.getElementById('trans-progress-text').textContent = `${idx + 1} / ${total}`;

    const progressPct = ((idx + 1) / total) * 100;
    document.getElementById('trans-progress-bar').style.width = `${progressPct}%`;

    // Reset answer visibility
    document.getElementById('trans-answer').style.display = 'none';
    document.getElementById('trans-tap-hint').style.display = '';
    document.getElementById('trans-show-btn').style.display = '';
    document.getElementById('trans-next-btn').style.display = 'none';
}

function showTransResult() {
    const total = transState.sessionItems.length;
    document.getElementById('trans-result-summary').textContent =
        `${total}問の口頭英作文を完了しました！`;
    showTransScreen('result');
}

function showTransScreen(screen) {
    document.getElementById('trans-setup').style.display = screen === 'setup' ? '' : 'none';
    document.getElementById('trans-practice').style.display = screen === 'practice' ? '' : 'none';
    document.getElementById('trans-result').style.display = screen === 'result' ? '' : 'none';
}
