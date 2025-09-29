/**
 * 错误处理模块 - 处理各种错误情况和用户反馈
 */

class ErrorHandler {
    constructor() {
        this.initGlobalErrorHandling();
    }

    /**
     * 初始化全局错误处理
     */
    initGlobalErrorHandling() {
        // 捕获未处理的Promise错误
        window.addEventListener('unhandledrejection', (event) => {
            console.error('未处理的Promise错误:', event.reason);
            this.handleError(event.reason);
        });
        
        // 捕获全局JavaScript错误
        window.addEventListener('error', (event) => {
            console.error('JavaScript错误:', event.error);
            this.handleError(event.error);
        });
    }

    /**
     * 处理错误
     * @param {Error} error - 错误对象
     */
    handleError(error) {
        // 显示用户友好的错误消息
        utils.showNotification('error', this.getUserFriendlyMessage(error));
        
        // 记录错误（在实际应用中可能会发送到服务器）
        this.logError(error);
        
        // 尝试恢复
        this.attemptRecovery(error);
    }

    /**
     * 获取用户友好的错误消息
     * @param {Error} error - 错误对象
     * @returns {string} - 用户友好的错误消息
     */
    getUserFriendlyMessage(error) {
        // 网络错误
        if (error.name === 'NetworkError' || error.message.includes('network') || error.message.includes('连接')) {
            return '网络连接出现问题，请检查您的网络连接并重试';
        }
        
        // API错误
        if (error.message.includes('API') || error.message.includes('服务器')) {
            return '服务器暂时无法响应，请稍后再试';
        }
        
        // 验证错误
        if (error.message.includes('验证') || error.message.includes('valid')) {
            return '验证失败，请检查您的输入并重试';
        }
        
        // 注册错误
        if (error.message.includes('注册') || error.message.includes('register')) {
            return '注册过程中出现问题，我们将尝试其他方法';
        }
        
        // 默认错误消息
        return '操作过程中出现错误，请重试';
    }

    /**
     * 记录错误
     * @param {Error} error - 错误对象
     */
    logError(error) {
        // 在实际应用中，这里可能会将错误发送到服务器
        console.error('错误详情:', {
            message: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        });
    }

    /**
     * 尝试恢复
     * @param {Error} error - 错误对象
     */
    attemptRecovery(error) {
        // 网络错误恢复
        if (error.name === 'NetworkError' || error.message.includes('network') || error.message.includes('连接')) {
            this.showOfflineMode();
            return;
        }
        
        // API错误恢复
        if (error.message.includes('API') || error.message.includes('服务器')) {
            // 可以尝试使用备用API或本地模拟
            return;
        }
        
        // 注册错误恢复
        if (error.message.includes('注册') || error.message.includes('register')) {
            // 可以提示用户尝试其他注册方法
            this.suggestAlternativeRegistration();
            return;
        }
    }

    /**
     * 显示离线模式
     */
    showOfflineMode() {
        utils.showNotification('warning', '您似乎处于离线状态，我们将尝试在网络恢复后继续');
        
        // 监听网络恢复
        window.addEventListener('online', () => {
            utils.showNotification('success', '网络已恢复，您可以继续操作');
        }, { once: true });
    }

    /**
     * 建议替代注册方法
     */
    suggestAlternativeRegistration() {
        const registrationContainer = document.querySelector('.registration-container');
        
        if (registrationContainer) {
            // 创建提示元素
            const suggestionElement = document.createElement('div');
            suggestionElement.className = 'registration-suggestion';
            suggestionElement.innerHTML = `
                <h3>注册遇到问题？</h3>
                <p>您可以尝试以下方法：</p>
                <ul>
                    <li>使用不同的网络环境（如手机热点）</li>
                    <li>尝试使用不同的浏览器</li>
                    <li>清除浏览器缓存后重试</li>
                    <li>使用无痕模式访问</li>
                </ul>
                <button class="btn secondary-btn" id="retry-registration">重试注册</button>
            `;
            
            // 添加到容器
            registrationContainer.appendChild(suggestionElement);
            
            // 添加重试按钮事件
            const retryBtn = document.getElementById('retry-registration');
            if (retryBtn) {
                retryBtn.addEventListener('click', () => {
                    suggestionElement.remove();
                    // 重置表单
                    document.getElementById('registration-form').reset();
                });
            }
        }
    }

    /**
     * 处理表单验证错误
     * @param {string} fieldId - 字段ID
     * @param {string} message - 错误消息
     */
    handleValidationError(fieldId, message) {
        const field = document.getElementById(fieldId);
        
        if (field) {
            // 添加错误类
            field.classList.add('error');
            
            // 显示错误消息
            let errorElement = field.parentElement.querySelector('.error-message');
            
            if (!errorElement) {
                errorElement = document.createElement('div');
                errorElement.className = 'error-message';
                field.parentElement.appendChild(errorElement);
            }
            
            errorElement.textContent = message;
            
            // 聚焦到错误字段
            field.focus();
            
            // 添加输入事件监听器，在用户修改时清除错误
            field.addEventListener('input', () => {
                this.clearValidationError(fieldId);
            }, { once: true });
        }
    }

    /**
     * 清除表单验证错误
     * @param {string} fieldId - 字段ID
     */
    clearValidationError(fieldId) {
        const field = document.getElementById(fieldId);
        
        if (field) {
            // 移除错误类
            field.classList.remove('error');
            
            // 移除错误消息
            const errorElement = field.parentElement.querySelector('.error-message');
            if (errorElement) {
                errorElement.remove();
            }
        }
    }

    /**
     * 处理API错误
     * @param {Object} error - API错误对象
     * @param {Function} retryCallback - 重试回调函数
     */
    handleAPIError(error, retryCallback) {
        // 显示错误通知
        utils.showNotification('error', this.getUserFriendlyMessage(error));
        
        // 记录错误
        this.logError(error);
        
        // 如果是网络错误或服务器错误，显示重试按钮
        if (error.status >= 500 || error.name === 'NetworkError') {
            const retryButton = document.createElement('button');
            retryButton.className = 'retry-button btn primary-btn';
            retryButton.textContent = '重试';
            retryButton.addEventListener('click', () => {
                retryButton.remove();
                if (typeof retryCallback === 'function') {
                    retryCallback();
                }
            });
            
            // 添加到页面
            document.body.appendChild(retryButton);
            
            // 5秒后自动移除
            setTimeout(() => {
                if (document.body.contains(retryButton)) {
                    retryButton.remove();
                }
            }, 5000);
        }
    }
}

// 当DOM加载完成后初始化错误处理
document.addEventListener('DOMContentLoaded', () => {
    window.errorHandler = new ErrorHandler();
});