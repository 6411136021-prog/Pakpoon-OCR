// Global State
let apiKey = '';
let processingQueue = [];
let activeIndex = -1;
let rowCounter = 0;

// DOM Elements
const apiKeyInput = document.getElementById('api-key-input');
const saveKeyBtn = document.getElementById('save-key-btn');
const toggleApiKeyBtn = document.getElementById('toggle-api-key-btn');
const apiKeyStatus = document.getElementById('api-key-status');
const eyeIcon = document.getElementById('eye-icon');

const fileInput = document.getElementById('file-input');
const dropZone = document.getElementById('drop-zone');

const processingDashboard = document.getElementById('processing-dashboard');
const progressRatio = document.getElementById('progress-ratio');
const progressBar = document.getElementById('progress-bar');
const queueList = document.getElementById('queue-list');

const tableBody = document.getElementById('table-body');
const emptyRow = document.getElementById('empty-row');
const rowCountBadge = document.getElementById('row-count-badge');
const demoDataBtn = document.getElementById('demo-data-btn');
const addRowBtn = document.getElementById('add-row-btn');
const clearAllBtn = document.getElementById('clear-all-btn');
const searchInput = document.getElementById('search-input');

const copyNamesBtn = document.getElementById('copy-names-btn');
const exportCsvBtn = document.getElementById('export-csv-btn');
const exportExcelBtn = document.getElementById('export-excel-btn');
const toastContainer = document.getElementById('toast-container');

// Settings modal DOM elements
const settingsToggleBtn = document.getElementById('settings-toggle-btn');
const settingsModal = document.getElementById('settings-modal');
const closeModalBtn = document.getElementById('close-modal-btn');

// Scanner Folder Sync DOM elements
const syncFolderBtn = document.getElementById('sync-folder-btn');
const syncFolderStatus = document.getElementById('sync-folder-status');
const syncFolderName = document.getElementById('sync-folder-name');
let watchInterval = null;
let watchedFiles = new Set();

// SVG Icons
const icons = {
    check: `<svg class="status-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    error: `<svg class="status-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    spinner: `<svg class="status-icon spinner-inline" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>`,
    clock: `<svg class="status-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    delete: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadApiKey();
    setupEventListeners();
    loadSavedTableData();
});

// Toast Notifications
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconSvg = '';
    if (type === 'success') {
        iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
    } else if (type === 'error') {
        iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
    } else if (type === 'warning') {
        iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    }
    
    toast.innerHTML = `
        ${iconSvg}
        <span class="toast-message">${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove toast
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// API Key Logic
function loadApiKey() {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
        apiKey = savedKey;
        apiKeyInput.value = savedKey;
        updateApiKeyUI(true);
    }
}

function updateApiKeyUI(isValid) {
    if (isValid) {
        apiKeyStatus.className = 'status-badge status-valid';
        apiKeyStatus.innerText = 'เชื่อมต่อ API คีย์เรียบร้อย';
    } else {
        apiKeyStatus.className = 'status-badge status-none';
        apiKeyStatus.innerText = 'ยังไม่ได้บันทึกคีย์';
    }
}

function setupEventListeners() {
    // API key events
    apiKeyInput.addEventListener('input', () => {
        const inputKey = apiKeyInput.value.trim();
        if (inputKey) {
            apiKey = inputKey;
            localStorage.setItem('gemini_api_key', inputKey);
            updateApiKeyUI(true);
        } else {
            apiKey = '';
            localStorage.removeItem('gemini_api_key');
            updateApiKeyUI(false);
        }
    });

    saveKeyBtn.addEventListener('click', () => {
        const inputKey = apiKeyInput.value.trim();
        if (inputKey) {
            apiKey = inputKey;
            localStorage.setItem('gemini_api_key', inputKey);
            updateApiKeyUI(true);
            showToast('บันทึก API Key สำเร็จแล้ว', 'success');
        } else {
            apiKey = '';
            localStorage.removeItem('gemini_api_key');
            updateApiKeyUI(false);
            showToast('ยกเลิกการบันทึก API Key', 'warning');
        }
    });

    toggleApiKeyBtn.addEventListener('click', () => {
        if (apiKeyInput.type === 'password') {
            apiKeyInput.type = 'text';
            eyeIcon.innerHTML = `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>`;
        } else {
            apiKeyInput.type = 'password';
            eyeIcon.innerHTML = `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`;
        }
    });

    // Settings modal events
    settingsToggleBtn.addEventListener('click', () => {
        settingsModal.classList.remove('hidden');
    });

    closeModalBtn.addEventListener('click', () => {
        settingsModal.classList.add('hidden');
    });

    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            settingsModal.classList.add('hidden');
        }
    });

    // Global Paste event for images (Ctrl+V)
    window.addEventListener('paste', (e) => {
        if (!apiKey) return;
        const items = (e.clipboardData || e.originalEvent.clipboardData).items;
        const pastedFiles = [];
        for (let item of items) {
            if (item.kind === 'file') {
                const file = item.getAsFile();
                if (file && file.type.startsWith('image/')) {
                    pastedFiles.push(file);
                }
            }
        }
        if (pastedFiles.length > 0) {
            handleFiles(pastedFiles);
            showToast(`นำเข้าภาพจากคลิปบอร์ดจำนวน ${pastedFiles.length} รายการ`, 'success');
        }
    });

    // Scanner Folder Sync Click handler
    syncFolderBtn.addEventListener('click', async () => {
        if (!apiKey) {
            showToast('กรุณาระบุและบันทึก Gemini API Key ก่อนเชื่อมโยงโฟลเดอร์', 'error');
            settingsModal.classList.remove('hidden');
            apiKeyInput.focus();
            return;
        }

        if (typeof window.showDirectoryPicker === 'undefined') {
            showToast('เบราว์เซอร์ของคุณไม่รองรับการซิงค์โฟลเดอร์ตรง กรุณาใช้การลากวาง หรือกด Ctrl+V วางแทน', 'error');
            return;
        }

        try {
            const dirHandle = await window.showDirectoryPicker();
            syncFolderName.innerText = dirHandle.name;
            syncFolderStatus.classList.remove('hidden');
            syncFolderBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg> เปลี่ยนโฟลเดอร์เครื่องสแกน...`;
            
            // Populate initial files to prevent double-processing on connect
            watchedFiles.clear();
            for await (const entry of dirHandle.values()) {
                if (entry.kind === 'file') {
                    const file = await entry.getFile();
                    if (file.type.startsWith('image/') || file.type === 'application/pdf') {
                        watchedFiles.add(`${entry.name}-${file.lastModified}`);
                    }
                }
            }

            showToast(`เชื่อมโยงโฟลเดอร์ "${dirHandle.name}" สำเร็จ ระบบจะดึงภาพหรือเอกสารใหม่มาอัตโนมัติ`, 'success');

            // Start monitoring interval
            if (watchInterval) clearInterval(watchInterval);
            watchInterval = setInterval(async () => {
                try {
                    const newFiles = [];
                    for await (const entry of dirHandle.values()) {
                        if (entry.kind === 'file') {
                            const file = await entry.getFile();
                            if (file.type.startsWith('image/') || file.type === 'application/pdf') {
                                const key = `${entry.name}-${file.lastModified}`;
                                if (!watchedFiles.has(key)) {
                                    watchedFiles.add(key);
                                    newFiles.push(file);
                                }
                            }
                        }
                    }
                    if (newFiles.length > 0) {
                        handleFiles(newFiles);
                        showToast(`ตรวจพบภาพสแกนใหม่ ${newFiles.length} รายการจากเครื่องสแกนอัตโนมัติ`, 'success');
                    }
                } catch (err) {
                    console.error("Error reading folder scans:", err);
                }
            }, 3000);

        } catch (err) {
            if (err.name !== 'AbortError') {
                console.error("Folder picker error: ", err);
                showToast('ไม่สามารถเชื่อมโยงโฟลเดอร์ได้: ' + err.message, 'error');
            }
        }
    });

    // File Drag and Drop events
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        handleFiles(files);
    });

    dropZone.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
        fileInput.value = ''; // Reset input to allow re-uploading same files
    });

    // Editable table events
    demoDataBtn.addEventListener('click', loadDemoData);

    addRowBtn.addEventListener('click', () => {
        addEmptyRow();
        showToast('เพิ่มแถวเปล่าเรียบร้อยแล้ว', 'success');
    });

    clearAllBtn.addEventListener('click', () => {
        if (rowCounter > 0) {
            if (confirm('คุณต้องการล้างข้อมูลนักเรียนทั้งหมดในตารางใช่หรือไม่?')) {
                clearTable();
                showToast('ล้างข้อมูลทั้งหมดแล้ว', 'info');
            }
        } else {
            showToast('ไม่มีข้อมูลที่จะลบ', 'warning');
        }
    });

    searchInput.addEventListener('input', () => {
        filterTable(searchInput.value.trim());
    });

    // Export events
    copyNamesBtn.addEventListener('click', copyNamesToClipboard);
    exportCsvBtn.addEventListener('click', exportToCsv);
    exportExcelBtn.addEventListener('click', exportToExcel);

    // Auto-save on manual edits
    tableBody.addEventListener('input', (e) => {
        if (e.target.classList.contains('editable')) {
            saveTableToStorage();
        }
    });

    // Re-sort when student ID finishes editing (blur)
    tableBody.addEventListener('blur', (e) => {
        if (e.target.classList.contains('col-student-id')) {
            sortTableByStudentId();
        }
    }, true);
}

// File Upload Processing
async function handleFiles(files) {
    if (!apiKey) {
        showToast('กรุณาระบุและบันทึก Gemini API Key ก่อนอัพโหลดรูปภาพ หรือเอกสาร', 'error');
        apiKeyInput.focus();
        return;
    }

    const validFiles = Array.from(files).filter(file => file.type.startsWith('image/') || file.type === 'application/pdf');
    if (validFiles.length === 0) {
        showToast('ไม่พบรูปภาพหรือไฟล์ PDF ที่รองรับ (กรุณาเลือกไฟล์รูปภาพหรือไฟล์ PDF)', 'error');
        return;
    }

    // Toggle processing dashboard visibility
    processingDashboard.classList.remove('hidden');

    for (let file of validFiles) {
        const queueId = 'item-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
        const fileObj = {
            id: queueId,
            file: file,
            status: 'waiting', // waiting, processing, success, error
            errorMsg: ''
        };

        processingQueue.push(fileObj);
        renderQueueItem(fileObj);
    }

    updateDashboardStatus();
    processQueue();
}

function renderQueueItem(item) {
    const itemEl = document.createElement('div');
    itemEl.className = 'queue-item';
    itemEl.id = item.id;

    const isPdf = item.file.type === 'application/pdf';
    const fileUrl = URL.createObjectURL(item.file);
    
    let thumbnailHtml = '';
    if (isPdf) {
        thumbnailHtml = `
            <div class="queue-thumbnail" style="display: flex; flex-direction: column; align-items: center; justify-content: center; background-color: #fee2e2; border-color: #fca5a5; color: #ef4444; font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 700; border-radius: 4px; line-height: 1;">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 2px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                PDF
            </div>
        `;
    } else {
        thumbnailHtml = `<img src="${fileUrl}" class="queue-thumbnail" alt="thumbnail">`;
    }

    itemEl.innerHTML = `
        ${thumbnailHtml}
        <div class="queue-details">
            <div class="queue-name">${item.file.name}</div>
            <div class="queue-status-text">
                  <span class="queue-status-icon">${icons.clock}</span>
                  <span class="status-label">อยู่ในคิว...</span>
            </div>
        </div>
        <div class="queue-status-badge status-waiting">รอการคัดแยก</div>
    `;

    queueList.appendChild(itemEl);
    
    // Revoke object URL after resource loads to free memory
    if (!isPdf) {
        const img = itemEl.querySelector('.queue-thumbnail');
        if (img) img.onload = () => URL.revokeObjectURL(fileUrl);
    } else {
        URL.revokeObjectURL(fileUrl);
    }
}

function updateQueueItemUI(id, status, errorMsg = '') {
    const itemEl = document.getElementById(id);
    if (!itemEl) return;

    const badge = itemEl.querySelector('.queue-status-badge');
    const iconContainer = itemEl.querySelector('.queue-status-icon');
    const label = itemEl.querySelector('.status-label');

    badge.className = `queue-status-badge status-${status}`;
    
    if (status === 'processing') {
        badge.innerText = 'กำลังสแกน';
        iconContainer.innerHTML = icons.spinner;
        label.innerText = 'กำลังประมวลผลด้วย AI...';
    } else if (status === 'success') {
        badge.innerText = 'สำเร็จ';
        iconContainer.innerHTML = icons.check;
        label.innerText = 'คัดแยกข้อมูลเสร็จสิ้น';
        // Auto fadeout success item after a while
        setTimeout(() => {
            itemEl.style.transition = 'opacity 0.5s ease';
            itemEl.style.opacity = '0.5';
        }, 5000);
    } else if (status === 'error') {
        badge.innerText = 'ล้มเหลว';
        iconContainer.innerHTML = icons.error;
        label.innerText = errorMsg || 'เกิดข้อผิดพลาดในการอ่านข้อมูล';
    }
}

function updateDashboardStatus() {
    const total = processingQueue.length;
    const completed = processingQueue.filter(item => item.status === 'success' || item.status === 'error').length;
    
    progressRatio.innerText = `${completed}/${total} ไฟล์`;
    
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    progressBar.style.width = `${percentage}%`;

    if (completed === total && total > 0) {
        setTimeout(() => {
            showToast(`ประมวลผลไฟล์ทั้งหมดเสร็จสิ้น (${completed} รายการ)`, 'success');
            // Reset queue so next uploads start fresh
            processingQueue = [];
            processingDashboard.classList.add('hidden');
            queueList.innerHTML = '';
        }, 1500);
    }
}

// Sequence Processing
async function processQueue() {
    if (activeIndex >= 0) return; // Already processing

    for (let i = 0; i < processingQueue.length; i++) {
        if (processingQueue[i].status === 'waiting') {
            // Wait 1.5s between files to respect API rate limits (except first file)
            if (i > 0) {
                await sleep(1500);
            }

            activeIndex = i;
            processingQueue[i].status = 'processing';
            updateQueueItemUI(processingQueue[i].id, 'processing');
            try {
                const result = await extractStudentData(processingQueue[i].file);
                processingQueue[i].status = 'success';
                updateQueueItemUI(processingQueue[i].id, 'success');
                
                // Add extracted student(s) to the table
                if (result && result.students && Array.isArray(result.students)) {
                    result.students.forEach(student => {
                        if (student.firstName || student.lastName) {
                            addRowToTable(student);
                        }
                    });
                } else if (result) {
                    // Fallback for single object structure if any
                    addRowToTable(result);
                }
            } catch (err) {
                console.error(err);
                processingQueue[i].status = 'error';
                updateQueueItemUI(processingQueue[i].id, 'error', err.message);
                showToast(`ไม่สามารถประมวลผลไฟล์ ${processingQueue[i].file.name} ได้: ${err.message}`, 'error');
            }

            updateDashboardStatus();
        }
    }
    
    activeIndex = -1; // Reset active indicator
}

// Convert image file to base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const base64String = reader.result.split(',')[1];
            resolve(base64String);
        };
        reader.onerror = error => reject(error);
    });
}

// Helper sleep promise
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Gemini API Call with auto-retry for Rate Limits (HTTP 429)
async function extractStudentData(file, retries = 3, delayMs = 5000) {
    const base64Data = await fileToBase64(file);
    const mimeType = file.type;

    const schema = {
        type: "OBJECT",
        properties: {
            students: {
                type: "ARRAY",
                description: "รายชื่อนักเรียนทุกคนที่พบในเอกสาร ปพ.1 (หากเอกสาร PDF มีหลายหน้า ให้แกะข้อมูลนักเรียนของแต่ละหน้าออกมารวมกันให้ครบทุกคน)",
                items: {
                    type: "OBJECT",
                    properties: {
                        studentId: { type: "STRING", description: "เลขประจำตัวนักเรียนที่ระบุในเอกสาร ปพ.1 เป็นตัวเลข 4-5 หลัก" },
                        prefix: { type: "STRING", description: "คำนำหน้านามของนักเรียน: บังคับใช้เฉพาะ 'เด็กชาย' (สำหรับนักเรียนชาย) หรือ 'เด็กหญิง' (สำหรับนักเรียนหญิง) เท่านั้น (ห้ามใช้ นาย, นางสาว, ด.ช., ด.ญ. หรือค่าอื่นๆ)" },
                        firstName: { type: "STRING", description: "ชื่อจริงของนักเรียน (ต้องเป็นภาษาไทยและใช้ตัวอักษรภาษาไทยเท่านั้น)" },
                        lastName: { type: "STRING", description: "นามสกุลของนักเรียน (ต้องเป็นภาษาไทยและใช้ตัวอักษรภาษาไทยเท่านั้น)" }
                    },
                    required: ["firstName", "lastName"]
                }
            }
        },
        required: ["students"]
    };

    const prompt = `
        คุณเป็นระบบ OCR สำหรับวิเคราะห์เอกสารใบปพ.1 (ระเบียนแสดงผลการเรียนของไทย) ที่มีความแม่นยำสูง
        หน้าที่หลักคือการ "อ่านตัวสะกดตามรูปภาพจริงทุกประการ" ห้ามเดาชื่อ ห้ามแก้ไขคำผิดเอง และห้ามแปลงคำเด็ดขาด
        
        กติกาการอ่านข้อความ (OCR Rules):
        1. อ่านและวิเคราะห์ไฟล์ภาพหรือเอกสาร PDF ที่ส่งให้ หากมีหลายหน้าให้แกะข้อมูลของแต่ละหน้าทุกคน
        2. ถอดข้อความชื่อจริง (firstName) และนามสกุล (lastName) ภาษาไทยอักษรต่ออักษร (เช่น สะกดมีตัวการันต์ สระลอย วรรณยุกต์ หรือสะกดแปลก ๆ ให้ลอกตามที่ปรากฏในใบจริง 100%)
        3. ห้ามแปล ห้ามคิดว่าชื่อพิมพ์ผิดแล้วไปแก้เองเด็ดขาด เช่น หากเขียนว่า "สรชัช" ห้ามแปลงเป็น "สุรชัช", "นราทร" ห้ามแก้เป็น "ณราทร"
        4. กำหนดคำนำหน้านาม (prefix) ตามเพศของนักเรียนในใบนั้นๆ: เพศชายให้ใช้คำว่า 'เด็กชาย' และเพศหญิงให้ใช้คำว่า 'เด็กหญิง' เท่านั้น (แปลง นาย/นางสาว/ด.ช./ด.ญ. ทุกแผ่นให้เป็น 'เด็กชาย' หรือ 'เด็กหญิง' ตามเพศของเจ้าตัว)
        5. สำหรับเลขประจำตัวนักเรียน (studentId) ให้ถอดรหัสตัวเลข 4-5 หลักจากช่องเลขประจำตัวให้ถูกต้องตรงตามเอกสาร
    `;

    const requestBody = {
        contents: [
            {
                parts: [
                    { text: prompt },
                    {
                        inlineData: {
                            mimeType: mimeType,
                            data: base64Data
                        }
                    }
                ]
            }
        ],
        generationConfig: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature: 0.0
        }
    };

    // Call using standard REST API with retry loop
    for (let attempt = 1; attempt <= retries; attempt++) {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (response.status === 429) {
            if (attempt === retries) {
                throw new Error("ข้อจำกัดการเรียกใช้งาน API เกินโควตาฟรี (Rate Limit) กรุณาเว้นช่วงสักครู่ หรือสลับใช้ API Key ตัวอื่น");
            }
            console.warn(`Gemini API 429 Rate Limit hit. Retrying attempt ${attempt}/${retries} in ${delayMs}ms...`);
            showToast(`ระบบอ่านข้อมูลหนาแน่น กำลังลองใหม่อีกครั้งใน ${delayMs/1000} วินาที... (รอบที่ ${attempt}/${retries})`, 'warning');
            await sleep(delayMs);
            delayMs *= 1.5; // Exponential backoff
            continue;
        }

        if (!response.ok) {
            const errJson = await response.json().catch(() => ({}));
            const errMsg = errJson?.error?.message || `HTTP error! Status: ${response.status}`;
            throw new Error(errMsg);
        }

        const data = await response.json();
        
        try {
            const textResult = data.candidates[0].content.parts[0].text;
            const parsedData = JSON.parse(textResult);
            return parsedData;
        } catch (e) {
            throw new Error("ล้มเหลวในการแกะโครงสร้างผลลัพธ์ JSON ของ AI: " + e.message);
        }
    }
}

// Table Management
function addRowToTable(data, bypassDuplicateCheck = false) {
    // Default Fallback
    const studentId = (data.studentId || '').trim();
    const prefix = (data.prefix || '').trim();
    const firstName = (data.firstName || '').trim();
    const lastName = (data.lastName || '').trim();

    // Check duplicates based on student ID (only if studentId is not empty and check not bypassed)
    if (studentId && !bypassDuplicateCheck) {
        const existingRows = tableBody.querySelectorAll('tr:not(.empty-row)');
        let isDuplicate = false;
        for (let row of existingRows) {
            const cellId = row.querySelector('.col-student-id').innerText.trim();
            if (cellId === studentId) {
                isDuplicate = true;
                break;
            }
        }
        if (isDuplicate) {
            console.log(`Skipped duplicate student ID: ${studentId}`);
            showToast(`ข้ามข้อมูลซ้ำ: เลขประจำตัว ${studentId} (${prefix}${firstName} ${lastName}) มีอยู่ในตารางแล้ว`, 'warning');
            return; // Skip adding the row
        }
    }

    // Hide empty state if visible
    if (rowCounter === 0) {
        emptyRow.classList.add('hidden');
    }

    rowCounter++;
    
    const tr = document.createElement('tr');
    tr.dataset.rowId = rowCounter;
    
    tr.innerHTML = `
        <td class="text-center row-number-cell">${rowCounter}</td>
        <td contenteditable="true" class="editable col-student-id">${studentId}</td>
        <td contenteditable="true" class="editable col-prefix">${prefix}</td>
        <td contenteditable="true" class="editable col-firstname">${firstName}</td>
        <td contenteditable="true" class="editable col-lastname">${lastName}</td>
        <td class="row-actions-cell">
            <button type="button" class="btn-row-action delete-row-btn" title="ลบแถวนี้">
                ${icons.delete}
            </button>
        </td>
    `;

    tableBody.appendChild(tr);
    updateRowCount();
    sortTableByStudentId();

    // Row Delete event listener
    tr.querySelector('.delete-row-btn').addEventListener('click', () => {
        tr.remove();
        renumberRows();
        updateRowCount();
        saveTableToStorage();
        showToast('ลบแถวเรียบร้อยแล้ว', 'info');
    });
}

// Storage operations
function saveTableToStorage() {
    const data = getTableData();
    localStorage.setItem('pakpoon_students_table', JSON.stringify(data));
}

function loadSavedTableData() {
    const savedData = localStorage.getItem('pakpoon_students_table');
    if (savedData) {
        try {
            const students = JSON.parse(savedData);
            if (Array.isArray(students) && students.length > 0) {
                // Bypass duplicate checking when reloading saved data to populate properly
                students.forEach(student => addRowToTable(student, true));
                showToast(`กู้คืนข้อมูลนักเรียนล่าสุด ${students.length} รายการแล้ว`, 'info');
            }
        } catch (e) {
            console.error("Failed to load saved table data:", e);
        }
    }
}

function addEmptyRow() {
    addRowToTable({
        studentId: '',
        prefix: '',
        firstName: '',
        lastName: ''
    });
}

function renumberRows() {
    const rows = tableBody.querySelectorAll('tr:not(.empty-row)');
    rowCounter = 0;
    rows.forEach((row) => {
        rowCounter++;
        row.querySelector('.row-number-cell').innerText = rowCounter;
        row.dataset.rowId = rowCounter;
    });
}

function sortTableByStudentId() {
    const rows = Array.from(tableBody.querySelectorAll('tr:not(.empty-row)'));
    if (rows.length <= 1) return;
    
    rows.sort((a, b) => {
        const idA = a.querySelector('.col-student-id').innerText.trim();
        const idB = b.querySelector('.col-student-id').innerText.trim();
        
        if (!idA && !idB) return 0;
        if (!idA) return 1;
        if (!idB) return -1;
        
        const numA = parseInt(idA, 10);
        const numB = parseInt(idB, 10);
        
        if (!isNaN(numA) && !isNaN(numB)) {
            return numA - numB;
        }
        return idA.localeCompare(idB, 'th', { sensitivity: 'base', numeric: true });
    });
    
    rows.forEach(row => tableBody.appendChild(row));
    renumberRows();
    saveTableToStorage();
}

function updateRowCount() {
    const count = tableBody.querySelectorAll('tr:not(.empty-row)').length;
    rowCountBadge.innerText = `${count} รายการ`;
    
    if (count === 0) {
        emptyRow.classList.remove('hidden');
        rowCounter = 0;
    } else {
        emptyRow.classList.add('hidden');
    }
}

function clearTable() {
    const rows = tableBody.querySelectorAll('tr:not(.empty-row)');
    rows.forEach(row => row.remove());
    updateRowCount();
    localStorage.removeItem('pakpoon_students_table');
}

function loadDemoData() {
    const mockStudents = [
        {
            studentId: '5900',
            prefix: 'เด็กชาย',
            firstName: 'เอกพล',
            lastName: 'วิเชียรจิตร'
        },
        {
            studentId: '5901',
            prefix: 'เด็กหญิง',
            firstName: 'วิภา',
            lastName: 'แก้วมณี'
        },
        {
            studentId: '5902',
            prefix: 'นาย',
            firstName: 'ธนา',
            lastName: 'ทองดี'
        }
    ];

    clearTable();

    mockStudents.forEach(student => addRowToTable(student));
    showToast('โหลดข้อมูลตัวอย่างสำเร็จแล้ว ทดลองแก้ไขหรือส่งออกไฟล์ได้ทันที', 'success');
}

function filterTable(query) {
    const cleanQuery = query.toLowerCase();
    const rows = tableBody.querySelectorAll('tr:not(.empty-row)');
    let visibleCount = 0;

    rows.forEach((row) => {
        const studentId = row.querySelector('.col-student-id').innerText.toLowerCase();
        const prefix = row.querySelector('.col-prefix').innerText.toLowerCase();
        const firstname = row.querySelector('.col-firstname').innerText.toLowerCase();
        const lastname = row.querySelector('.col-lastname').innerText.toLowerCase();
        const fullnameCombined = (prefix + firstname + ' ' + lastname).toLowerCase();

        if (studentId.includes(cleanQuery) || 
            firstname.includes(cleanQuery) || 
            lastname.includes(cleanQuery) || 
            fullnameCombined.includes(cleanQuery)) {
            row.classList.remove('hidden');
            visibleCount++;
        } else {
            row.classList.add('hidden');
        }
    });

    // Update row count badge with search details
    if (cleanQuery) {
        rowCountBadge.innerText = `เจอ ${visibleCount} จาก ${rows.length} รายการ`;
    } else {
        rowCountBadge.innerText = `${rows.length} รายการ`;
    }
}

// Exports Logic
function getTableData() {
    const rows = tableBody.querySelectorAll('tr:not(.empty-row)');
    const dataList = [];
    
    rows.forEach((row) => {
        dataList.push({
            studentId: row.querySelector('.col-student-id').innerText.trim(),
            prefix: row.querySelector('.col-prefix').innerText.trim(),
            firstName: row.querySelector('.col-firstname').innerText.trim(),
            lastName: row.querySelector('.col-lastname').innerText.trim()
        });
    });
    
    return dataList;
}

function copyNamesToClipboard() {
    const data = getTableData();
    if (data.length === 0) {
        showToast('ไม่มีข้อมูลในตารางที่จะคัดลอก', 'warning');
        return;
    }

    // Join only Full Names with line breaks
    const nameList = data.map(item => `${item.prefix}${item.firstName} ${item.lastName}`.trim()).filter(name => name !== '').join('\n');
    
    if (!nameList) {
        showToast('ไม่มีชื่อของนักเรียนในตารางที่จะคัดลอก', 'warning');
        return;
    }

    navigator.clipboard.writeText(nameList)
        .then(() => {
            showToast('คัดลอกรายชื่อทั้งหมดลงคลิปบอร์ดแล้ว พร้อมสำหรับวางใน Excel/Sheets', 'success');
        })
        .catch(err => {
            console.error('Failed to copy names: ', err);
            showToast('เกิดข้อผิดพลาดในการคัดลอกข้อมูล', 'error');
        });
}

function exportToCsv() {
    const data = getTableData();
    if (data.length === 0) {
        showToast('ไม่มีข้อมูลในตารางที่จะส่งออก CSV', 'warning');
        return;
    }

    const headers = ['ลำดับ', 'เลขประจำตัว', 'คำนำหน้า', 'ชื่อจริง', 'นามสกุล'];
    const csvRows = [headers.join(',')];

    data.forEach((item, index) => {
        const row = [
            index + 1,
            `"${item.studentId.replace(/"/g, '""')}"`,
            `"${item.prefix.replace(/"/g, '""')}"`,
            `"${item.firstName.replace(/"/g, '""')}"`,
            `"${item.lastName.replace(/"/g, '""')}"`
        ];
        csvRows.push(row.join(','));
    });

    const csvContent = "\ufeff" + csvRows.join("\n"); // Include BOM for proper Thai display in Excel
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    
    const dateStr = new Date().toISOString().slice(0, 10);
    link.setAttribute("download", `รายชื่อนักเรียน_ปพ1_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('ดาวน์โหลดไฟล์ CSV สำเร็จ', 'success');
}

function exportToExcel() {
    const data = getTableData();
    if (data.length === 0) {
        showToast('ไม่มีข้อมูลในตารางที่จะส่งออก Excel', 'warning');
        return;
    }

    if (typeof XLSX === 'undefined') {
        showToast('ไม่พบไลบรารี SheetJS กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต', 'error');
        return;
    }

    // Format data for sheet
    const sheetData = data.map((item, index) => ({
        'ลำดับ': index + 1,
        'เลขประจำตัว': item.studentId,
        'คำนำหน้า': item.prefix,
        'ชื่อจริง': item.firstName,
        'นามสกุล': item.lastName
    }));

    const worksheet = XLSX.utils.json_to_sheet(sheetData);
    
    // Set column widths roughly
    const wscols = [
        { wch: 6 },  // ลำดับ
        { wch: 15 }, // เลขประจำตัว
        { wch: 12 }, // คำนำหน้า
        { wch: 20 }, // ชื่อจริง
        { wch: 20 }  // นามสกุล
    ];
    worksheet['!cols'] = wscols;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "รายชื่อนักเรียน ปพ.1");

    const dateStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `รายชื่อนักเรียน_ปพ1_${dateStr}.xlsx`);
    
    showToast('ดาวน์โหลดไฟล์ Excel (.xlsx) สำเร็จ', 'success');
}
