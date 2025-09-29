/**
 * 表单验证模块
 */

class FormValidator {
    constructor(formElement) {
        this.form = formElement;
        this.validators = {
            'first-name': this.validateName,
            'last-name': this.validateName,
            'birth-date': this.validateBirthDate,
            'country': this.validateRequired,
            'email-prefix': this.validateEmailPrefix,
            'password': this.validatePassword,
            'confirm-password': this.validateConfirmPassword,
            'phone': this.validatePhone,
            'verification-code': this.validateVerificationCode,
            'terms': this.validateTerms
        };
        
        this.initValidation();
    }
    
    initValidation() {
        // 为所有输入添加验证事件
        const inputs = this.form.querySelectorAll('input, select');
        
        inputs.forEach(input => {
            const fieldName = input.getAttribute('name');
            
            if (this.validators[fieldName]) {
                input.addEventListener('blur', () => {
                    this.validateField(input);
                });
                
                input.addEventListener('input', () => {
                    utils.clearError(input);
                });
            }
        });
    }
    
    validateField(input) {
        const fieldName = input.getAttribute('name');
        const validator = this.validators[fieldName];
        
        if (validator) {
            return validator.call(this, input);
        }
        
        return true;
    }
    
    validateForm(step = null) {
        let isValid = true;
        let inputs;
        
        if (step) {
            // 只验证当前步骤的输入
            const stepElement = this.form.querySelector(`.form-step[data-step="${step}"]`);
            inputs = stepElement.querySelectorAll('input, select');
        } else {
            // 验证所有输入
            inputs = this.form.querySelectorAll('input, select');
        }
        
        inputs.forEach(input => {
            const fieldName = input.getAttribute('name');
            
            if (this.validators[fieldName]) {
                const fieldValid = this.validateField(input);
                isValid = isValid && fieldValid;
            }
        });
        
        return isValid;
    }
    
    // 验证器
    validateRequired(input) {
        if (!input.value.trim()) {
            utils.showError(input, '此字段为必填项');
            return false;
        }
        
        utils.clearError(input);
        return true;
    }
    
    validateName(input) {
        if (!input.value.trim()) {
            utils.showError(input, '请输入您的姓名');
            return false;
        }
        
        if (input.value.length < 2) {
            utils.showError(input, '姓名至少需要2个字符');
            return false;
        }
        
        if (!/^[a-zA-Z\u4e00-\u9fa5\s]+$/.test(input.value)) {
            utils.showError(input, '姓名只能包含字母、汉字和空格');
            return false;
        }
        
        utils.clearError(input);
        return true;
    }
    
    validateBirthDate(input) {
        if (!input.value) {
            utils.showError(input, '请选择您的出生日期');
            return false;
        }
        
        const birthDate = new Date(input.value);
        const today = new Date();
        const minAge = 13; // Microsoft要求最小年龄
        
        // 计算年龄
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        if (age < minAge) {
            utils.showError(input, `您必须年满${minAge}岁才能注册Outlook账户`);
            return false;
        }
        
        if (age > 120) {
            utils.showError(input, '请输入有效的出生日期');
            return false;
        }
        
        utils.clearError(input);
        return true;
    }
    
    validateEmailPrefix(input) {
        if (!input.value.trim()) {
            utils.showError(input, '请输入邮箱地址');
            return false;
        }
        
        if (input.value.length < 6) {
            utils.showError(input, '邮箱地址至少需要6个字符');
            return false;
        }
        
        if (!/^[a-zA-Z0-9._-]+$/.test(input.value)) {
            utils.showError(input, '邮箱只能包含字母、数字、点、下划线和连字符');
            return false;
        }
        
        utils.clearError(input);
        return true;
    }
    
    validatePassword(input) {
        if (!input.value) {
            utils.showError(input, '请输入密码');
            return false;
        }
        
        if (input.value.length < 8) {
            utils.showError(input, '密码至少需要8个字符');
            return false;
        }
        
        // 检查密码强度
        const hasUpperCase = /[A-Z]/.test(input.value);
        const hasLowerCase = /[a-z]/.test(input.value);
        const hasNumbers = /[0-9]/.test(input.value);
        const hasSpecialChars = /[!@#$%^&*(),.?":{}|<>]/.test(input.value);
        
        const strengthScore = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChars].filter(Boolean).length;
        
        if (strengthScore < 3) {
            utils.showError(input, '密码强度不足，请包含大小写字母、数字和特殊字符');
            return false;
        }
        
        utils.clearError(input);
        return true;
    }
    
    validateConfirmPassword(input) {
        const password = this.form.querySelector('#password').value;
        
        if (!input.value) {
            utils.showError(input, '请确认密码');
            return false;
        }
        
        if (input.value !== password) {
            utils.showError(input, '两次输入的密码不一致');
            return false;
        }
        
        utils.clearError(input);
        return true;
    }
    
    validatePhone(input) {
        if (!input.value.trim()) {
            utils.showError(input, '请输入手机号码');
            return false;
        }
        
        // 根据不同国家代码验证手机号
        const countryCode = document.getElementById('country-code').value;
        let isValid = false;
        
        switch (countryCode) {
            case '+86': // 中国
                isValid = /^1[3-9]\d{9}$/.test(input.value);
                break;
            case '+1': // 美国/加拿大
                isValid = /^\d{10}$/.test(input.value);
                break;
            case '+44': // 英国
                isValid = /^7\d{9}$/.test(input.value);
                break;
            default:
                // 通用验证：至少5位数字
                isValid = /^\d{5,15}$/.test(input.value);
        }
        
        if (!isValid) {
            utils.showError(input, '请输入有效的手机号码');
            return false;
        }
        
        utils.clearError(input);
        return true;
    }
    
    validateVerificationCode(input) {
        if (!input.value.trim()) {
            utils.showError(input, '请输入验证码');
            return false;
        }
        
        if (!/^\d{4,6}$/.test(input.value)) {
            utils.showError(input, '请输入有效的验证码');
            return false;
        }
        
        utils.clearError(input);
        return true;
    }
    
    validateTerms(input) {
        if (!input.checked) {
            utils.showError(input, '您必须同意服务条款和隐私政策');
            return false;
        }
        
        utils.clearError(input);
        return true;
    }
}

// 导出表单验证器
window.FormValidator = FormValidator;