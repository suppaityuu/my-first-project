// ===== DOM要素 =====
const apiKeyInput = document.getElementById('api-key-input');
const toggleKeyVisibility = document.getElementById('toggle-key-visibility');
const saveKeyCheckbox = document.getElementById('save-key-checkbox');
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const uploadBtn = document.getElementById('upload-btn');
const fileInfo = document.getElementById('file-info');
const previewSection = document.getElementById('preview-section');
const videoPreview = document.getElementById('video-preview');
const actionSection = document.getElementById('action-section');
const gptModelSelect = document.getElementById('gpt-model-select');
const startBtn = document.getElementById('start-btn');
const progressSection = document.getElementById('progress-section');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const spinner = document.getElementById('spinner');
const transcriptSection = document.getElementById('transcript-section');
const transcriptContent = document.getElementById('transcript-content');
const toggleTranscript = document.getElementById('toggle-transcript');
const minutesSection = document.getElementById('minutes-section');
const minutesContent = document.getElementById('minutes-content');
const copyBtn = document.getElementById('copy-btn');
const downloadMdBtn = document.getElementById('download-md-btn');
const downloadTxtBtn = document.getElementById('download-txt-btn');
const errorSection = document.getElementById('error-section');
const errorContent = document.getElementById('error-content');

// ===== 状態 =====
let selectedFile = null;
let transcriptText = '';
let minutesData = null;

// Whisper APIの最大ファイルサイズ (25MB)
const MAX_FILE_SIZE = 25 * 1024 * 1024;

// ===== 初期化 =====
function init() {
    loadApiKey();
    setupEventListeners();
}

function loadApiKey() {
    const savedKey = localStorage.getItem('openai_api_key');
    if (savedKey) {
        apiKeyInput.value = savedKey;
        saveKeyCheckbox.checked = true;
    }
}

function saveApiKey() {
    if (saveKeyCheckbox.checked) {
        localStorage.setItem('openai_api_key', apiKeyInput.value);
    } else {
        localStorage.removeItem('openai_api_key');
    }
}

// ===== イベントリスナー =====
function setupEventListeners() {
    // APIキー表示切替
    toggleKeyVisibility.addEventListener('click', () => {
        const isPassword = apiKeyInput.type === 'password';
        apiKeyInput.type = isPassword ? 'text' : 'password';
    });

    // APIキー保存
    apiKeyInput.addEventListener('input', saveApiKey);
    saveKeyCheckbox.addEventListener('change', saveApiKey);

    // ファイル選択ボタン
    uploadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
    });

    // ドロップゾーンクリック
    dropZone.addEventListener('click', () => {
        fileInput.click();
    });

    // ファイル選択
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    // ドラッグ&ドロップ
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    // 開始ボタン
    startBtn.addEventListener('click', startProcessing);

    // 文字起こし表示切替
    toggleTranscript.addEventListener('click', () => {
        transcriptContent.classList.toggle('hidden');
    });

    // コピー
    copyBtn.addEventListener('click', copyMinutes);

    // ダウンロード
    downloadMdBtn.addEventListener('click', () => downloadMinutes('md'));
    downloadTxtBtn.addEventListener('click', () => downloadMinutes('txt'));
}

// ===== ファイル処理 =====
function handleFile(file) {
    const isVideo = file.type.startsWith('video/');
    const isAudio = file.type.startsWith('audio/');

    if (!isVideo && !isAudio) {
        showError('動画ファイルまたは音声ファイルを選択してください。');
        return;
    }

    selectedFile = file;
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    fileInfo.textContent = `${file.name} (${sizeMB} MB)`;

    // プレビュー表示
    const url = URL.createObjectURL(file);
    videoPreview.src = url;
    previewSection.style.display = 'block';
    actionSection.style.display = 'block';

    // 前の結果をクリア
    hideError();
    transcriptSection.style.display = 'none';
    minutesSection.style.display = 'none';
}

// ===== メイン処理 =====
async function startProcessing() {
    const apiKey = apiKeyInput.value.trim();
    if (!apiKey) {
        showError('OpenAI APIキーを入力してください。');
        return;
    }

    if (!selectedFile) {
        showError('ファイルを選択してください。');
        return;
    }

    hideError();
    startBtn.disabled = true;
    progressSection.style.display = 'block';
    transcriptSection.style.display = 'none';
    minutesSection.style.display = 'none';

    try {
        // ステップ1: 音声抽出と文字起こし
        updateProgress(10, '音声を抽出しています...');

        let audioFile = selectedFile;

        // ファイルサイズチェック
        if (audioFile.size > MAX_FILE_SIZE) {
            updateProgress(15, '大きなファイルを分割しています...');
            const chunks = await splitAudioFile(audioFile);
            transcriptText = '';
            for (let i = 0; i < chunks.length; i++) {
                updateProgress(
                    15 + Math.floor((i / chunks.length) * 35),
                    `文字起こし中... (${i + 1}/${chunks.length})`
                );
                const chunkText = await transcribeAudio(chunks[i], apiKey);
                transcriptText += chunkText + '\n';
            }
        } else {
            updateProgress(20, '文字起こし中...');
            transcriptText = await transcribeAudio(audioFile, apiKey);
        }

        updateProgress(50, '文字起こし完了');

        // 文字起こし結果を表示
        transcriptContent.textContent = transcriptText;
        transcriptContent.classList.remove('hidden');
        transcriptSection.style.display = 'block';

        // ステップ2: GPTで議事録を生成
        updateProgress(60, '議事録を生成しています...');
        const model = gptModelSelect.value;
        minutesData = await generateMinutes(transcriptText, apiKey, model);

        updateProgress(90, '議事録を整形しています...');

        // 議事録を表示
        displayMinutes(minutesData);
        minutesSection.style.display = 'block';

        updateProgress(100, '完了');
        setTimeout(() => {
            progressSection.style.display = 'none';
        }, 1000);

    } catch (error) {
        showError(`エラーが発生しました: ${error.message}`);
        progressSection.style.display = 'none';
    } finally {
        startBtn.disabled = false;
    }
}

// ===== Whisper API =====
async function transcribeAudio(file, apiKey) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('model', 'whisper-1');
    formData.append('language', 'ja');
    formData.append('response_format', 'text');

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
        },
        body: formData,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData.error?.message || `Whisper API エラー (${response.status})`;
        throw new Error(message);
    }

    return await response.text();
}

// ===== 大きなファイルの分割 =====
async function splitAudioFile(file) {
    // ブラウザ環境ではWeb Audio APIを使用して分割
    // 25MB未満のチャンクに分割する
    const chunkSize = 24 * 1024 * 1024; // 24MB
    const chunks = [];
    let offset = 0;

    while (offset < file.size) {
        const end = Math.min(offset + chunkSize, file.size);
        const chunk = file.slice(offset, end, file.type);
        // Whisper APIはファイル名に拡張子が必要
        const extension = file.name.split('.').pop();
        const chunkFile = new File([chunk], `chunk_${chunks.length}.${extension}`, {
            type: file.type,
        });
        chunks.push(chunkFile);
        offset = end;
    }

    return chunks;
}

// ===== GPT API で議事録生成 =====
async function generateMinutes(transcript, apiKey, model) {
    const systemPrompt = `あなたは会議の議事録を作成する専門家です。
提供される会議の文字起こしテキストを分析し、以下の6つのセクションに整理してください。

必ず以下のJSON形式で回答してください。他のテキストは含めないでください。

{
  "purpose": "会議の目的をここに記載",
  "participants": "参加者の名前をここに記載（文字起こしから特定できる範囲で）",
  "agenda": "アジェンダ・議題をここに記載",
  "summary": "会議の要約をここに記載",
  "nextActions": "ネクストアクション・次のステップをここに記載",
  "customerFeedback": "お客様からのご意見をここに記載"
}

各セクションの説明:
- purpose: 会議の目的・背景。何のために開催されたか。
- participants: 文字起こしから判別できる参加者名。判別できない場合は「文字起こしからは参加者名を特定できませんでした」と記載。
- agenda: 会議で話し合われた議題のリスト。箇条書きで記載。
- summary: 会議全体の要約。重要なポイントを簡潔にまとめる。
- nextActions: 決定されたアクションアイテム、担当者、期限など。箇条書きで記載。
- customerFeedback: お客様・クライアントからの意見やフィードバック。該当がない場合は「該当なし」と記載。

注意事項:
- 文字起こしの内容から読み取れる情報のみを記載してください。
- 推測や創作はしないでください。
- 情報が不足している場合は「情報なし」と記載してください。
- 箇条書きの場合は改行と「・」を使ってください。`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            model: model,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: `以下の会議の文字起こしを議事録にまとめてください:\n\n${transcript}` },
            ],
            temperature: 0.3,
            response_format: { type: 'json_object' },
        }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData.error?.message || `ChatGPT API エラー (${response.status})`;
        throw new Error(message);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    try {
        return JSON.parse(content);
    } catch {
        throw new Error('議事録の生成結果を解析できませんでした。もう一度お試しください。');
    }
}

// ===== 議事録の表示 =====
function displayMinutes(data) {
    const sections = [
        { id: 'block-purpose', key: 'purpose' },
        { id: 'block-participants', key: 'participants' },
        { id: 'block-agenda', key: 'agenda' },
        { id: 'block-summary', key: 'summary' },
        { id: 'block-next-actions', key: 'nextActions' },
        { id: 'block-customer-feedback', key: 'customerFeedback' },
    ];

    sections.forEach(({ id, key }) => {
        const block = document.getElementById(id);
        const body = block.querySelector('.block-body');
        const value = data[key] || '情報なし';
        body.innerHTML = formatText(value);
    });
}

function formatText(text) {
    // XSS防止のためにエスケープ
    const escaped = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    // 「・」で始まる行をリストに変換
    const lines = escaped.split('\n');
    let html = '';
    let inList = false;

    lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('・') || trimmed.startsWith('- ')) {
            if (!inList) {
                html += '<ul>';
                inList = true;
            }
            const content = trimmed.replace(/^[・\-]\s*/, '');
            html += `<li>${content}</li>`;
        } else {
            if (inList) {
                html += '</ul>';
                inList = false;
            }
            if (trimmed) {
                html += `<p>${trimmed}</p>`;
            }
        }
    });

    if (inList) {
        html += '</ul>';
    }

    return html;
}

// ===== コピー機能 =====
function copyMinutes() {
    const text = generatePlainText();
    navigator.clipboard.writeText(text).then(() => {
        const original = copyBtn.textContent;
        copyBtn.textContent = 'コピーしました';
        setTimeout(() => {
            copyBtn.textContent = original;
        }, 2000);
    }).catch(() => {
        showError('コピーに失敗しました。');
    });
}

// ===== ダウンロード機能 =====
function downloadMinutes(format) {
    let content, filename, mimeType;

    if (format === 'md') {
        content = generateMarkdown();
        filename = `議事録_${getDateString()}.md`;
        mimeType = 'text/markdown';
    } else {
        content = generatePlainText();
        filename = `議事録_${getDateString()}.txt`;
        mimeType = 'text/plain';
    }

    const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function generatePlainText() {
    if (!minutesData) return '';

    const sections = [
        { title: '目的', key: 'purpose' },
        { title: '参加者', key: 'participants' },
        { title: 'アジェンダ', key: 'agenda' },
        { title: 'サマリー', key: 'summary' },
        { title: 'ネクストアクション', key: 'nextActions' },
        { title: 'お客様からのご意見', key: 'customerFeedback' },
    ];

    let text = `会議議事録\n${'='.repeat(40)}\n作成日: ${getDateString()}\n\n`;

    sections.forEach(({ title, key }) => {
        text += `■ ${title}\n${'-'.repeat(30)}\n`;
        text += (minutesData[key] || '情報なし') + '\n\n';
    });

    return text;
}

function generateMarkdown() {
    if (!minutesData) return '';

    const sections = [
        { title: '目的', key: 'purpose' },
        { title: '参加者', key: 'participants' },
        { title: 'アジェンダ', key: 'agenda' },
        { title: 'サマリー', key: 'summary' },
        { title: 'ネクストアクション', key: 'nextActions' },
        { title: 'お客様からのご意見', key: 'customerFeedback' },
    ];

    let md = `# 会議議事録\n\n> 作成日: ${getDateString()}\n\n`;

    sections.forEach(({ title, key }) => {
        md += `## ${title}\n\n`;
        md += (minutesData[key] || '情報なし') + '\n\n';
    });

    return md;
}

function getDateString() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

// ===== 進捗更新 =====
function updateProgress(percent, message) {
    progressFill.style.width = `${percent}%`;
    progressText.textContent = message;
}

// ===== エラー表示 =====
function showError(message) {
    errorContent.textContent = message;
    errorSection.style.display = 'block';
}

function hideError() {
    errorSection.style.display = 'none';
    errorContent.textContent = '';
}

// ===== 起動 =====
init();
