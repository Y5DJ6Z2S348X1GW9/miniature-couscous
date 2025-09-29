/**
 * 工具函数库
 */

// 显示通知
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    const notificationMessage = notification.querySelector('.notification-message');
    const notificationIcon = notification.querySelector('.notification-icon');
    
    // 设置消息
    notificationMessage.textContent = message;
    
    // 设置图标
    notification.className = 'notification';
    notification.classList.add(type);
    
    if (type === 'success') {
        notificationIcon.className = 'notification-icon fas fa-check-circle';
    } else if (type === 'error') {
        notificationIcon.className = 'notification-icon fas fa-exclamation-circle';
    } else if (type === 'warning') {
        notificationIcon.className = 'notification-icon fas fa-exclamation-triangle';
    } else {
        notificationIcon.className = 'notification-icon fas fa-info-circle';
    }
    
    // 显示通知
    notification.style.display = 'flex';
    
    // 5秒后自动关闭
    setTimeout(() => {
        notification.style.display = 'none';
    }, 5000);
}

// 显示加载动画
function showLoading(message = '正在处理，请稍候...') {
    const loadingOverlay = document.getElementById('loading-overlay');
    const loadingText = loadingOverlay.querySelector('.loading-text');
    
    loadingText.textContent = message;
    loadingOverlay.style.display = 'flex';
}

// 隐藏加载动画
function hideLoading() {
    const loadingOverlay = document.getElementById('loading-overlay');
    loadingOverlay.style.display = 'none';
}

// 显示错误消息
function showError(element, message) {
    const errorElement = element.parentElement.querySelector('.error-message');
    errorElement.textContent = message;
    element.classList.add('error');
}

// 清除错误消息
function clearError(element) {
    const errorElement = element.parentElement.querySelector('.error-message');
    errorElement.textContent = '';
    element.classList.remove('error');
}

// 随机生成字符串
function generateRandomString(length) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    
    return result;
}

// 延迟函数
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// 获取表单数据
function getFormData(formElement) {
    const formData = new FormData(formElement);
    const data = {};
    
    for (const [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    return data;
}

// 检查是否为移动设备
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// 检查浏览器类型
function getBrowserInfo() {
    const userAgent = navigator.userAgent;
    let browserName;
    let browserVersion;
    
    if (userAgent.match(/chrome|chromium|crios/i)) {
        browserName = "Chrome";
    } else if (userAgent.match(/firefox|fxios/i)) {
        browserName = "Firefox";
    } else if (userAgent.match(/safari/i)) {
        browserName = "Safari";
    } else if (userAgent.match(/opr\//i)) {
        browserName = "Opera";
    } else if (userAgent.match(/edg/i)) {
        browserName = "Edge";
    } else if (userAgent.match(/msie|trident/i)) {
        browserName = "IE";
    } else {
        browserName = "Unknown";
    }
    
    // 提取版本号
    const match = userAgent.match(/(chrome|firefox|safari|opr|edg|msie|rv)[\s/:](\d+(\.\d+)?)/i);
    browserVersion = match ? match[2] : "Unknown";
    
    return {
        name: browserName,
        version: browserVersion
    };
}

// 检查网络状态
function checkNetworkStatus() {
    return navigator.onLine;
}

// 获取随机用户代理
function getRandomUserAgent() {
    const userAgents = [
        // Chrome
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/92.0.4515.107 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Safari/537.36',
        // Firefox
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:89.0) Gecko/20100101 Firefox/89.0',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:89.0) Gecko/20100101 Firefox/89.0',
        // Edge
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36 Edg/91.0.864.59',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36 Edg/91.0.864.59'
    ];
    
    return userAgents[Math.floor(Math.random() * userAgents.length)];
}

// 检测是否使用了代理或VPN
function detectProxy() {
    // 这只是一个简单的检测，实际上很难100%准确检测
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const language = navigator.language;
    const languages = navigator.languages;
    
    // 检查时区与语言是否匹配
    // 这只是一个简化的示例，实际上需要更复杂的逻辑
    const timezoneRegion = timezone.split('/')[0];
    const languageRegion = language.split('-')[1] || language;
    
    // 返回可能性评估
    return {
        usingProxy: false, // 默认假设没有使用代理
        confidence: 'low', // 置信度低
        details: {
            timezone,
            language,
            languages
        }
    };
}

// 导出工具函数
window.utils = {
    showNotification,
    showLoading,
    hideLoading,
    showError,
    clearError,
    generateRandomString,
    delay,
    getFormData,
    isMobileDevice,
    getBrowserInfo,
    checkNetworkStatus,
    getRandomUserAgent,
    detectProxy
};