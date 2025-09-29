/**
 * UI效果模块 - 处理界面动画和交互效果
 */

class UIEffects {
    constructor() {
        this.initPasswordStrengthMeter();
        this.initInputEffects();
        this.initTooltips();
        this.initAnimations();
    }

    /**
     * 初始化密码强度计
     */
    initPasswordStrengthMeter() {
        const passwordInput = document.getElementById('password');
        const strengthMeter = document.getElementById('password-strength-meter');
        const strengthText = document.getElementById('password-strength-text');
        
        if (passwordInput && strengthMeter && strengthText) {
            passwordInput.addEventListener('input', () => {
                const strength = this.calculatePasswordStrength(passwordInput.value);
                
                // 更新强度计
                strengthMeter.value = strength.score;
                strengthMeter.className = `strength-meter ${strength.level}`;
                
                // 更新文本
                strengthText.textContent = strength.message;
                strengthText.className = `strength-text ${strength.level}`;
            });
        }
    }

    /**
     * 计算密码强度
     * @param {string} password - 密码
     * @returns {Object} - 强度信息
     */
    calculatePasswordStrength(password) {
        if (!password) {
            return { score: 0, level: 'empty', message: '请输入密码' };
        }
        
        let score = 0;
        
        // 长度检查
        if (password.length >= 8) score += 1;
        if (password.length >= 12) score += 1;
        
        // 复杂性检查
        if (/[a-z]/.test(password)) score += 1;
        if (/[A-Z]/.test(password)) score += 1;
        if (/[0-9]/.test(password)) score += 1;
        if (/[^a-zA-Z0-9]/.test(password)) score += 1;
        
        // 重复字符检查
        const repeats = password.match(/(.)\1{2,}/g);
        if (repeats) score -= repeats.length;
        
        // 确保分数在0-5之间
        score = Math.max(0, Math.min(5, score));
        
        // 确定强度级别和消息
        let level, message;
        
        switch (score) {
            case 0:
            case 1:
                level = 'very-weak';
                message = '非常弱';
                break;
            case 2:
                level = 'weak';
                message = '弱';
                break;
            case 3:
                level = 'medium';
                message = '中等';
                break;
            case 4:
                level = 'strong';
                message = '强';
                break;
            case 5:
                level = 'very-strong';
                message = '非常强';
                break;
        }
        
        return { score, level, message };
    }

    /**
     * 初始化输入效果
     */
    initInputEffects() {
        // 输入框焦点效果
        document.querySelectorAll('.input-group input, .input-group select').forEach(input => {
            input.addEventListener('focus', () => {
                input.parentElement.classList.add('focused');
            });
            
            input.addEventListener('blur', () => {
                if (!input.value) {
                    input.parentElement.classList.remove('focused');
                }
            });
            
            // 如果已有值，添加focused类
            if (input.value) {
                input.parentElement.classList.add('focused');
            }
        });
        
        // 密码可见性切换
        const togglePasswordBtns = document.querySelectorAll('.toggle-password');
        togglePasswordBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const input = btn.previousElementSibling;
                const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
                input.setAttribute('type', type);
                
                // 更新图标
                btn.innerHTML = type === 'password' ? '👁️' : '👁️‍🗨️';
            });
        });
    }

    /**
     * 初始化工具提示
     */
    initTooltips() {
        document.querySelectorAll('[data-tooltip]').forEach(element => {
            // 创建工具提示元素
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = element.getAttribute('data-tooltip');
            
            // 添加到元素中
            element.appendChild(tooltip);
            
            // 添加事件监听器
            element.addEventListener('mouseenter', () => {
                tooltip.classList.add('active');
            });
            
            element.addEventListener('mouseleave', () => {
                tooltip.classList.remove('active');
            });
        });
    }

    /**
     * 初始化动画
     */
    initAnimations() {
        // 添加入场动画
        document.querySelectorAll('.fade-in').forEach(element => {
            element.classList.add('active');
        });
        
        // 添加滚动动画
        this.initScrollAnimations();
        
        // 添加按钮波纹效果
        this.initRippleEffect();
    }

    /**
     * 初始化滚动动画
     */
    initScrollAnimations() {
        const animateOnScroll = () => {
            document.querySelectorAll('.animate-on-scroll').forEach(element => {
                const elementTop = element.getBoundingClientRect().top;
                const elementVisible = 150;
                
                if (elementTop < window.innerHeight - elementVisible) {
                    element.classList.add('active');
                }
            });
        };
        
        // 初始检查
        animateOnScroll();
        
        // 滚动时检查
        window.addEventListener('scroll', animateOnScroll);
    }

    /**
     * 初始化按钮波纹效果
     */
    initRippleEffect() {
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', function(e) {
                const rect = button.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const ripple = document.createElement('span');
                ripple.className = 'ripple';
                ripple.style.left = `${x}px`;
                ripple.style.top = `${y}px`;
                
                button.appendChild(ripple);
                
                // 动画结束后移除
                setTimeout(() => {
                    ripple.remove();
                }, 600);
            });
        });
    }

    /**
     * 显示加载动画
     * @param {string} message - 加载消息
     */
    showLoading(message = '加载中...') {
        const loadingContainer = document.querySelector('.loading-container');
        const loadingMessage = document.querySelector('.loading-message');
        
        if (loadingContainer && loadingMessage) {
            loadingMessage.textContent = message;
            loadingContainer.style.display = 'flex';
        }
    }

    /**
     * 隐藏加载动画
     */
    hideLoading() {
        const loadingContainer = document.querySelector('.loading-container');
        
        if (loadingContainer) {
            loadingContainer.style.display = 'none';
        }
    }

    /**
     * 显示通知
     * @param {string} type - 通知类型 (success, error, warning, info)
     * @param {string} message - 通知消息
     * @param {number} duration - 持续时间（毫秒）
     */
    showNotification(type, message, duration = 3000) {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        // 添加图标
        let icon;
        switch (type) {
            case 'success':
                icon = '✓';
                break;
            case 'error':
                icon = '✗';
                break;
            case 'warning':
                icon = '⚠';
                break;
            case 'info':
                icon = 'ℹ';
                break;
            default:
                icon = 'ℹ';
        }
        
        notification.innerHTML = `
            <div class="notification-icon">${icon}</div>
            <div class="notification-message">${message}</div>
            <button class="notification-close">×</button>
        `;
        
        // 添加到通知容器
        const notificationsContainer = document.querySelector('.notifications-container');
        if (notificationsContainer) {
            notificationsContainer.appendChild(notification);
            
            // 添加关闭按钮事件
            const closeBtn = notification.querySelector('.notification-close');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    notification.classList.add('closing');
                    setTimeout(() => {
                        notification.remove();
                    }, 300);
                });
            }
            
            // 自动关闭
            setTimeout(() => {
                notification.classList.add('closing');
                setTimeout(() => {
                    notification.remove();
                }, 300);
            }, duration);
        }
    }
}

// 当DOM加载完成后初始化UI效果
document.addEventListener('DOMContentLoaded', () => {
    window.uiEffects = new UIEffects();
});