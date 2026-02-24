// State Management
let isInternalUser = false;
let userAccount = '';

// DOM Elements
const userRoleText = document.getElementById('userRoleText');
const logoutBtn = document.getElementById('logoutBtn');
const internalLoginBtn = document.getElementById('internalLoginBtn');
const scanBtn = document.getElementById('scanBtn');
const mainScreen = document.getElementById('mainScreen');

// Login Modal Elements
const loginModal = document.getElementById('loginModal');
const closeLoginBtn = document.getElementById('closeLoginBtn');
const loginForm = document.getElementById('loginForm');
const adAccountInput = document.getElementById('adAccount');
const adPasswordInput = document.getElementById('adPassword');
const loginErrorMsg = document.getElementById('loginErrorMsg');

// Result Screen Elements
const resultScreen = document.getElementById('resultScreen');
const resultTitle = document.getElementById('resultTitle');
const resultMsg = document.getElementById('resultMsg');
const resultDetails = document.getElementById('resultDetails');
const resultErrorDetails = document.getElementById('resultErrorDetails');
const scanNextBtn = document.getElementById('scanNextBtn');
const backHomeBtn = document.getElementById('backHomeBtn');

// Scanner Screen Elements
const scannerScreen = document.getElementById('scannerScreen');
const closeScannerBtn = document.getElementById('closeScannerBtn');
const cameraStream = document.getElementById('cameraStream');
let streamRef = null;
let scanTimeout = null;

// Language Select
const langSelect = document.getElementById('langSelect');

// -- Event Listeners --

// Open/Close Login Modal
internalLoginBtn.addEventListener('click', () => {
    loginModal.classList.remove('hidden');
    adAccountInput.value = '';
    adPasswordInput.value = '';
    loginErrorMsg.classList.add('hidden');
    adAccountInput.focus();
});

closeLoginBtn.addEventListener('click', () => {
    loginModal.classList.add('hidden');
});

// Handle Login Submit
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const account = adAccountInput.value.trim();
    const password = adPasswordInput.value.trim();

    // Mock Validation: Success if password is not empty
    if (account && password) {
        if (password.length < 3) {
            // Simulate error
            loginErrorMsg.classList.remove('hidden');
        } else {
            // Success
            isInternalUser = true;
            userAccount = account;
            updateUIState();
            loginModal.classList.add('hidden');
        }
    }
});

// Logout
logoutBtn.addEventListener('click', () => {
    isInternalUser = false;
    userAccount = '';
    updateUIState();
});

// Scan Button (Open Camera)
scanBtn.addEventListener('click', async () => {
    mainScreen.classList.add('hidden');
    resultScreen.classList.add('hidden');
    scannerScreen.classList.remove('hidden');

    try {
        // Request camera access (prefer environment facing camera for mobile)
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment" }
        });
        cameraStream.srcObject = stream;
        streamRef = stream;

        // Simulate a scanning delay of 2.5 seconds
        scanTimeout = setTimeout(() => {
            handleScanSuccess();
        }, 2500);

    } catch (err) {
        console.error("Camera access failed:", err);
        // Fallback or show error if camera fails
        alert("無法存取相機，已自動跳轉至測試結果。");
        handleScanSuccess();
    }
});

closeScannerBtn.addEventListener('click', () => {
    stopCameraStream();
    scannerScreen.classList.add('hidden');
    mainScreen.classList.remove('hidden');
});

// Result screen navigation
scanNextBtn.addEventListener('click', () => {
    // Just trigger scan logic again directly
    scanBtn.click();
});

backHomeBtn.addEventListener('click', () => {
    resultScreen.classList.add('hidden');
    mainScreen.classList.remove('hidden');
});

// Language Switch (Mock implementation)
langSelect.addEventListener('change', (e) => {
    // In a real app, this would load i18n JSON values.
    // For prototype, we just log it.
    console.log(`Language switched to: ${e.target.value}`);
});


// -- Functions --

function stopCameraStream() {
    if (streamRef) {
        streamRef.getTracks().forEach(track => track.stop());
        streamRef = null;
    }
    if (scanTimeout) {
        clearTimeout(scanTimeout);
        scanTimeout = null;
    }
}

function handleScanSuccess() {
    stopCameraStream();
    scannerScreen.classList.add('hidden');
    resultScreen.classList.remove('hidden');

    // Simulate API Call & Outcome
    // Randomize result based on Math.random (70% PASS, 30% NG)
    const isPass = Math.random() > 0.3;

    if (isPass) {
        showSuccessResult();
    } else {
        // Pick a random error code (01, 02, 03)
        const errCodes = ['01', '02', '03'];
        const randomErr = errCodes[Math.floor(Math.random() * errCodes.length)];
        showErrorResult(randomErr);
    }
}

function updateUIState() {
    if (isInternalUser) {
        userRoleText.textContent = `內部人員: ${userAccount}`;
        logoutBtn.classList.remove('hidden');
        internalLoginBtn.classList.add('hidden');
    } else {
        userRoleText.textContent = `一般使用者`;
        logoutBtn.classList.add('hidden');
        internalLoginBtn.classList.remove('hidden');
    }
}

function showSuccessResult() {
    resultTitle.textContent = "驗證成功";
    resultTitle.className = "result-pass";
    resultMsg.textContent = "PASS (00: 無異常)";

    // Reset displays
    resultErrorDetails.classList.add('hidden');

    if (isInternalUser) {
        // Internal user sees the details table
        resultDetails.classList.remove('hidden');
    } else {
        // General user only sees PASS
        resultDetails.classList.add('hidden');
    }
}

function showErrorResult(errorCode) {
    resultTitle.textContent = "驗證失敗";
    resultTitle.className = "result-ng";

    // Reset displays
    resultDetails.classList.add('hidden');
    resultErrorDetails.classList.add('hidden');

    let errorDesc = "";
    switch (errorCode) {
        case '01': errorDesc = "二維條碼資料有誤"; break;
        case '02': errorDesc = "輸入的序號不存在"; break;
        case '03': errorDesc = "比對標籤資料異常: 料號不符"; break;
        default: errorDesc = "系統錯誤";
    }

    if (isInternalUser) {
        resultMsg.textContent = `錯誤代碼: ${errorCode}`;

        const errBox = resultErrorDetails.querySelector('.error-box');
        errBox.innerHTML = `<strong>錯誤代碼: ${errorCode}</strong><p>訊息: ${errorDesc}</p>`;
        resultErrorDetails.classList.remove('hidden');

        // Special Case: Code 03 shows the table details + error
        if (errorCode === '03') {
            resultDetails.classList.remove('hidden');
            // Normally we'd inject WRONG vs RIGHT data here based on spec
        }
    } else {
        // General user just sees generic NG
        resultMsg.textContent = "NG";
    }
}

// Initialize
updateUIState();
