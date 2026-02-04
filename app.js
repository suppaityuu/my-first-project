// 単語データ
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

// 瞬間英作文データ
const instantSentences = [
    { japanese: "私は学生です。", english: "I am a student." },
    { japanese: "これは本です。", english: "This is a book." },
    { japanese: "彼は先生です。", english: "He is a teacher." },
    { japanese: "彼女は医者です。", english: "She is a doctor." },
    { japanese: "私は毎日勉強します。", english: "I study every day." },
    { japanese: "あなたは英語を話しますか？", english: "Do you speak English?" },
    { japanese: "私は昨日映画を見ました。", english: "I watched a movie yesterday." },
    { japanese: "彼女は料理が上手です。", english: "She is good at cooking." },
    { japanese: "私たちは公園で遊びました。", english: "We played in the park." },
    { japanese: "彼は毎朝走ります。", english: "He runs every morning." },
    { japanese: "私はコーヒーが好きです。", english: "I like coffee." },
    { japanese: "彼女は3冊の本を持っています。", english: "She has three books." },
    { japanese: "明日は雨が降るでしょう。", english: "It will rain tomorrow." },
    { japanese: "私は東京に住んでいます。", english: "I live in Tokyo." },
    { japanese: "彼らはサッカーをしています。", english: "They are playing soccer." },
    { japanese: "私は昨日友達に会いました。", english: "I met my friend yesterday." },
    { japanese: "彼女はピアノを弾くことができます。", english: "She can play the piano." },
    { japanese: "私はお腹が空いています。", english: "I am hungry." },
    { japanese: "この本はとても面白いです。", english: "This book is very interesting." },
    { japanese: "彼は何を食べていますか？", english: "What is he eating?" },
    { japanese: "私は来週日本に行きます。", english: "I will go to Japan next week." },
    { japanese: "彼女は今何をしていますか？", english: "What is she doing now?" },
    { japanese: "私は犬を飼っています。", english: "I have a dog." },
    { japanese: "彼は車を運転できません。", english: "He cannot drive a car." },
    { japanese: "私たちは夕食を食べました。", english: "We ate dinner." },
    { japanese: "あなたの趣味は何ですか？", english: "What is your hobby?" },
    { japanese: "私は早く起きなければなりません。", english: "I have to wake up early." },
    { japanese: "彼女は歌を歌うのが好きです。", english: "She likes to sing songs." },
    { japanese: "この問題は難しすぎます。", english: "This problem is too difficult." },
    { japanese: "私は新しい靴を買いました。", english: "I bought new shoes." }
];

// アプリの状態
let currentIndex = 0;
let learnedWords = new Set();
let quizScore = 0;
let quizQuestions = [];
let currentQuizIndex = 0;

// 瞬間英作文の状態
let instantIndex = 0;
let instantShuffled = [];
let instantAnswered = 0;

// DOM要素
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

// クイズ要素
const quizWord = document.getElementById('quiz-word');
const quizOptions = document.getElementById('quiz-options');
const scoreElement = document.getElementById('score');
const totalQuestionsElement = document.getElementById('total-questions');
const quizResult = document.getElementById('quiz-result');
const resultTitle = document.getElementById('result-title');
const resultMessage = document.getElementById('result-message');
const restartQuizBtn = document.getElementById('restart-quiz');
const quizCard = document.querySelector('.quiz-card');

// 瞬間英作文要素
const instantJapanese = document.getElementById('instant-japanese');
const instantEnglish = document.getElementById('instant-english');
const instantAnswer = document.getElementById('instant-answer');
const showAnswerBtn = document.getElementById('show-answer-btn');
const instantNextBtn = document.getElementById('instant-next-btn');
const instantPrevBtn = document.getElementById('instant-prev-btn');
const instantProgress = document.getElementById('instant-progress');
const instantProgressText = document.getElementById('instant-progress-text');

// LocalStorageから学習済み単語を読み込む
function loadLearnedWords() {
    const saved = localStorage.getItem('learnedWords');
    if (saved) {
        learnedWords = new Set(JSON.parse(saved));
        updateLearnedCount();
    }
}

// 学習済み単語を保存
function saveLearnedWords() {
    localStorage.setItem('learnedWords', JSON.stringify([...learnedWords]));
}

// フラッシュカードの更新
function updateFlashcard() {
    const word = vocabulary[currentIndex];
    wordEnglish.textContent = word.english;
    wordJapanese.textContent = word.japanese;
    flashcard.classList.remove('flipped');

    // ボタンの状態更新
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === vocabulary.length - 1;

    // 覚えたボタンの状態
    if (learnedWords.has(word.english)) {
        knowBtn.textContent = '✓ 覚えた';
        knowBtn.style.opacity = '0.7';
    } else {
        knowBtn.textContent = '覚えた!';
        knowBtn.style.opacity = '1';
    }

    updateProgress();
}

// プログレスバーの更新
function updateProgress() {
    const progress = ((currentIndex + 1) / vocabulary.length) * 100;
    flashcardProgress.style.width = `${progress}%`;
    flashcardProgressText.textContent = `${currentIndex + 1} / ${vocabulary.length}`;
}

// 学習済みカウントの更新
function updateLearnedCount() {
    learnedCount.textContent = learnedWords.size;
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
    if (currentIndex < vocabulary.length - 1) {
        currentIndex++;
        updateFlashcard();
    }
});

// 覚えたボタン
knowBtn.addEventListener('click', () => {
    const word = vocabulary[currentIndex].english;
    if (learnedWords.has(word)) {
        learnedWords.delete(word);
    } else {
        learnedWords.add(word);
    }
    saveLearnedWords();
    updateLearnedCount();
    updateFlashcard();
});

// モード切り替え
navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;

        // ナビゲーションボタンの状態更新
        navBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // セクションの表示切り替え
        modeSections.forEach(section => {
            section.classList.remove('active');
            if (section.id === `${mode}-mode`) {
                section.classList.add('active');
            }
        });

        // クイズモードの場合、新しいクイズを開始
        if (mode === 'quiz') {
            startQuiz();
        }

        // 瞬間英作文モードの場合、初期化
        if (mode === 'instant') {
            startInstant();
        }
    });
});

// クイズを開始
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

// クイズの問題を表示
function showQuizQuestion() {
    if (currentQuizIndex >= quizQuestions.length) {
        showQuizResult();
        return;
    }

    const question = quizQuestions[currentQuizIndex];
    quizWord.textContent = question.english;

    // 選択肢を生成（正解 + 間違い3つ）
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
        // 正解を表示
        buttons.forEach(btn => {
            if (btn.textContent === correct) {
                btn.classList.add('correct');
            }
        });
    }

    // 次の問題へ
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
        resultTitle.textContent = '🎉 パーフェクト!';
        resultMessage.textContent = `全問正解です! すばらしい!`;
    } else if (percentage >= 80) {
        resultTitle.textContent = '🌟 素晴らしい!';
        resultMessage.textContent = `${quizQuestions.length}問中${quizScore}問正解!`;
    } else if (percentage >= 60) {
        resultTitle.textContent = '👍 よくできました!';
        resultMessage.textContent = `${quizQuestions.length}問中${quizScore}問正解! もう少し!`;
    } else {
        resultTitle.textContent = '📚 頑張りましょう!';
        resultMessage.textContent = `${quizQuestions.length}問中${quizScore}問正解。復習しましょう!`;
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

// 瞬間英作文を開始
function startInstant() {
    instantShuffled = shuffleArray([...instantSentences]);
    instantIndex = 0;
    instantAnswered = 0;
    updateInstant();
}

// 瞬間英作文を更新
function updateInstant() {
    const sentence = instantShuffled[instantIndex];
    instantJapanese.textContent = sentence.japanese;
    instantEnglish.textContent = sentence.english;

    // 答えを隠す
    instantAnswer.classList.remove('show');
    showAnswerBtn.style.display = 'block';

    // ボタンの状態更新
    instantPrevBtn.disabled = instantIndex === 0;
    instantNextBtn.disabled = instantIndex === instantShuffled.length - 1;

    // プログレスバー更新
    updateInstantProgress();
}

// 瞬間英作文のプログレスバー更新
function updateInstantProgress() {
    const progress = ((instantIndex + 1) / instantShuffled.length) * 100;
    instantProgress.style.width = `${progress}%`;
    instantProgressText.textContent = `${instantIndex + 1} / ${instantShuffled.length}`;
}

// 答えを表示
showAnswerBtn.addEventListener('click', () => {
    instantAnswer.classList.add('show');
    showAnswerBtn.style.display = 'none';
});

// 次の問題へ
instantNextBtn.addEventListener('click', () => {
    if (instantIndex < instantShuffled.length - 1) {
        instantIndex++;
        updateInstant();
    }
});

// 前の問題へ
instantPrevBtn.addEventListener('click', () => {
    if (instantIndex > 0) {
        instantIndex--;
        updateInstant();
    }
});

// 初期化
loadLearnedWords();
updateFlashcard();
