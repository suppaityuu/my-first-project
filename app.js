// ネイティブがよく使うフレーズデータ
const phrases = [
    // 挨拶・日常会話
    { english: "What's up?", japanese: "最近どう？/ 元気？", category: "greeting", categoryLabel: "挨拶・日常会話" },
    { english: "How's it going?", japanese: "調子はどう？", category: "greeting", categoryLabel: "挨拶・日常会話" },
    { english: "Long time no see!", japanese: "久しぶり！", category: "greeting", categoryLabel: "挨拶・日常会話" },
    { english: "Take care!", japanese: "気をつけてね！", category: "greeting", categoryLabel: "挨拶・日常会話" },
    { english: "Catch you later!", japanese: "またね！", category: "greeting", categoryLabel: "挨拶・日常会話" },
    { english: "My pleasure.", japanese: "どういたしまして。", category: "greeting", categoryLabel: "挨拶・日常会話" },
    { english: "Not bad.", japanese: "まあまあだよ。", category: "greeting", categoryLabel: "挨拶・日常会話" },
    { english: "Same here.", japanese: "私もそうだよ。", category: "greeting", categoryLabel: "挨拶・日常会話" },
    { english: "Fair enough.", japanese: "まあ、そうだね。", category: "greeting", categoryLabel: "挨拶・日常会話" },
    { english: "No worries!", japanese: "気にしないで！", category: "greeting", categoryLabel: "挨拶・日常会話" },

    // 感情・リアクション
    { english: "I'm blown away.", japanese: "すごく驚いた。/ 感動した。", category: "emotion", categoryLabel: "感情・リアクション" },
    { english: "That's a bummer.", japanese: "それは残念だね。", category: "emotion", categoryLabel: "感情・リアクション" },
    { english: "No way!", japanese: "まさか！/ 嘘でしょ！", category: "emotion", categoryLabel: "感情・リアクション" },
    { english: "Tell me about it!", japanese: "本当にそう！/ わかる！", category: "emotion", categoryLabel: "感情・リアクション" },
    { english: "I'm all ears.", japanese: "聞いてるよ。/ 話して。", category: "emotion", categoryLabel: "感情・リアクション" },
    { english: "You're telling me!", japanese: "そうだよね！/ まったくだ！", category: "emotion", categoryLabel: "感情・リアクション" },
    { english: "I can't complain.", japanese: "まあ悪くないよ。", category: "emotion", categoryLabel: "感情・リアクション" },
    { english: "I'm on the fence.", japanese: "まだ決めかねてる。", category: "emotion", categoryLabel: "感情・リアクション" },
    { english: "You're kidding me!", japanese: "冗談でしょ！", category: "emotion", categoryLabel: "感情・リアクション" },
    { english: "It's a long shot.", japanese: "難しいかもしれないけど。", category: "emotion", categoryLabel: "感情・リアクション" },

    // 依頼・提案
    { english: "Could you give me a hand?", japanese: "手伝ってもらえる？", category: "request", categoryLabel: "依頼・提案" },
    { english: "Feel free to ask.", japanese: "遠慮なく聞いてください。", category: "request", categoryLabel: "依頼・提案" },
    { english: "Let's call it a day.", japanese: "今日はここまでにしよう。", category: "request", categoryLabel: "依頼・提案" },
    { english: "Let me know if you need anything.", japanese: "何かあったら言ってね。", category: "request", categoryLabel: "依頼・提案" },
    { english: "What do you say?", japanese: "どう思う？/ どうする？", category: "request", categoryLabel: "依頼・提案" },
    { english: "I'll pass.", japanese: "遠慮しとくよ。", category: "request", categoryLabel: "依頼・提案" },
    { english: "Count me in!", japanese: "私も参加する！", category: "request", categoryLabel: "依頼・提案" },
    { english: "Go for it!", japanese: "やってみて！/ 頑張れ！", category: "request", categoryLabel: "依頼・提案" },
    { english: "It's on me.", japanese: "私がおごるよ。", category: "request", categoryLabel: "依頼・提案" },
    { english: "Do you mind if I join?", japanese: "一緒にいいですか？", category: "request", categoryLabel: "依頼・提案" },

    // 慣用句・イディオム
    { english: "Hit the sack.", japanese: "寝る。", category: "idiom", categoryLabel: "慣用句・イディオム" },
    { english: "Break a leg!", japanese: "頑張って！（本番前に）", category: "idiom", categoryLabel: "慣用句・イディオム" },
    { english: "Hang in there!", japanese: "頑張って！/ もう少しだよ！", category: "idiom", categoryLabel: "慣用句・イディオム" },
    { english: "Keep it up!", japanese: "その調子で続けて！", category: "idiom", categoryLabel: "慣用句・イディオム" },
    { english: "It's a piece of cake.", japanese: "余裕だよ。/ 簡単だよ。", category: "idiom", categoryLabel: "慣用句・イディオム" },
    { english: "It's up to you.", japanese: "あなた次第だよ。", category: "idiom", categoryLabel: "慣用句・イディオム" },
    { english: "I'm good to go.", japanese: "準備できてるよ。", category: "idiom", categoryLabel: "慣用句・イディオム" },
    { english: "Let's get the ball rolling.", japanese: "さあ始めよう。", category: "idiom", categoryLabel: "慣用句・イディオム" },
    { english: "That's the thing.", japanese: "それが問題なんだよ。", category: "idiom", categoryLabel: "慣用句・イディオム" },
    { english: "Speak of the devil!", japanese: "噂をすれば！", category: "idiom", categoryLabel: "慣用句・イディオム" },

    // ビジネス
    { english: "I'll keep that in mind.", japanese: "覚えておきます。", category: "business", categoryLabel: "ビジネス" },
    { english: "Could you elaborate on that?", japanese: "もう少し詳しく教えてもらえますか？", category: "business", categoryLabel: "ビジネス" },
    { english: "Let's touch base soon.", japanese: "近々連絡を取りましょう。", category: "business", categoryLabel: "ビジネス" },
    { english: "I'll get back to you.", japanese: "後でご連絡します。", category: "business", categoryLabel: "ビジネス" },
    { english: "I'm looking forward to it.", japanese: "楽しみにしています。", category: "business", categoryLabel: "ビジネス" },
    { english: "Let's wrap this up.", japanese: "まとめましょう。", category: "business", categoryLabel: "ビジネス" },
    { english: "I'll take care of it.", japanese: "私が対処します。", category: "business", categoryLabel: "ビジネス" },
    { english: "Do you have a moment?", japanese: "少しよろしいですか？", category: "business", categoryLabel: "ビジネス" },
    { english: "That's a great point.", japanese: "おっしゃる通りですね。", category: "business", categoryLabel: "ビジネス" },
    { english: "Let's move on.", japanese: "次に進みましょう。", category: "business", categoryLabel: "ビジネス" },
];

// アプリの状態
let currentIndex = 0;
let learnedPhrases = new Set();
let quizScore = 0;
let quizQuestions = [];
let currentQuizIndex = 0;
let currentCategory = 'all';

// フィルター後のフレーズを取得
function getFilteredPhrases() {
    if (currentCategory === 'all') return phrases;
    return phrases.filter(p => p.category === currentCategory);
}

// DOM要素
const flashcard = document.getElementById('flashcard');
const phraseEnglish = document.getElementById('phrase-english');
const phraseJapanese = document.getElementById('phrase-japanese');
const phraseCategoryBadge = document.getElementById('phrase-category-badge');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const knowBtn = document.getElementById('know-btn');
const flashcardProgress = document.getElementById('flashcard-progress');
const flashcardProgressText = document.getElementById('flashcard-progress-text');
const learnedCount = document.getElementById('learned-count');
const navBtns = document.querySelectorAll('.nav-btn');
const modeSections = document.querySelectorAll('.mode-section');
const categoryBtns = document.querySelectorAll('.category-btn');

// クイズ要素
const quizPhraseDisplay = document.getElementById('quiz-phrase');
const quizOptions = document.getElementById('quiz-options');
const scoreElement = document.getElementById('score');
const totalQuestionsElement = document.getElementById('total-questions');
const quizResult = document.getElementById('quiz-result');
const resultTitle = document.getElementById('result-title');
const resultMessage = document.getElementById('result-message');
const restartQuizBtn = document.getElementById('restart-quiz');
const quizCard = document.querySelector('.quiz-card');

// LocalStorageから学習済みフレーズを読み込む
function loadLearnedPhrases() {
    const saved = localStorage.getItem('learnedPhrases');
    if (saved) {
        learnedPhrases = new Set(JSON.parse(saved));
        updateLearnedCount();
    }
}

// 学習済みフレーズを保存
function saveLearnedPhrases() {
    localStorage.setItem('learnedPhrases', JSON.stringify([...learnedPhrases]));
}

// フラッシュカードの更新
function updateFlashcard() {
    const filtered = getFilteredPhrases();
    if (filtered.length === 0) return;

    if (currentIndex >= filtered.length) currentIndex = 0;

    const phrase = filtered[currentIndex];
    phraseEnglish.textContent = phrase.english;
    phraseJapanese.textContent = phrase.japanese;
    phraseCategoryBadge.textContent = phrase.categoryLabel;
    phraseCategoryBadge.className = `category-badge cat-${phrase.category}`;

    flashcard.classList.remove('flipped');

    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === filtered.length - 1;

    if (learnedPhrases.has(phrase.english)) {
        knowBtn.textContent = '✓ 覚えた';
        knowBtn.classList.add('learned');
    } else {
        knowBtn.textContent = '覚えた!';
        knowBtn.classList.remove('learned');
    }

    updateProgress();
}

// プログレスバーの更新
function updateProgress() {
    const filtered = getFilteredPhrases();
    const progress = filtered.length > 0 ? ((currentIndex + 1) / filtered.length) * 100 : 0;
    flashcardProgress.style.width = `${progress}%`;
    flashcardProgressText.textContent = `${currentIndex + 1} / ${filtered.length}`;
}

// 学習済みカウントの更新
function updateLearnedCount() {
    learnedCount.textContent = learnedPhrases.size;
}

// カードをめくる
flashcard.addEventListener('click', () => {
    flashcard.classList.toggle('flipped');
});

// 前のカードへ
prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
        currentIndex--;
        updateFlashcard();
    }
});

// 次のカードへ
nextBtn.addEventListener('click', () => {
    const filtered = getFilteredPhrases();
    if (currentIndex < filtered.length - 1) {
        currentIndex++;
        updateFlashcard();
    }
});

// 覚えたボタン
knowBtn.addEventListener('click', () => {
    const filtered = getFilteredPhrases();
    const phrase = filtered[currentIndex].english;
    if (learnedPhrases.has(phrase)) {
        learnedPhrases.delete(phrase);
    } else {
        learnedPhrases.add(phrase);
        // 次のカードへ自動で進む
        if (currentIndex < filtered.length - 1) {
            setTimeout(() => {
                currentIndex++;
                updateFlashcard();
            }, 400);
            return;
        }
    }
    saveLearnedPhrases();
    updateLearnedCount();
    updateFlashcard();
});

// カテゴリーフィルター
categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        currentCategory = btn.dataset.category;
        currentIndex = 0;

        categoryBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        updateFlashcard();
    });
});

// モード切り替え
navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;

        navBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        modeSections.forEach(section => {
            section.classList.remove('active');
            if (section.id === `${mode}-mode`) {
                section.classList.add('active');
            }
        });

        if (mode === 'quiz') {
            startQuiz();
        }
    });
});

// クイズを開始
function startQuiz() {
    quizScore = 0;
    currentQuizIndex = 0;
    const pool = currentCategory === 'all' ? phrases : getFilteredPhrases();
    quizQuestions = shuffleArray([...pool]).slice(0, Math.min(10, pool.length));

    scoreElement.textContent = '0';
    totalQuestionsElement.textContent = quizQuestions.length;

    quizResult.style.display = 'none';
    quizCard.style.display = 'block';

    showQuizQuestion();
}

// クイズの問題を表示
function showQuizQuestion() {
    if (currentQuizIndex >= quizQuestions.length) {
        showQuizResult();
        return;
    }

    const question = quizQuestions[currentQuizIndex];
    quizPhraseDisplay.textContent = question.english;

    // 選択肢を生成（正解 + 間違い3つ）
    const wrongAnswers = phrases
        .filter(p => p.english !== question.english)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(p => p.japanese);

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

// 回答を処理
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
            if (btn.textContent === correct) {
                btn.classList.add('correct');
            }
        });
    }

    setTimeout(() => {
        currentQuizIndex++;
        showQuizQuestion();
    }, 1500);
}

// クイズ結果を表示
function showQuizResult() {
    quizCard.style.display = 'none';
    quizResult.style.display = 'block';

    const percentage = (quizScore / quizQuestions.length) * 100;

    if (percentage === 100) {
        resultTitle.textContent = 'パーフェクト!';
        resultMessage.textContent = `全問正解！ネイティブ表現をマスターしてる！`;
    } else if (percentage >= 80) {
        resultTitle.textContent = '素晴らしい!';
        resultMessage.textContent = `${quizQuestions.length}問中${quizScore}問正解！もう少しで完璧！`;
    } else if (percentage >= 60) {
        resultTitle.textContent = 'よくできました!';
        resultMessage.textContent = `${quizQuestions.length}問中${quizScore}問正解！引き続き頑張ろう！`;
    } else {
        resultTitle.textContent = '頑張りましょう!';
        resultMessage.textContent = `${quizQuestions.length}問中${quizScore}問正解。フレーズカードで復習しよう！`;
    }
}

// 配列をシャッフル
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// クイズをやり直す
restartQuizBtn.addEventListener('click', startQuiz);

// 初期化
loadLearnedPhrases();
updateFlashcard();
