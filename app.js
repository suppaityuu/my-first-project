// =====================================================
// 文字起こしアプリ - 長時間音声・動画対応
// Whisper (transformers.js) + Web Speech API
// =====================================================

import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2';

// キャッシュ有効化
env.allowLocalModels = false;
env.useBrowserCache = true;

// =====================================================
// State
// =====================================================
let selectedFile = null;
let transcriber = null;
let currentModelId = null;
let isTranscribing = false;
let cancelRequested = false;
let isMicRecording = false;
let recognition = null;
let micTranscript = '';

// =====================================================
// DOM refs
// =====================================================
const uploadArea      = document.getElementById('upload-area');
const fileInput       = document.getElementById('file-input');
const fileInfoEl      = document.getElementById('file-info');
const fileNameEl      = document.getElementById('file-name');
const fileDetailEl    = document.getElementById('file-detail');
const changeFileBtn   = document.getElementById('change-file-btn');
const languageSel     = document.getElementById('language-select');
const modelSel        = document.getElementById('model-select');
const tsToggle        = document.getElementById('timestamps-toggle');
const transcribeBtn   = document.getElementById('transcribe-btn');
const cancelBtn       = document.getElementById('cancel-btn');
const modelStatus     = document.getElementById('model-status');
const modelStatusText = document.getElementById('model-status-text');
const modelProgress   = document.getElementById('model-progress-fill');
const progressCard    = document.getElementById('transcription-progress');
const progressLabel   = document.getElementById('progress-label');
const progressPct     = document.getElementById('progress-pct');
const progressFill    = document.getElementById('transcription-fill');
const progressDetail  = document.getElementById('progress-detail');
const resultsSection  = document.getElementById('results-section');
const resultsStats    = document.getElementById('results-stats');
const transcriptText  = document.getElementById('transcript-text');
const copyBtn         = document.getElementById('copy-btn');
const downloadBtn     = document.getElementById('download-btn');
const clearBtn        = document.getElementById('clear-btn');
const modeTabs        = document.querySelectorAll('.mode-tab');
const modeSections    = document.querySelectorAll('.mode-section');
const micBtn          = document.getElementById('mic-btn');
const micStatus       = document.getElementById('mic-status');
const micVisualizer   = document.getElementById('mic-visualizer');
const micLangSel      = document.getElementById('mic-language-select');

// =====================================================
// Utilities
// =====================================================
function formatDuration(seconds) {
    if (!isFinite(seconds) || isNaN(seconds)) return '不明';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) return `${h}時間${m}分${s}秒`;
    if (m > 0) return `${m}分${s}秒`;
    return `${s}秒`;
}

function formatFileSize(bytes) {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function setProgress(pct, label, detail) {
    progressFill.style.width = `${pct}%`;
    progressPct.textContent = `${Math.round(pct)}%`;
    if (label) progressLabel.textContent = label;
    if (detail !== undefined) progressDetail.textContent = detail;
}

// =====================================================
// Mode switching
// =====================================================
modeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        modeTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        modeSections.forEach(s => s.classList.remove('active'));
        document.getElementById(`${tab.dataset.mode}-mode`).classList.add('active');
    });
});

// =====================================================
// File selection
// =====================================================
uploadArea.addEventListener('dragover', e => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});
uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));
uploadArea.addEventListener('drop', e => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
});
fileInput.addEventListener('change', e => {
    if (e.target.files[0]) handleFile(e.target.files[0]);
});
changeFileBtn.addEventListener('click', () => {
    resetFileUI();
    fileInput.value = '';
});

async function handleFile(file) {
    selectedFile = file;

    // Get audio duration
    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    const duration = await new Promise(resolve => {
        audio.onloadedmetadata = () => resolve(audio.duration);
        audio.onerror = () => resolve(NaN);
        setTimeout(() => resolve(NaN), 3000);
    });
    URL.revokeObjectURL(url);

    fileNameEl.textContent = file.name;
    fileDetailEl.textContent = `${formatFileSize(file.size)}  |  ${formatDuration(duration)}`;
    uploadArea.style.display = 'none';
    fileInfoEl.style.display = 'flex';
    transcribeBtn.disabled = false;
}

function resetFileUI() {
    selectedFile = null;
    uploadArea.style.display = 'flex';
    fileInfoEl.style.display = 'none';
    transcribeBtn.disabled = true;
}

// =====================================================
// Audio loading & resampling
// =====================================================
async function loadAudioData(file) {
    const arrayBuffer = await file.arrayBuffer();
    const ctx = new AudioContext();
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    await ctx.close();

    const originalRate = audioBuffer.sampleRate;
    const targetRate = 16000;
    const raw = audioBuffer.getChannelData(0); // mono

    if (originalRate === targetRate) return raw;

    // Linear interpolation resampling to 16kHz
    const ratio = originalRate / targetRate;
    const newLength = Math.round(raw.length / ratio);
    const resampled = new Float32Array(newLength);
    for (let i = 0; i < newLength; i++) {
        const pos = i * ratio;
        const lo = Math.floor(pos);
        const hi = Math.min(lo + 1, raw.length - 1);
        const frac = pos - lo;
        resampled[i] = raw[lo] * (1 - frac) + raw[hi] * frac;
    }
    return resampled;
}

// =====================================================
// Model loading
// =====================================================
async function loadModel(modelId) {
    if (transcriber && currentModelId === modelId) return;

    cancelRequested = false;
    modelStatus.style.display = 'block';
    modelStatusText.textContent = 'モデルを準備中...';
    modelProgress.style.width = '0%';

    transcriber = await pipeline('automatic-speech-recognition', modelId, {
        progress_callback: info => {
            if (info.status === 'downloading') {
                const pct = info.total ? Math.round(info.loaded / info.total * 100) : 0;
                modelProgress.style.width = `${pct}%`;
                const loaded = (info.loaded / 1024 / 1024).toFixed(1);
                const total  = info.total ? (info.total / 1024 / 1024).toFixed(1) : '?';
                modelStatusText.textContent = `ダウンロード中... ${pct}% (${loaded}MB / ${total}MB)`;
            } else if (info.status === 'loading') {
                modelProgress.style.width = '90%';
                modelStatusText.textContent = 'モデルを初期化中...';
            } else if (info.status === 'ready') {
                modelProgress.style.width = '100%';
                modelStatusText.textContent = '✅ モデルの読み込み完了';
            }
        }
    });

    currentModelId = modelId;
    setTimeout(() => { modelStatus.style.display = 'none'; }, 1500);
}

// =====================================================
// Transcription
// =====================================================
transcribeBtn.addEventListener('click', startTranscription);
cancelBtn.addEventListener('click', () => {
    cancelRequested = true;
    cancelBtn.disabled = true;
    cancelBtn.textContent = 'キャンセル中...';
});

async function startTranscription() {
    if (!selectedFile || isTranscribing) return;

    isTranscribing = true;
    cancelRequested = false;
    transcribeBtn.style.display = 'none';
    cancelBtn.style.display = 'block';
    cancelBtn.disabled = false;
    cancelBtn.textContent = 'キャンセル';
    progressCard.style.display = 'block';
    resultsSection.style.display = 'none';

    const modelId  = modelSel.value;
    const language = languageSel.value;
    const showTs   = tsToggle.checked;
    const startTime = Date.now();

    try {
        // Step 1: Load model
        setProgress(0, 'モデルを準備中...', '');
        await loadModel(modelId);
        if (cancelRequested) throw new Error('cancelled');

        // Step 2: Decode audio
        setProgress(5, '音声データを読み込み中...', selectedFile.name);
        const audioData = await loadAudioData(selectedFile);
        const totalDuration = audioData.length / 16000;
        if (cancelRequested) throw new Error('cancelled');

        // Step 3: Chunk and transcribe
        const CHUNK_S  = 28;   // 28 seconds per chunk
        const STRIDE_S = 4;    // 4 seconds overlap
        const SR       = 16000;
        const chunkLen = CHUNK_S * SR;
        const strideLen = STRIDE_S * SR;
        const step = chunkLen - strideLen;

        // Build chunk list
        const chunks = [];
        for (let offset = 0; offset < audioData.length; offset += step) {
            chunks.push({
                data: audioData.slice(offset, Math.min(offset + chunkLen, audioData.length)),
                startSec: offset / SR
            });
        }

        let allSegments = [];
        let plainText   = '';

        for (let i = 0; i < chunks.length; i++) {
            if (cancelRequested) throw new Error('cancelled');

            const { data, startSec } = chunks[i];
            const result = await transcriber(data, {
                language,
                task: 'transcribe',
                return_timestamps: showTs,
            });

            if (showTs && result.chunks) {
                result.chunks.forEach(seg => {
                    const t = seg.timestamp;
                    allSegments.push({
                        text: seg.text.trim(),
                        start: startSec + (t ? t[0] : 0),
                    });
                });
            } else {
                plainText += result.text;
            }

            const pct = 5 + Math.round((i + 1) / chunks.length * 90);
            const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
            const eta = i > 0
                ? Math.round((Date.now() - startTime) / 1000 / (i + 1) * (chunks.length - i - 1))
                : '?';
            setProgress(
                pct,
                `文字起こし中... (${i + 1} / ${chunks.length} チャンク)`,
                `処理済み: ${formatDuration(Math.min((i + 1) * CHUNK_S, totalDuration))} / ${formatDuration(totalDuration)}  |  経過: ${elapsed}秒  |  残り約: ${eta}秒`
            );

            // Yield to browser paint
            await new Promise(r => setTimeout(r, 0));
        }

        setProgress(100, '完了!', '');
        await new Promise(r => setTimeout(r, 400));

        displayResults({ segments: allSegments, plain: plainText }, showTs, totalDuration);

    } catch (err) {
        if (err.message === 'cancelled') {
            setProgress(0, 'キャンセルされました', '');
            setTimeout(() => { progressCard.style.display = 'none'; }, 1500);
        } else {
            console.error(err);
            setProgress(0, `エラー: ${err.message}`, 'ページを再読み込みして再試行してください。');
        }
    } finally {
        isTranscribing = false;
        transcribeBtn.style.display = 'block';
        cancelBtn.style.display = 'none';
    }
}

// =====================================================
// Display results
// =====================================================
function displayResults({ segments, plain }, showTs, duration) {
    progressCard.style.display = 'none';
    resultsSection.style.display = 'block';

    let htmlContent = '';
    let textContent = '';

    if (showTs && segments && segments.length > 0) {
        // Deduplicate overlapping segments
        const seen = new Set();
        segments.forEach(seg => {
            const key = seg.text;
            if (!seen.has(key) && seg.text) {
                seen.add(key);
                const ts = formatDuration(seg.start);
                textContent  += `[${ts}] ${seg.text}\n`;
                htmlContent  += `<span class="ts">[${ts}]</span> ${escapeHtml(seg.text)}<br>`;
            }
        });
    } else {
        textContent = plain;
        htmlContent = escapeHtml(plain).replace(/\n/g, '<br>');
    }

    transcriptText.innerHTML = htmlContent;
    transcriptText.dataset.plain = textContent;

    const charCount = textContent.replace(/\s/g, '').length;
    resultsStats.innerHTML = `
        <span>文字数: <strong>${charCount.toLocaleString()}</strong></span>
        <span class="sep">|</span>
        <span>ファイル: <strong>${selectedFile.name}</strong></span>
        <span class="sep">|</span>
        <span>再生時間: <strong>${formatDuration(duration)}</strong></span>
    `;

    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// =====================================================
// Copy / Download / Clear
// =====================================================
copyBtn.addEventListener('click', async () => {
    const text = transcriptText.dataset.plain || transcriptText.innerText;
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
    }
    copyBtn.textContent = '✅ コピー完了';
    setTimeout(() => { copyBtn.textContent = 'コピー'; }, 2000);
});

downloadBtn.addEventListener('click', () => {
    const text = transcriptText.dataset.plain || transcriptText.innerText;
    const ts   = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = `transcript_${ts}.txt`;
    a.click();
    URL.revokeObjectURL(url);
});

clearBtn.addEventListener('click', () => {
    resultsSection.style.display = 'none';
    progressCard.style.display   = 'none';
    transcriptText.innerHTML     = '';
    transcriptText.dataset.plain = '';
    resetFileUI();
    micTranscript = '';
    fileInput.value = '';
});

// =====================================================
// Microphone Mode — Web Speech API
// =====================================================
micBtn.addEventListener('click', () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        micStatus.textContent = '⚠️ このブラウザは音声認識に対応していません。Chrome または Edge をお使いください。';
        return;
    }
    isMicRecording ? stopMic() : startMic();
});

function startMic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SR();
    recognition.continuous     = true;
    recognition.interimResults = true;
    recognition.lang           = micLangSel.value;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
        isMicRecording = true;
        micBtn.textContent = '録音停止';
        micBtn.classList.add('recording');
        micStatus.textContent = '🔴 録音中... 話してください';
        micVisualizer.classList.add('active');
        resultsSection.style.display = 'block';
        resultsStats.innerHTML = '<span>マイク録音中...</span>';
    };

    recognition.onresult = e => {
        let interim = '';
        let final   = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
            if (e.results[i].isFinal) final += e.results[i][0].transcript;
            else interim += e.results[i][0].transcript;
        }
        if (final) micTranscript += final;

        transcriptText.innerHTML = escapeHtml(micTranscript)
            + (interim ? `<span class="interim">${escapeHtml(interim)}</span>` : '');
        transcriptText.dataset.plain = micTranscript + interim;
        transcriptText.parentElement.scrollTop = transcriptText.parentElement.scrollHeight;

        const chars = micTranscript.replace(/\s/g, '').length;
        resultsStats.innerHTML = `<span>文字数: <strong>${chars.toLocaleString()}</strong></span><span class="sep">|</span><span>マイク録音中</span>`;
    };

    recognition.onerror = e => {
        if (e.error === 'no-speech' && isMicRecording) {
            try { recognition.start(); } catch (_) {}
        } else if (e.error !== 'aborted') {
            micStatus.textContent = `エラー: ${e.error}`;
        }
    };

    recognition.onend = () => {
        if (isMicRecording) {
            try { recognition.start(); } catch (_) {}
        }
    };

    try { recognition.start(); }
    catch (e) { micStatus.textContent = `マイクのアクセスエラー: ${e.message}`; }
}

function stopMic() {
    isMicRecording = false;
    if (recognition) { recognition.stop(); recognition = null; }
    micBtn.textContent = '録音開始';
    micBtn.classList.remove('recording');
    micStatus.textContent = '録音を停止しました';
    micVisualizer.classList.remove('active');
    const chars = micTranscript.replace(/\s/g, '').length;
    resultsStats.innerHTML = `<span>文字数: <strong>${chars.toLocaleString()}</strong></span><span class="sep">|</span><span>録音完了</span>`;
}
