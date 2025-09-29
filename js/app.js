/**
 * 主应用逻辑 - 处理表单提交和注册流程
 */

class OutlookRegistrationApp {
    constructor() {
        this.formData = {};
        this.apiService = new OutlookAPIService();
        this.autoFill = new AutoFill();
        this.errorHandler = new ErrorHandler();
        this.validator = new FormValidator();
        
        // 设置API服务回调
        this.apiService.setProgressUpdateCallback(this.updateProgressBar.bind(this));
        this.apiService.setStatusUpdateCallback(this.updateStatusMessage.bind(this));
        
        this.initEventListeners();
        this.initThemeToggle();
    }

    /**
     * 初始化事件监听器
     */
    initEventListeners() {
        // 自动填充按钮
        const autoFillButton = document.getElementById('auto-fill-button');
        if (autoFillButton) {
            autoFillButton.addEventListener('click', () => this.handleAutoFill());
        }

        // 表单提交
        const registrationForm = document.getElementById('registration-form');
        if (registrationForm) {
            registrationForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // 注册按钮
        const registerButton = document.getElementById('register-button');
        if (registerButton) {
            registerButton.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleRegistration();
            });
        }

        // 邮箱检查
        const emailInput = document.getElementById('email-prefix');
        if (emailInput) {
            emailInput.addEventListener('blur', () => this.checkEmailAvailability());
        }

        // 发送验证码
        const sendCodeBtn = document.getElementById('send-code-btn');
        if (sendCodeBtn) {
            sendCodeBtn.addEventListener('click', () => this.sendVerificationCode());
        }

        // 条款和隐私链接
        const termsLink = document.getElementById('terms-link');
        const privacyLink = document.getElementById('privacy-link');
        const closeModalBtns = document.querySelectorAll('.close-modal');
        
        if (termsLink) {
            termsLink.addEventListener('click', () => this.openModal('terms-modal'));
        }

        if (privacyLink) {
            privacyLink.addEventListener('click', () => this.openModal('privacy-modal'));
        }

        if (closeModalBtns) {
            closeModalBtns.forEach(btn => {
                btn.addEventListener('click', () => this.closeAllModals());
            });
        }

        // 帮助按钮
        const helpToggle = document.getElementById('help-toggle');
        const helpSection = document.getElementById('help-section');

        if (helpToggle && helpSection) {
            helpToggle.addEventListener('click', () => {
                helpSection.classList.toggle('active');
            });
        }

        // 点击页面其他地方关闭帮助
        document.addEventListener('click', (e) => {
            if (helpSection && helpSection.classList.contains('active') && 
                !helpSection.contains(e.target) && e.target !== helpToggle) {
                helpSection.classList.remove('active');
            }
        });
    }

    /**
     * 初始化主题切换
     */
    initThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            // 检查本地存储中的主题设置
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'dark') {
                document.body.classList.add('dark-theme');
                themeToggle.checked = true;
            }

            // 监听主题切换
            themeToggle.addEventListener('change', () => {
                if (themeToggle.checked) {
                    document.body.classList.add('dark-theme');
                    localStorage.setItem('theme', 'dark');
                } else {
                    document.body.classList.remove('dark-theme');
                    localStorage.setItem('theme', 'light');
                }
            });
        }
    }
    
    /**
     * 处理自动填充按钮点击
     */
    handleAutoFill() {
        this.autoFill.fillAllFields();
        this.highlightFilledFields();
        this.updateStatusMessage('所有字段已自动填充，请点击注册按钮完成注册');
    }
    
    /**
     * 高亮显示已填充的字段
     */
    highlightFilledFields() {
        const inputs = document.querySelectorAll('input, select');
        inputs.forEach(input => {
            if (input.value) {
                input.classList.add('filled');
                setTimeout(() => {
                    input.classList.remove('filled');
                }, 2000);
            }
        });
    }
    
    /**
     * 处理注册流程
     */
    handleRegistration() {
        try {
            // 显示加载状态
            this.showLoading(true);
            this.updateStatusMessage('正在开始注册流程...');
            
            // 收集表单数据
            this.collectFormData();
            
            // 验证表单数据
            if (!this.validateForm()) {
                this.showLoading(false);
                return;
            }
            
            // 开始注册流程
            this.startRegistrationProcess();
        } catch (error) {
            this.errorHandler.handleError(error);
            this.showLoading(false);
            this.updateStatusMessage('注册过程中发生错误，请重试');
        }
    }
    
    /**
     * 收集表单数据
     */
    collectFormData() {
        // 个人信息
        this.formData.firstName = document.getElementById('first-name').value;
        this.formData.lastName = document.getElementById('last-name').value;
        this.formData.birthDate = document.getElementById('birth-date').value;
        this.formData.country = document.getElementById('country').value;
        
        // 账户信息
        this.formData.emailPrefix = document.getElementById('email-prefix').value;
        this.formData.emailDomain = document.getElementById('email-domain').value;
        this.formData.password = document.getElementById('password').value;
        this.formData.phone = document.getElementById('phone').value;
        
        // 验证信息
        this.formData.verificationCode = document.getElementById('verification-code').value;
    }
    
    /**
     * 验证表单数据
     * @returns {boolean} 验证是否通过
     */
    validateForm() {
        // 验证个人信息
        if (!this.validator.validateName(this.formData.firstName)) {
            this.updateStatusMessage('请输入有效的名字');
            return false;
        }
        if (!this.validator.validateName(this.formData.lastName)) {
            this.updateStatusMessage('请输入有效的姓氏');
            return false;
        }
        
        if (!this.validator.validateDate(this.formData.birthDate)) {
            this.updateStatusMessage('请输入有效的出生日期');
            return false;
        }
        
        // 验证账户信息
        if (!this.validator.validateEmailPrefix(this.formData.emailPrefix)) {
            this.updateStatusMessage('请输入有效的邮箱前缀');
            return false;
        }
        
        if (!this.validator.validatePassword(this.formData.password)) {
            this.updateStatusMessage('密码必须包含字母、数字和特殊字符，长度至少8位');
            return false;
        }
        
        if (!this.validator.validatePhone(this.formData.phone)) {
            this.updateStatusMessage('请输入有效的手机号码');
            return false;
        }
        
        // 验证码验证
        if (!this.validator.validateVerificationCode(this.formData.verificationCode)) {
            this.updateStatusMessage('请输入有效的验证码');
            return false;
        }
        
        return true;
    }
    
    /**
     * 开始注册流程
     */
    startRegistrationProcess() {
        this.updateProgressBar(10);
        this.updateStatusMessage('正在检查邮箱可用性...');
        
        // 检查邮箱可用性
        this.apiService.checkEmailAvailability(this.formData.emailPrefix, this.formData.emailDomain)
            .then(() => {
                this.updateProgressBar(30);
                this.updateStatusMessage('正在发送验证码...');
                return this.apiService.sendVerificationCode(this.formData.phone);
            })
            .then(() => {
                this.updateProgressBar(50);
                this.updateStatusMessage('正在验证验证码...');
                return this.apiService.verifyCode(this.formData.verificationCode);
            })
            .then(() => {
                this.updateProgressBar(70);
                this.updateStatusMessage('正在注册账户...');
                return this.apiService.registerAccount(this.formData);
            })
            .then(() => {
                this.updateProgressBar(100);
                this.updateStatusMessage('注册成功！您的Outlook邮箱已创建');
                this.showRegistrationSuccess();
            })
            .catch(error => {
                this.errorHandler.handleError(error);
                this.updateStatusMessage(`注册失败: ${error.message}`);
            })
            .finally(() => {
                this.showLoading(false);
            });
    }
    
    /**
     * 检查邮箱可用性
     */
    checkEmailAvailability() {
        const emailPrefix = document.getElementById('email-prefix').value;
        const emailDomain = document.getElementById('email-domain').value;
        
        if (!emailPrefix) return;
        
        this.updateStatusMessage('正在检查邮箱可用性...');
        this.apiService.checkEmailAvailability(emailPrefix, emailDomain)
            .then(() => {
                this.updateStatusMessage('邮箱可用');
            })
            .catch(error => {
                this.updateStatusMessage(`邮箱不可用: ${error.message}`);
            });
    }
    
    /**
     * 发送验证码
     */
    sendVerificationCode() {
        const phone = document.getElementById('phone').value;
        
        if (!phone) {
            this.updateStatusMessage('请输入手机号码');
            return;
        }
        
        this.updateStatusMessage('正在发送验证码...');
        this.apiService.sendVerificationCode(phone)
            .then(() => {
                this.updateStatusMessage('验证码已发送');
                this.startVerificationCodeCountdown();
            })
            .catch(error => {
                this.updateStatusMessage(`验证码发送失败: ${error.message}`);
            });
    }
    
    /**
     * 开始验证码倒计时
     */
    startVerificationCodeCountdown() {
        const sendCodeBtn = document.getElementById('send-code-btn');
        if (!sendCodeBtn) return;
        
        let countdown = 60;
        sendCodeBtn.disabled = true;
        
        const timer = setInterval(() => {
            sendCodeBtn.textContent = `重新发送(${countdown}s)`;
            countdown--;
            
            if (countdown < 0) {
                clearInterval(timer);
                sendCodeBtn.disabled = false;
                sendCodeBtn.textContent = '发送验证码';
            }
        }, 1000);
    }
    
    /**
     * 显示注册成功界面
     */
    showRegistrationSuccess() {
        const registrationForm = document.getElementById('registration-form');
        const successMessage = document.getElementById('registration-success');
        
        if (registrationForm && successMessage) {
            registrationForm.classList.add('hidden');
            successMessage.classList.remove('hidden');
        }
        
        // 添加成功动画
        const uiEffects = new UIEffects();
        uiEffects.showSuccessAnimation();
    }
    
    /**
     * 显示成功页面
     * @param {Object} accountInfo - 账户信息
     */
    showSuccessPage(accountInfo) {
        const registrationContainer = document.querySelector('.registration-container');
        
        if (registrationContainer) {
            registrationContainer.innerHTML = `
                <div class="success-container">
                    <div class="success-icon">✓</div>
                    <h2>注册成功！</h2>
                    <p>您的Outlook邮箱已成功创建</p>
                    
                    <div class="account-info">
                        <div class="info-item">
                            <span class="label">邮箱地址:</span>
                            <span class="value">${accountInfo.email}</span>
                        </div>
                        <div class="info-item">
                            <span class="label">用户名:</span>
                            <span class="value">${accountInfo.username}</span>
                        </div>
                    </div>
                    
                    <div class="next-steps">
                        <h3>后续步骤</h3>
                        <ul>
                            <li>登录您的新邮箱</li>
                            <li>完善个人资料</li>
                            <li>设置安全选项</li>
                        </ul>
                    </div>
                    
                    <a href="https://outlook.com/login" class="btn primary-btn">立即登录</a>
                </div>
            `;
        }
    }
    
    /**
     * 处理表单提交
     * @param {Event} e - 事件对象
     */
    handleFormSubmit(e) {
        e.preventDefault();
        this.handleRegistration();
    }
    
    /**
     * 打开模态框
     * @param {string} modalId - 模态框ID
     */
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
        }
    }
    
    /**
     * 关闭所有模态框
     */
    closeAllModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.classList.remove('active');
        });
    }
    
    /**
     * 更新状态消息
     * @param {string} message - 状态消息
     */
    updateStatusMessage(message) {
        const statusElement = document.getElementById('registration-status');
        if (statusElement) {
            statusElement.textContent = message;
            statusElement.classList.remove('hidden');
            
            // 添加动画效果
            statusElement.classList.add('status-update');
            setTimeout(() => {
                statusElement.classList.remove('status-update');
            }, 500);
        }
    }
    
    /**
     * 更新进度条
     * @param {number} percent - 进度百分比
     */
    updateProgressBar(percent) {
        const progressBar = document.getElementById('registration-progress');
        if (progressBar) {
            progressBar.style.width = `${percent}%`;
            progressBar.setAttribute('aria-valuenow', percent);
        }
    }
    
    /**
     * 显示/隐藏加载状态
     * @param {boolean} show - 是否显示
     */
    showLoading(show) {
        const loadingElement = document.getElementById('loading-overlay');
        if (loadingElement) {
            if (show) {
                loadingElement.classList.remove('hidden');
            } else {
                loadingElement.classList.add('hidden');
            }
        }
    }
}

// 当DOM内容加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.outlookApp = new OutlookRegistrationApp();
});