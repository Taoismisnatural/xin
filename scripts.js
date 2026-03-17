/**
 * 信之圣殿 - JavaScript
 * 版本: 2.1.0
 * 描述: 网站交互逻辑、性能优化、错误处理
 * 更新: 添加触摸设备支持，增强功能，安全加固
 */

(function() {
    'use strict';

    // ============================================
    // 配置常量
    // ============================================
    const CONFIG = {
        PARTICLE_COUNT: 40,
        SCROLL_THRESHOLD: 50,
        TRANSITION_DURATION: 600,
        REVEAL_DELAY: 100,
        INITIAL_REVEAL_DELAY: 500,
        THROTTLE_DELAY: 100,
        IS_DEV: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    };

    // ============================================
    // 日志工具
    // ============================================
    const Logger = {
        log(...args) {
            if (CONFIG.IS_DEV) console.log('[INFO]', ...args);
        },
        warn(...args) {
            if (CONFIG.IS_DEV) console.warn('[WARN]', ...args);
        },
        error(...args) {
            console.error('[ERROR]', ...args);
        }
    };

    // ============================================
    // 工具函数
    // ============================================
    
    function $(selector) {
        return document.querySelector(selector);
    }

    function $$(selector) {
        return document.querySelectorAll(selector);
    }

    const Utils = {
        throttle(func, delay) {
            let lastCall = 0;
            return function(...args) {
                const now = Date.now();
                if (now - lastCall >= delay) {
                    lastCall = now;
                    return func.apply(this, args);
                }
            };
        },

        debounce(func, delay) {
            let timeoutId;
            return function(...args) {
                clearTimeout(timeoutId);
                timeoutId = setTimeout(() => func.apply(this, args), delay);
            };
        },

        safeEvent(element, event, handler, options) {
            if (!element) return;
            element.addEventListener(event, handler, options);
            return () => element.removeEventListener(event, handler, options);
        },

        isTouchDevice() {
            return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        }
    };

    // ============================================
    // 粒子系统模块
    // ============================================
    const ParticleSystem = {
        container: null,

        init() {
            this.container = $('#particles');
            if (!this.container) return;
            
            try {
                this.create();
                Logger.log('粒子系统初始化完成');
            } catch (error) {
                Logger.error('粒子系统初始化失败:', error);
            }
        },

        create() {
            const fragment = document.createDocumentFragment();
            const count = CONFIG.PARTICLE_COUNT;

            for (let i = 0; i < count; i++) {
                const particle = document.createElement('div');
                const isLarge = Math.random() > 0.7;
                
                particle.className = 'particle' + (isLarge ? ' particle-large' : '');
                particle.style.left = Math.random() * 100 + '%';
                particle.style.animationDelay = Math.random() * 15 + 's';
                particle.style.animationDuration = (10 + Math.random() * 15) + 's';
                
                fragment.appendChild(particle);
            }

            this.container.appendChild(fragment);
        }
    };

    // ============================================
    // 进度条模块
    // ============================================
    const ProgressBar = {
        element: null,

        init() {
            this.element = $('#readingProgressBar');
        },

        update() {
            if (!this.element) return;

            try {
                const scrollTop = window.scrollY;
                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                
                if (docHeight <= 0) return;
                
                const progress = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
                this.element.style.width = progress + '%';
            } catch (error) {
                Logger.error('进度条更新失败:', error);
            }
        }
    };

    // ============================================
    // 导航栏模块
    // ============================================
    const Navbar = {
        element: null,

        init() {
            this.element = $('#navbar');
            this.bindEvents();
        },

        bindEvents() {
            const handler = Utils.throttle(() => this.onScroll(), CONFIG.THROTTLE_DELAY);
            window.addEventListener('scroll', handler, { passive: true });
        },

        onScroll() {
            if (!this.element) return;

            try {
                if (window.scrollY > CONFIG.SCROLL_THRESHOLD) {
                    this.element.classList.add('scrolled');
                } else {
                    this.element.classList.remove('scrolled');
                }
            } catch (error) {
                Logger.error('导航栏滚动处理失败:', error);
            }
        }
    };

    // ============================================
    // 移动菜单模块
    // ============================================
    const MobileMenu = {
        isOpen: false,

        init() {
            this.bindEvents();
            this.setupTouchSupport();
        },

        bindEvents() {
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isOpen) {
                    this.close();
                }
            });

            document.addEventListener('click', (e) => {
                const navLinks = $('#navLinks');
                const toggleBtn = $('.mobile-menu-btn');
                if (this.isOpen && navLinks && 
                    !navLinks.contains(e.target) && 
                    !toggleBtn.contains(e.target)) {
                    this.close();
                }
            });
        },

        setupTouchSupport() {
            if (Utils.isTouchDevice()) {
                document.body.classList.add('touch-device');
            }
        },

        toggle() {
            const navLinks = $('#navLinks');
            if (!navLinks) return;

            this.isOpen = !this.isOpen;
            navLinks.classList.toggle('active', this.isOpen);
        },

        close() {
            const navLinks = $('#navLinks');
            if (navLinks) {
                navLinks.classList.remove('active');
                this.isOpen = false;
            }
        }
    };

    // ============================================
    // 页面导航模块
    // ============================================
    const PageNavigator = {
        init() {
            this.bindEvents();
        },

        bindEvents() {
            window.showPage = (pageId) => {
                this.navigate(pageId);
            };

            window.showHistoricalTab = (tabId) => {
                this.switchTab(tabId);
            };

            window.toggleMobileMenu = () => {
                MobileMenu.toggle();
            };
        },

        navigate(pageId) {
            try {
                const transition = $('#pageTransition');
                if (!pageId || typeof pageId !== 'string') {
                    Logger.warn('无效的页面ID');
                    return;
                }

                if (transition) {
                    transition.classList.add('active');
                }

                setTimeout(() => {
                    $$('.page').forEach(page => {
                        page.classList.remove('active');
                    });

                    const targetPage = $('#page-' + pageId);
                    if (targetPage) {
                        targetPage.classList.add('active');
                    } else {
                        Logger.warn('页面不存在:', pageId);
                    }

                    MobileMenu.close();
                    window.scrollTo(0, 0);

                    if (transition) {
                        transition.classList.remove('active');
                    }

                    setTimeout(() => {
                        ScrollReveal.trigger();
                    }, CONFIG.REVEAL_DELAY);

                }, CONFIG.TRANSITION_DURATION);
            } catch (error) {
                Logger.error('页面导航失败:', error);
            }
        },

        switchTab(tabId) {
            try {
                if (!tabId || typeof tabId !== 'string') return;

                $$('.historical-tab').forEach(tab => {
                    tab.classList.remove('active');
                });

                const activeTabs = $$('.historical-tab');
                const activeTab = Array.from(activeTabs).find(
                    tab => tab.textContent.includes(this.getTabName(tabId))
                );
                if (activeTab && event && event.target) {
                    event.target.classList.add('active');
                }

                $$('.historical-content').forEach(content => {
                    content.classList.remove('active');
                });

                const targetContent = $('#tab-' + tabId);
                if (targetContent) {
                    targetContent.classList.add('active');
                }

                setTimeout(() => {
                    ScrollReveal.trigger();
                }, CONFIG.REVEAL_DELAY);

            } catch (error) {
                Logger.error('标签切换失败:', error);
            }
        },

        getTabName(tabId) {
            const tabNames = {
                'quotes': '名言精选',
                'letters': '书信篇章',
                'timeline': '历史脉络',
                'figures': '人物图谱'
            };
            return tabNames[tabId] || '';
        }
    };

    // ============================================
    // 滚动揭示动画模块
    // ============================================
    const ScrollReveal = {
        observer: null,

        init() {
            this.setupObserver();
            this.bindEvents();
        },

        setupObserver() {
            if (!('IntersectionObserver' in window)) {
                this.fallback();
                return;
            }

            try {
                this.observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('visible');
                        }
                    });
                }, {
                    threshold: 0.1,
                    rootMargin: '0px 0px -50px 0px'
                });
            } catch (error) {
                Logger.error('观察器初始化失败:', error);
                this.fallback();
            }
        },

        fallback() {
            $$('.reveal').forEach(el => {
                el.classList.add('visible');
            });
        },

        bindEvents() {
            document.addEventListener('DOMContentLoaded', () => {
                setTimeout(() => {
                    this.trigger();
                }, CONFIG.INITIAL_REVEAL_DELAY);
            });

            $$('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', (e) => {
                    e.preventDefault();
                    const target = document.querySelector(anchor.getAttribute('href'));
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth' });
                    }
                });
            });
        },

        trigger() {
            try {
                const reveals = $$('.reveal');
                
                reveals.forEach((el, index) => {
                    el.style.transitionDelay = (index * 0.1) + 's';
                    el.classList.remove('visible');
                    
                    if (this.observer) {
                        this.observer.observe(el);
                    }
                });
            } catch (error) {
                Logger.error('触发动画失败:', error);
            }
        }
    };

    // ============================================
    // 全局错误处理
    // ============================================
    function setupErrorHandling() {
        window.addEventListener('error', (e) => {
            Logger.error('JavaScript错误:', e.error);
        });

        window.addEventListener('unhandledrejection', (e) => {
            Logger.error('未处理的Promise拒绝:', e.reason);
        });
    }

    // ============================================
    // 性能监控
    // ============================================
    const Performance = {
        init() {
            if ('performance' in window) {
                window.addEventListener('load', () => {
                    const timing = window.performance.timing;
                    const loadTime = timing.loadEventEnd - timing.navigationStart;
                    Logger.log('页面加载时间:', loadTime + 'ms');
                });
            }
        }
    };

    // ============================================
    // 初始化
    // ============================================
    function init() {
        try {
            ParticleSystem.init();
            ProgressBar.init();
            Navbar.init();
            MobileMenu.init();
            PageNavigator.init();
            ScrollReveal.init();
            Performance.init();
            setupErrorHandling();

            Logger.log('信之圣殿 v2.1.0 初始化完成');
        } catch (error) {
            Logger.error('初始化失败:', error);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();

// 全局兼容性处理
window.toggleMobileMenu = window.toggleMobileMenu || function() {};
window.showPage = window.showPage || function() {};
window.showHistoricalTab = window.showHistoricalTab || function() {};
