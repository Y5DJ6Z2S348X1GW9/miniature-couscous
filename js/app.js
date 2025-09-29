/**
 * 主应用逻辑 - 处理表单提交、步骤导航和整体应用流程
 */

class OutlookRegistrationApp {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 4;
        this.formData = {};
        this.validator = new FormValidator();
        this.initEventListeners();
        this.initThemeToggle();
    }

    /**
     * 初始化事件监听器
     */
    initEventListeners() {
        // 步骤导航按钮
        document.querySelectorAll('.next-step').forEach(button => {
            button.addEventListener('click', (e) => this.nextStep(e));
        });

        document.querySelectorAll('.prev-step').forEach(button => {
            button.addEventListener('click', (e) => this.prevStep(e));
        });

        // 表单提交
        const registrationForm = document.getElementById('registration-form');
        if (registrationForm) {
            registrationForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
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

        // 模态框
        const termsLink = document.getElementById('terms-link');
        const privacyLink = document.getElementById('privacy-link');
        const closeModalBtns = document.querySelectorAll('.close-modal');

        if (termsLink) {
            termsLink.addEventListener('click', () => this.openModal('terms-modal'));
        }

        if (privacyLink) {
            privacyLink.addEventListener('click', () => this.openModal('privacy-modal'));
        }

        closeModalBtns.forEach(btn => {
            btn.addEventListener('click', () => this.closeAllModals());
        });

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
     * 处理表单提交
     * @param {Event} e - 提交事件
     */
    async handleFormSubmit(e) {
        e.preventDefault();
        
        // 收集所有表单数据
        this.collectFormData();
        
        // 验证最后一步的数据
        if (!this.validateCurrentStep()) {
            return;
        }
        
        // 显示加载动画
        utils.showLoading('正在创建您的Outlook账户...');
        
        try {
            // 调用API注册账户
            const result = await outlookAPI.registerAccount(this.formData);
            
            if (result.success) {
                // 注册成功
                utils.hideLoading();
                this.showSuccessPage(result.accountInfo);
            } else if (result.requiresAdditionalVerification) {
                // 需要额外验证
                utils.hideLoading();
                this.handleAdditionalVerification(result);
            } else {
                // 其他错误
                throw new Error(result.message || '注册失败，请稍后再试');
            }
        } catch (error) {
            utils.hideLoading();
            utils.showNotification('error', error.message || '注册过程中发生错误，请稍后再试');
            
            // 自动重试
            setTimeout(() => {
                utils.showNotification('info', '正在尝试其他注册方式...');
                this.retryRegistration();
            }, 2000);
        }
    }

    /**
     * 重试注册
     */
    async retryRegistration() {
        utils.showLoading('正在尝试其他注册方式...');
        
        try {
            // 修改一些参数，尝试绕过限制
            this.formData.userAgent = utils.getRandomUserAgent();
            this.formData.retryAttempt = true;
            
            // 使用不同的代理
            const result = await outlookAPI.registerAccount(this.formData);
            
            utils.hideLoading();
            
            if (result.success) {
                this.showSuccessPage(result.accountInfo);
            } else {
                utils.showNotification('warning', '注册仍然失败，正在尝试最后的方法...');
                
                // 最后的尝试
                setTimeout(() => {
                    this.finalRegistrationAttempt();
                }, 1500);
            }
        } catch (error) {
            utils.hideLoading();
            utils.showNotification('error', '重试注册失败');
            
            // 最后的尝试
            setTimeout(() => {
                this.finalRegistrationAttempt();
            }, 1500);
        }
    }

    /**
     * 最后的注册尝试
     */
    async finalRegistrationAttempt() {
        utils.showLoading('正在使用备用方法注册...');
        
        try {
            // 修改更多参数
            this.formData.emailPrefix = `${this.formData.emailPrefix}${Math.floor(Math.random() * 1000)}`;
            this.formData.finalAttempt = true;
            
            // 最后尝试
            const result = await outlookAPI.registerAccount(this.formData);
            
            utils.hideLoading();
            
            if (result.success) {
                this.showSuccessPage(result.accountInfo);
            } else {
                throw new Error('所有注册方法均已尝试，但仍然失败');
            }
        } catch (error) {
            utils.hideLoading();
            utils.showNotification('error', error.message || '注册失败');
            
            // 显示手动注册指南
            this.showManualRegistrationGuide();
        }
    }

    /**
     * 显示手动注册指南
     */
    showManualRegistrationGuide() {
        const registrationContainer = document.querySelector('.registration-container');
        
        if (registrationContainer) {
            registrationContainer.innerHTML = `
                <div class="manual-guide">
                    <h2>自动注册未成功</h2>
                    <p>我们尝试了多种方法，但自动注册未能成功。以下是手动注册的步骤：</p>
                    
                    <ol class="guide-steps">
                        <li>打开无痕浏览窗口访问 <a href="https://signup.live.com" target="_blank">https://signup.live.com</a></li>
                        <li>尝试使用不同的网络环境（如手机热点）</li>
                        <li>使用我们推荐的邮箱名：${this.formData.emailPrefix}${Math.floor(Math.random() * 1000)}@outlook.com</li>
                        <li>填写您之前输入的个人信息</li>
                        <li>如果仍然失败，请等待几小时后再尝试</li>
                    </ol>
                    
                    <button class="btn primary-btn" id="restart-btn">重新开始</button>
                </div>
            `;
            
            // 添加重新开始按钮事件
            const restartBtn = document.getElementById('restart-btn');
            if (restartBtn) {
                restartBtn.addEventListener('click', () => {
                    window.location.reload();
                });
            }
        }
    }

    /**
     * 处理额外验证
     * @param {Object} result - API返回结果
     */
    handleAdditionalVerification(result) {
        if (result.verificationType === 'captcha') {
            // 显示验证码
            const captchaContainer = document.getElementById('captcha-container');
            if (captchaContainer) {
                captchaContainer.style.display = 'block';
                
                // 提交验证码按钮
                const submitCaptchaBtn = document.getElementById('submit-captcha');
                if (submitCaptchaBtn) {
                    submitCaptchaBtn.addEventListener('click', () => this.submitCaptcha());
                }
            }
        }
    }

    /**
     * 提交验证码
     */
    async submitCaptcha() {
        const captchaInput = document.getElementById('captcha-input');
        if (!captchaInput || !captchaInput.value.trim()) {
            utils.showNotification('error', '请输入验证码');
            return;
        }
        
        utils.showLoading('正在验证...');
        
        try {
            // 模拟验证码验证
            await utils.delay(1500);
            
            // 继续注册流程
            this.formData.captcha = captchaInput.value;
            const result = await outlookAPI.registerAccount(this.formData);
            
            utils.hideLoading();
            
            if (result.success) {
                this.showSuccessPage(result.accountInfo);
            } else {
                throw new Error(result.message || '验证失败');
            }
        } catch (error) {
            utils.hideLoading();
            utils.showNotification('error', error.message || '验证码验证失败');
        }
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
                            <span class="label">创建时间:</span>
                            <span class="value">${new Date(accountInfo.createdAt).toLocaleString()}</span>
                        </div>
                    </div>
                    
                    <div class="action-buttons">
                        <a href="https://outlook.live.com/mail/" target="_blank" class="btn primary-btn">登录邮箱</a>
                        <button class="btn secondary-btn" id="new-registration">注册新邮箱</button>
                    </div>
                    
                    <div class="tips">
                        <h3>使用提示</h3>
                        <ul>
                            <li>请记住您的邮箱地址和密码</li>
                            <li>建议立即登录并设置安全问题</li>
                            <li>定期登录以保持账户活跃</li>
                        </ul>
                    </div>
                </div>
            `;
            
            // 添加注册新邮箱按钮事件
            const newRegistrationBtn = document.getElementById('new-registration');
            if (newRegistrationBtn) {
                newRegistrationBtn.addEventListener('click', () => {
                    window.location.reload();
                });
            }
        }
    }

    /**
     * 检查邮箱可用性
     */
    async checkEmailAvailability() {
        const emailPrefix = document.getElementById('email-prefix');
        const emailSuffix = document.getElementById('email-suffix');
        const emailAvailability = document.getElementById('email-availability');
        
        if (!emailPrefix || !emailSuffix || !emailAvailability) {
            return;
        }
        
        const prefix = emailPrefix.value.trim();
        
        if (!prefix) {
            return;
        }
        
        // 验证邮箱前缀
        if (!this.validator.validateEmailPrefix(prefix)) {
            emailAvailability.textContent = '邮箱格式不正确';
            emailAvailability.className = 'availability-message error';
            return;
        }
        
        // 显示检查中状态
        emailAvailability.textContent = '正在检查可用性...';
        emailAvailability.className = 'availability-message checking';
        
        try {
            const result = await outlookAPI.checkEmailAvailability(prefix);
            
            if (result.available) {
                emailAvailability.textContent = '✓ ' + result.message;
                emailAvailability.className = 'availability-message available';
            } else {
                // 显示建议
                let message = result.message;
                
                if (result.suggestions && result.suggestions.length > 0) {
                    message += '，您可以尝试: ';
                    const suggestionLinks = result.suggestions.map(suggestion => 
                        `<a href="#" class="suggestion-link" data-value="${suggestion}">${suggestion}</a>`
                    ).join(', ');
                    message += suggestionLinks;
                }
                
                emailAvailability.innerHTML = message;
                emailAvailability.className = 'availability-message unavailable';
                
                // 添加建议点击事件
                document.querySelectorAll('.suggestion-link').forEach(link => {
                    link.addEventListener('click', (e) => {
                        e.preventDefault();
                        emailPrefix.value = e.target.dataset.value;
                        this.checkEmailAvailability();
                    });
                });
            }
        } catch (error) {
            emailAvailability.textContent = '检查可用性时出错';
            emailAvailability.className = 'availability-message error';
        }
    }

    /**
     * 发送验证码
     */
    async sendVerificationCode() {
        const phoneInput = document.getElementById('phone');
        const countryCode = document.getElementById('country-code');
        const sendCodeBtn = document.getElementById('send-code-btn');
        
        if (!phoneInput || !countryCode || !sendCodeBtn) {
            return;
        }
        
        const phone = phoneInput.value.trim();
        const country = countryCode.value.trim();
        
        if (!phone) {
            utils.showNotification('error', '请输入手机号码');
            return;
        }
        
        if (!this.validator.validatePhone(phone)) {
            utils.showNotification('error', '手机号码格式不正确');
            return;
        }
        
        // 禁用按钮并显示倒计时
        sendCodeBtn.disabled = true;
        let countdown = 60;
        sendCodeBtn.textContent = `重新发送(${countdown}s)`;
        
        const countdownInterval = setInterval(() => {
            countdown--;
            sendCodeBtn.textContent = `重新发送(${countdown}s)`;
            
            if (countdown <= 0) {
                clearInterval(countdownInterval);
                sendCodeBtn.disabled = false;
                sendCodeBtn.textContent = '发送验证码';
            }
        }, 1000);
        
        try {
            const result = await outlookAPI.sendVerificationCode(phone, country);
            
            if (result.success) {
                utils.showNotification('success', result.message);
                
                // 自动填充验证码（仅用于演示）
                if (result.code) {
                    const verificationCodeInput = document.getElementById('verification-code');
                    if (verificationCodeInput) {
                        verificationCodeInput.value = result.code;
                    }
                }
            } else {
                throw new Error(result.message || '发送验证码失败');
            }
        } catch (error) {
            utils.showNotification('error', error.message || '发送验证码失败，请稍后再试');
            
            // 重置倒计时
            clearInterval(countdownInterval);
            sendCodeBtn.disabled = false;
            sendCodeBtn.textContent = '发送验证码';
        }
    }

    /**
     * 收集表单数据
     */
    collectFormData() {
        // 个人信息
        const firstName = document.getElementById('first-name');
        const lastName = document.getElementById('last-name');
        const birthDate = document.getElementById('birth-date');
        const country = document.getElementById('country');
        
        // 邮箱信息
        const emailPrefix = document.getElementById('email-prefix');
        const emailSuffix = document.getElementById('email-suffix');
        
        // 密码
        const password = document.getElementById('password');
        
        // 手机验证
        const phoneInput = document.getElementById('phone');
        const countryCode = document.getElementById('country-code');
        const verificationCode = document.getElementById('verification-code');
        
        this.formData = {
            firstName: firstName ? firstName.value.trim() : '',
            lastName: lastName ? lastName.value.trim() : '',
            birthDate: birthDate ? birthDate.value : '',
            country: country ? country.value : '',
            emailPrefix: emailPrefix ? emailPrefix.value.trim() : '',
            emailSuffix: emailSuffix ? emailSuffix.value : '@outlook.com',
            password: password ? password.value : '',
            phone: phoneInput ? phoneInput.value.trim() : '',
            countryCode: countryCode ? countryCode.value : '',
            verificationCode: verificationCode ? verificationCode.value.trim() : '',
            userAgent: navigator.userAgent,
            registrationTime: new Date().toISOString(),
            isMobile: utils.isMobileDevice(),
            browserInfo: utils.getBrowserInfo(),
            networkStatus: utils.getNetworkStatus(),
            isUsingProxy: utils.isUsingProxy()
        };
    }

    /**
     * 验证当前步骤
     * @returns {boolean} - 验证是否通过
     */
    validateCurrentStep() {
        let isValid = true;
        
        switch (this.currentStep) {
            case 1:
                // 个人信息验证
                isValid = this.validatePersonalInfo();
                break;
            case 2:
                // 邮箱验证
                isValid = this.validateEmailInfo();
                break;
            case 3:
                // 密码验证
                isValid = this.validatePassword();
                break;
            case 4:
                // 手机验证
                isValid = this.validatePhoneVerification();
                break;
        }
        
        return isValid;
    }

    /**
     * 验证个人信息
     * @returns {boolean} - 验证是否通过
     */
    validatePersonalInfo() {
        const firstName = document.getElementById('first-name').value.trim();
        const lastName = document.getElementById('last-name').value.trim();
        const birthDate = document.getElementById('birth-date').value;
        const country = document.getElementById('country').value;
        
        let isValid = true;
        
        // 验证名字
        if (!this.validator.validateName(firstName)) {
            utils.showInputError('first-name', '请输入有效的名字');
            isValid = false;
        } else {
            utils.clearInputError('first-name');
        }
        
        // 验证姓氏
        if (!this.validator.validateName(lastName)) {
            utils.showInputError('last-name', '请输入有效的姓氏');
            isValid = false;
        } else {
            utils.clearInputError('last-name');
        }
        
        // 验证出生日期
        if (!this.validator.validateBirthDate(birthDate)) {
            utils.showInputError('birth-date', '请输入有效的出生日期');
            isValid = false;
        } else {
            utils.clearInputError('birth-date');
        }
        
        // 验证国家
        if (!this.validator.validateCountry(country)) {
            utils.showInputError('country', '请选择国家');
            isValid = false;
        } else {
            utils.clearInputError('country');
        }
        
        return isValid;
    }

    /**
     * 验证邮箱信息
     * @returns {boolean} - 验证是否通过
     */
    validateEmailInfo() {
        const emailPrefix = document.getElementById('email-prefix').value.trim();
        
        let isValid = true;
        
        // 验证邮箱前缀
        if (!this.validator.validateEmailPrefix(emailPrefix)) {
            utils.showInputError('email-prefix', '请输入有效的邮箱前缀');
            isValid = false;
        } else {
            utils.clearInputError('email-prefix');
        }
        
        return isValid;
    }

    /**
     * 验证密码
     * @returns {boolean} - 验证是否通过
     */
    validatePassword() {
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        
        let isValid = true;
        
        // 验证密码
        if (!this.validator.validatePassword(password)) {
            utils.showInputError('password', '密码必须包含至少8个字符，包括大小写字母、数字和特殊字符');
            isValid = false;
        } else {
            utils.clearInputError('password');
        }
        
        // 验证确认密码
        if (password !== confirmPassword) {
            utils.showInputError('confirm-password', '两次输入的密码不一致');
            isValid = false;
        } else {
            utils.clearInputError('confirm-password');
        }
        
        return isValid;
    }

    /**
     * 验证手机验证
     * @returns {boolean} - 验证是否通过
     */
    validatePhoneVerification() {
        const phone = document.getElementById('phone').value.trim();
        const verificationCode = document.getElementById('verification-code').value.trim();
        const termsCheckbox = document.getElementById('terms-checkbox');
        
        let isValid = true;
        
        // 验证手机号
        if (!this.validator.validatePhone(phone)) {
            utils.showInputError('phone', '请输入有效的手机号码');
            isValid = false;
        } else {
            utils.clearInputError('phone');
        }
        
        // 验证验证码
        if (!this.validator.validateVerificationCode(verificationCode)) {
            utils.showInputError('verification-code', '请输入有效的验证码');
            isValid = false;
        } else {
            utils.clearInputError('verification-code');
        }
        
        // 验证服务条款
        if (!termsCheckbox.checked) {
            utils.showInputError('terms-checkbox-container', '请同意服务条款和隐私政策');
            isValid = false;
        } else {
            utils.clearInputError('terms-checkbox-container');
        }
        
        return isValid;
    }

    /**
     * 下一步
     * @param {Event} e - 点击事件
     */
    nextStep(e) {
        e.preventDefault();
        
        // 验证当前步骤
        if (!this.validateCurrentStep()) {
            return;
        }
        
        // 收集当前步骤的数据
        this.collectFormData();
        
        // 隐藏当前步骤
        document.getElementById(`step-${this.currentStep}`).style.display = 'none';
        
        // 显示下一步
        this.currentStep++;
        document.getElementById(`step-${this.currentStep}`).style.display = 'block';
        
        // 更新进度指示器
        this.updateProgressIndicator();
    }

    /**
     * 上一步
     * @param {Event} e - 点击事件
     */
    prevStep(e) {
        e.preventDefault();
        
        // 隐藏当前步骤
        document.getElementById(`step-${this.currentStep}`).style.display = 'none';
        
        // 显示上一步
        this.currentStep--;
        document.getElementById(`step-${this.currentStep}`).style.display = 'block';
        
        // 更新进度指示器
        this.updateProgressIndicator();
    }

    /**
     * 更新进度指示器
     */
    updateProgressIndicator() {
        // 更新进度条
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            const progressPercentage = (this.currentStep / this.totalSteps) * 100;
            progressBar.style.width = `${progressPercentage}%`;
        }
        
        // 更新步骤指示器
        document.querySelectorAll('.step-indicator').forEach((indicator, index) => {
            if (index + 1 < this.currentStep) {
                indicator.className = 'step-indicator completed';
            } else if (index + 1 === this.currentStep) {
                indicator.className = 'step-indicator current';
            } else {
                indicator.className = 'step-indicator';
            }
        });
    }

    /**
     * 打开模态框
     * @param {string} modalId - 模态框ID
     */
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'block';
        }
    }

    /**
     * 关闭所有模态框
     */
    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    }
}

// 当DOM加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.app = new OutlookRegistrationApp();
});