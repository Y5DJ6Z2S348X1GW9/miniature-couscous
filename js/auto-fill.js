/**
 * auto-fill.js
 * 提供智能自动填充功能，帮助用户快速完成表单
 */

class AutoFill {
    constructor() {
        this.firstNames = ['张', '王', '李', '赵', '刘', '陈', '杨', '黄', '周', '吴', 'John', 'Mary', 'David', 'Sarah', 'Michael'];
        this.lastNames = ['伟', '芳', '娜', '秀英', '敏', '静', '强', '磊', '洋', '艳', 'Smith', 'Johnson', 'Williams', 'Brown', 'Jones'];
        this.domains = ['outlook.com', 'hotmail.com', 'live.com'];
        this.countries = ['CN', 'US', 'GB', 'CA', 'AU', 'JP'];
        this.countryCodes = ['+86', '+1', '+44', '+61', '+81'];
        
        this.initEventListeners();
    }

    /**
     * 初始化事件监听器
     */
    initEventListeners() {
        const autoFillBtn = document.getElementById('auto-fill-btn');
        if (autoFillBtn) {
            autoFillBtn.addEventListener('click', () => this.fillAllFields());
        }
    }

    /**
     * 填充所有表单字段
     */
    fillAllFields() {
        try {
            // 显示加载动画
            Utils.showLoading('正在智能填充...');
            
            // 使用setTimeout模拟处理时间，增强用户体验
            setTimeout(() => {
                this.fillPersonalInfo();
                this.fillAccountInfo();
                this.fillVerificationInfo();
                
                // 触发表单验证
                this.validateAllFields();
                
                // 隐藏加载动画
                Utils.hideLoading();
                
                // 显示成功通知
                Utils.showNotification('自动填充完成', '所有字段已成功填充，请检查并修改需要调整的信息。', 'success');
                
                // 添加表单字段变化的动画效果
                this.addFilledEffects();
            }, 800);
        } catch (error) {
            Utils.hideLoading();
            Utils.showNotification('自动填充失败', '填充过程中发生错误，请手动填写表单。', 'error');
            console.error('自动填充错误:', error);
        }
    }

    /**
     * 填充个人信息部分
     */
    fillPersonalInfo() {
        // 填充名字
        const firstName = document.getElementById('first-name');
        firstName.value = this.getRandomItem(this.firstNames);
        
        // 填充姓氏
        const lastName = document.getElementById('last-name');
        lastName.value = this.getRandomItem(this.lastNames);
        
        // 填充出生日期 (18-60岁之间的随机日期)
        const birthDate = document.getElementById('birth-date');
        birthDate.value = this.generateRandomBirthDate(18, 60);
        
        // 填充国家
        const country = document.getElementById('country');
        const randomCountry = this.getRandomItem(this.countries);
        country.value = randomCountry;
        
        // 同步国家代码与国家选择
        this.syncCountryCode(randomCountry);
    }

    /**
     * 填充账号信息部分
     */
    fillAccountInfo() {
        // 填充邮箱前缀
        const emailPrefix = document.getElementById('email-prefix');
        const firstName = document.getElementById('first-name').value;
        const lastName = document.getElementById('last-name').value;
        
        // 生成随机邮箱前缀
        emailPrefix.value = this.generateEmailPrefix(firstName, lastName);
        
        // 填充密码
        const password = document.getElementById('password');
        password.value = this.generateStrongPassword();
        
        // 触发密码强度检查
        const passwordEvent = new Event('input', { bubbles: true });
        password.dispatchEvent(passwordEvent);
    }

    /**
     * 填充验证信息部分
     */
    fillVerificationInfo() {
        // 填充手机号码
        const phone = document.getElementById('phone');
        phone.value = this.generateRandomPhoneNumber();
        
        // 填充验证码
        const verificationCode = document.getElementById('verification-code');
        verificationCode.value = this.generateRandomVerificationCode();
        
        // 勾选同意条款
        const termsAgree = document.getElementById('terms-agree');
        termsAgree.checked = true;
    }

    /**
     * 根据国家同步国家代码
     * @param {string} countryCode - 国家代码
     */
    syncCountryCode(countryCode) {
        const countryCodeSelect = document.getElementById('country-code');
        
        // 根据国家设置对应的电话区号
        switch(countryCode) {
            case 'CN':
                countryCodeSelect.value = '+86';
                break;
            case 'US':
                countryCodeSelect.value = '+1';
                break;
            case 'GB':
                countryCodeSelect.value = '+44';
                break;
            case 'CA':
                countryCodeSelect.value = '+1';
                break;
            case 'AU':
                countryCodeSelect.value = '+61';
                break;
            case 'JP':
                countryCodeSelect.value = '+81';
                break;
            default:
                countryCodeSelect.value = '+86';
        }
    }

    /**
     * 生成随机出生日期
     * @param {number} minAge - 最小年龄
     * @param {number} maxAge - 最大年龄
     * @returns {string} - 格式化的日期字符串 (YYYY-MM-DD)
     */
    generateRandomBirthDate(minAge, maxAge) {
        const today = new Date();
        const minYear = today.getFullYear() - maxAge;
        const maxYear = today.getFullYear() - minAge;
        
        const year = Math.floor(Math.random() * (maxYear - minYear + 1)) + minYear;
        const month = Math.floor(Math.random() * 12) + 1;
        
        // 确定每月的天数
        let maxDay = 31;
        if ([4, 6, 9, 11].includes(month)) {
            maxDay = 30;
        } else if (month === 2) {
            // 处理闰年
            maxDay = (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) ? 29 : 28;
        }
        
        const day = Math.floor(Math.random() * maxDay) + 1;
        
        // 格式化日期
        return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    }

    /**
     * 生成邮箱前缀
     * @param {string} firstName - 名字
     * @param {string} lastName - 姓氏
     * @returns {string} - 生成的邮箱前缀
     */
    generateEmailPrefix(firstName, lastName) {
        const randomNum = Math.floor(Math.random() * 1000);
        const options = [
            `${firstName.toLowerCase()}${lastName.toLowerCase()}`,
            `${firstName.toLowerCase()}.${lastName.toLowerCase()}`,
            `${lastName.toLowerCase()}${firstName.toLowerCase()}`,
            `${firstName.toLowerCase()}${randomNum}`,
            `${lastName.toLowerCase()}${randomNum}`,
            `${firstName.toLowerCase()[0]}${lastName.toLowerCase()}${randomNum}`
        ];
        
        return this.getRandomItem(options);
    }

    /**
     * 生成强密码
     * @returns {string} - 生成的强密码
     */
    generateStrongPassword() {
        const length = Math.floor(Math.random() * 8) + 12; // 12-20位密码
        const lowercase = 'abcdefghijklmnopqrstuvwxyz';
        const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const numbers = '0123456789';
        const special = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
        
        let password = '';
        
        // 确保密码包含至少一个小写字母
        password += this.getRandomItem(lowercase);
        
        // 确保密码包含至少一个大写字母
        password += this.getRandomItem(uppercase);
        
        // 确保密码包含至少一个数字
        password += this.getRandomItem(numbers);
        
        // 确保密码包含至少一个特殊字符
        password += this.getRandomItem(special);
        
        // 填充剩余长度
        for (let i = password.length; i < length; i++) {
            const charSet = this.getRandomItem([lowercase, uppercase, numbers, special]);
            password += this.getRandomItem(charSet);
        }
        
        // 打乱密码字符顺序
        return this.shuffleString(password);
    }

    /**
     * 生成随机手机号码
     * @returns {string} - 生成的手机号码
     */
    generateRandomPhoneNumber() {
        const countryCode = document.getElementById('country-code').value;
        
        // 根据国家代码生成不同格式的手机号
        switch(countryCode) {
            case '+86': // 中国
                return `1${this.getRandomItem(['3', '5', '7', '8', '9'])}${this.generateRandomDigits(9)}`;
            case '+1': // 美国/加拿大
                return `${this.generateRandomDigits(3)}${this.generateRandomDigits(3)}${this.generateRandomDigits(4)}`;
            case '+44': // 英国
                return `7${this.generateRandomDigits(9)}`;
            case '+61': // 澳大利亚
                return `4${this.generateRandomDigits(8)}`;
            case '+81': // 日本
                return `${this.getRandomItem(['70', '80', '90'])}${this.generateRandomDigits(8)}`;
            default:
                return this.generateRandomDigits(10);
        }
    }

    /**
     * 生成随机验证码
     * @returns {string} - 生成的6位验证码
     */
    generateRandomVerificationCode() {
        return this.generateRandomDigits(6);
    }

    /**
     * 生成指定长度的随机数字字符串
     * @param {number} length - 要生成的数字字符串长度
     * @returns {string} - 生成的数字字符串
     */
    generateRandomDigits(length) {
        let result = '';
        for (let i = 0; i < length; i++) {
            result += Math.floor(Math.random() * 10);
        }
        return result;
    }

    /**
     * 从数组中随机获取一个元素
     * @param {Array} array - 源数组
     * @returns {*} - 随机选取的元素
     */
    getRandomItem(array) {
        return array[Math.floor(Math.random() * array.length)];
    }

    /**
     * 打乱字符串中字符的顺序
     * @param {string} str - 要打乱的字符串
     * @returns {string} - 打乱后的字符串
     */
    shuffleString(str) {
        const array = str.split('');
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array.join('');
    }

    /**
     * 验证所有已填充的字段
     */
    validateAllFields() {
        // 触发所有输入字段的验证
        const inputs = document.querySelectorAll('input, select');
        inputs.forEach(input => {
            const event = new Event('blur', { bubbles: true });
            input.dispatchEvent(event);
        });
    }

    /**
     * 为已填充的字段添加动画效果
     */
    addFilledEffects() {
        const inputs = document.querySelectorAll('input, select');
        inputs.forEach(input => {
            if (input.value) {
                input.classList.add('filled');
                setTimeout(() => {
                    input.classList.remove('filled');
                }, 1000);
            }
        });
    }
}

// 初始化自动填充功能
document.addEventListener('DOMContentLoaded', () => {
    window.autoFill = new AutoFill();
});