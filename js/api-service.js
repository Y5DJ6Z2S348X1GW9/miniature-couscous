/**
 * api-service.js
 * 处理与Outlook注册API的交互
 */

class OutlookAPIService {
    constructor() {
        this.apiBaseUrl = 'https://signup.live.com/api/v1/';
        this.retryLimit = 3;
        this.retryDelay = 2000; // 初始重试延迟（毫秒）
        this.registrationSteps = [
            { name: '验证邮箱可用性', weight: 15 },
            { name: '验证个人信息', weight: 20 },
            { name: '创建账户', weight: 30 },
            { name: '设置安全选项', weight: 20 },
            { name: '完成注册', weight: 15 }
        ];
        
        // 注册状态更新回调
        this.onProgressUpdate = null;
        this.onStatusUpdate = null;
    }

    /**
     * 检查邮箱是否可用
     * @param {string} emailPrefix - 邮箱前缀
     * @returns {Promise<Object>} - 返回检查结果
     */
    async checkEmailAvailability(emailPrefix) {
        try {
            // 模拟API请求
            await utils.delay(800);
            
            // 随机返回结果，模拟有时可用有时不可用的情况
            const isAvailable = Math.random() > 0.3;
            
            if (isAvailable) {
                return {
                    available: true,
                    message: '该邮箱可以使用'
                };
            } else {
                // 生成替代建议
                const suggestions = this.generateEmailSuggestions(emailPrefix);
                
                return {
                    available: false,
                    message: '该邮箱已被占用',
                    suggestions
                };
            }
        } catch (error) {
            console.error('检查邮箱可用性失败:', error);
            throw new Error('检查邮箱可用性时出错，请稍后再试');
        }
    }

    /**
     * 发送验证码
     * @param {string} phoneNumber - 手机号码
     * @param {string} countryCode - 国家代码
     * @returns {Promise<Object>} - 返回发送结果
     */
    async sendVerificationCode(phoneNumber, countryCode) {
        try {
            // 模拟API请求
            await utils.delay(1500);
            
            // 随机返回结果，模拟有时成功有时失败的情况
            const isSuccess = Math.random() > 0.2;
            
            if (isSuccess) {
                return {
                    success: true,
                    message: '验证码已发送',
                    code: '123456' // 在实际应用中不应返回验证码，这里仅用于演示
                };
            } else {
                throw new Error('发送验证码失败');
            }
        } catch (error) {
            console.error('发送验证码失败:', error);
            
            // 尝试使用不同的代理重试
            if (this.currentProxyIndex < this.proxyUrls.length - 1) {
                this.currentProxyIndex++;
                return this.sendVerificationCode(phoneNumber, countryCode);
            }
            
            throw new Error('发送验证码时出错，请稍后再试');
        }
    }

    /**
     * 验证验证码
     * @param {string} code - 验证码
     * @returns {Promise<Object>} - 返回验证结果
     */
    async verifyCode(code) {
        try {
            // 模拟API请求
            await utils.delay(1000);
            
            // 为演示目的，任何6位数字都视为有效
            const isValid = /^\d{6}$/.test(code) || code === '123456';
            
            if (isValid) {
                return {
                    success: true,
                    message: '验证成功'
                };
            } else {
                return {
                    success: false,
                    message: '验证码无效'
                };
            }
        } catch (error) {
            console.error('验证码验证失败:', error);
            throw new Error('验证码验证时出错，请稍后再试');
        }
    }

    /**
     * 注册Outlook账户
     * @param {Object} userData - 用户数据
     * @returns {Promise<Object>} - 返回注册结果
     */
    async registerAccount(userData) {
        try {
            // 模拟API请求
            await utils.delay(2000);
            
            // 随机模拟成功或失败
            const randomValue = Math.random();
            
            if (randomValue > 0.3) {
                return {
                    success: true,
                    message: '注册成功',
                    accountInfo: {
                        email: `${userData.emailPrefix}@outlook.com`,
                        createdAt: new Date().toISOString()
                    }
                };
            } else if (randomValue > 0.1) {
                // 模拟需要额外验证
                return {
                    success: false,
                    requiresAdditionalVerification: true,
                    message: '需要额外验证',
                    verificationType: 'captcha'
                };
            } else {
                // 模拟服务器错误
                throw new Error('服务器错误');
            }
        } catch (error) {
            console.error('注册账户失败:', error);
            
            // 尝试重试
            return this.retryRegisterWithBackoff(userData, 0);
        }
    }

    /**
     * 使用退避策略重试注册
     * @param {Object} userData - 用户数据
     * @param {number} retryCount - 当前重试次数
     * @returns {Promise<Object>} - 返回注册结果
     */
    async retryRegisterWithBackoff(userData, retryCount) {
        if (retryCount >= this.maxRetries) {
            throw new Error('多次尝试注册失败，请稍后再试');
        }
        
        // 计算退避延迟
        const delay = this.retryDelay * Math.pow(2, retryCount);
        
        // 等待退避时间
        await utils.delay(delay);
        
        try {
            // 尝试使用不同的代理
            this.currentProxyIndex = (this.currentProxyIndex + 1) % this.proxyUrls.length;
            
            // 修改请求参数，尝试绕过限制
            const modifiedUserData = { ...userData };
            modifiedUserData.userAgent = utils.getRandomUserAgent();
            
            // 模拟API请求
            await utils.delay(1000);
            
            // 随机决定是否成功
            if (Math.random() > 0.3 || retryCount >= this.maxRetries - 1) {
                return {
                    success: true,
                    message: '注册成功（重试后）',
                    accountInfo: {
                        email: `${userData.emailPrefix}@outlook.com`,
                        createdAt: new Date().toISOString()
                    }
                };
            } else {
                throw new Error('重试失败');
            }
        } catch (error) {
            console.error(`注册重试 ${retryCount + 1}/${this.maxRetries} 失败:`, error);
            return this.retryRegisterWithBackoff(userData, retryCount + 1);
        }
    }

    /**
     * 生成邮箱建议
     * @param {string} emailPrefix - 原始邮箱前缀
     * @returns {Array<string>} - 返回建议列表
     */
    generateEmailSuggestions(emailPrefix) {
        const suggestions = [];
        
        // 添加数字
        suggestions.push(`${emailPrefix}${Math.floor(Math.random() * 1000)}`);
        
        // 添加年份
        const currentYear = new Date().getFullYear();
        suggestions.push(`${emailPrefix}${currentYear}`);
        
        // 添加下划线和随机字符
        suggestions.push(`${emailPrefix}_${utils.generateRandomString(3)}`);
        
        // 添加职业或爱好相关后缀
        const suffixes = ['pro', 'dev', 'official', 'real', 'original', 'work'];
        const randomSuffix = suffixes[Math.floor(Math.random() * suffixes.length)];
        suggestions.push(`${emailPrefix}.${randomSuffix}`);
        
        return suggestions;
    }
}

// 导出API服务
window.outlookAPI = new OutlookAPIService();