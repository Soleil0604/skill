// 技能管家 - 主应用类
class SkillTracker {
    constructor() {
        this.skills = this.loadSkills();
        this.currentSkill = null;
        this.timer = null;
        this.startTime = null;
        this.pausedTime = 0; // 新增：暂停时累积的时间
        this.isPaused = false; // 新增：暂停状态
        this.elapsedTime = 0;
        
        // 里程碑配置（小时）
        this.milestones = [20, 100, 200, 500, 1000];
        
        this.init();
    }

    // 初始化应用
    init() {
        this.bindEvents();
        this.renderSkills();
        this.updateTimerDisplay();
        this.loadActiveSession();
    }

    // 绑定事件监听器
    bindEvents() {
        // 添加技能按钮
        document.getElementById('addBtn').addEventListener('click', () => this.addSkill());
        
        // 输入框回车键添加技能
        document.getElementById('skillInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addSkill();
            }
        });
        
        // 停止计时器按钮
        document.getElementById('stopBtn').addEventListener('click', () => this.stopTimer());
        
        // 暂停计时器按钮
        document.getElementById('pauseBtn').addEventListener('click', () => this.pauseTimer());
        
        // 输入框输入时清除错误状态
        document.getElementById('skillInput').addEventListener('input', (e) => {
            e.target.classList.remove('error');
        });
    }

    // 从localStorage加载技能数据
    loadSkills() {
        try {
            const stored = localStorage.getItem('skillTracker_skills');
            return stored ? JSON.parse(stored) : this.getDefaultSkills();
        } catch (error) {
            console.error('加载技能数据失败:', error);
            return this.getDefaultSkills();
        }
    }

    // 获取默认技能
    getDefaultSkills() {
        return [
            {
                id: this.generateId(),
                name: 'Python编程',
                totalMinutes: 0,
                createdAt: Date.now(),
                lastStudied: null,
                sessions: []
            }
        ];
    }

    // 保存技能数据到localStorage
    saveSkills() {
        try {
            localStorage.setItem('skillTracker_skills', JSON.stringify(this.skills));
        } catch (error) {
            console.error('保存技能数据失败:', error);
            this.showToast('保存失败，请检查存储空间', 'error');
        }
    }

    // 生成唯一ID
    generateId() {
        return 'skill_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // 添加技能
    addSkill() {
        const input = document.getElementById('skillInput');
        const name = input.value.trim();
        
        if (!name) {
            input.classList.add('error');
            input.placeholder = '请输入技能名称';
            return;
        }
        
        // 检查是否已存在同名技能
        if (this.skills.find(skill => skill.name === name)) {
            this.showToast('该技能已存在', 'error');
            return;
        }
        
        const newSkill = {
            id: this.generateId(),
            name: name,
            totalMinutes: 0,
            createdAt: Date.now(),
            lastStudied: null,
            sessions: []
        };
        
        this.skills.push(newSkill);
        this.saveSkills();
        this.renderSkills();
        this.showToast(`技能「${name}」添加成功`);
        
        // 清空输入框
        input.value = '';
        input.focus();
    }

    // 删除技能
    deleteSkill(skillId) {
        const skill = this.skills.find(s => s.id === skillId);
        if (!skill) return;
        
        if (confirm(`确定要删除「${skill.name}」吗？所有学习记录将被清除。`)) {
            // 如果正在删除的技能是当前活跃的，停止计时器
            if (this.currentSkill === skillId) {
                this.stopTimer();
            }
            
            this.skills = this.skills.filter(s => s.id !== skillId);
            this.saveSkills();
            this.renderSkills();
            this.showToast(`技能「${skill.name}」已删除`);
        }
    }

    // 开始计时器
    startTimer(skillId) {
        // 如果已有其他技能在计时，先停止
        if (this.currentSkill && this.currentSkill !== skillId) {
            this.stopTimer();
        }
        
        this.currentSkill = skillId;
        this.startTime = Date.now() - this.pausedTime; // 减去暂停累积时间
        this.isPaused = false;
        
        this.timer = setInterval(() => this.updateTimer(), 1000);
        this.updateUI();
        this.saveActiveSession();
        
        this.showToast('开始计时');
    }

    // 暂停计时器
    pauseTimer() {
        if (!this.currentSkill || this.isPaused) return;
        
        this.isPaused = true;
        this.pausedTime = this.elapsedTime; // 保存当前累积时间
        clearInterval(this.timer);
        this.updateUI();
        this.saveActiveSession();
        
        this.showToast('计时已暂停');
    }

    // 继续计时器
    resumeTimer() {
        if (!this.currentSkill || !this.isPaused) return;
        
        this.isPaused = false;
        this.startTime = Date.now() - this.pausedTime;
        
        this.timer = setInterval(() => this.updateTimer(), 1000);
        this.updateUI();
        this.saveActiveSession();
        
        this.showToast('继续计时');
    }

    // 停止计时器
    stopTimer() {
        if (!this.currentSkill) return;
        
        const skill = this.skills.find(s => s.id === this.currentSkill);
        if (!skill) return;
        
        // 使用累积时间（不重置）
        const currentTime = this.isPaused ? this.pausedTime : this.elapsedTime;
        const studyTime = Math.floor(currentTime / 1000 / 60); // 分钟
        
        if (studyTime > 0) {
            // 更新技能数据
            skill.totalMinutes += studyTime;
            skill.lastStudied = Date.now();
            skill.sessions.push({
                date: Date.now(),
                minutes: studyTime
            });
            
            this.saveSkills();
            this.renderSkills();
            
            // 检查里程碑
            this.checkMilestones(skill, studyTime);
        }
        
        // 清理计时器
        clearInterval(this.timer);
        this.currentSkill = null;
        this.startTime = null;
        this.pausedTime = 0;
        this.isPaused = false;
        this.elapsedTime = 0;
        this.updateTimerDisplay();
        this.updateUI();
        this.clearActiveSession();
        
        this.showToast('计时已停止');
    }

    // 更新计时器显示
    updateTimer() {
        if (!this.startTime || this.isPaused) return;
        
        this.elapsedTime = Date.now() - this.startTime;
        this.updateTimerDisplay();
    }

    // 更新计时器显示
    updateTimerDisplay() {
        const display = document.getElementById('timerDisplay');
        if (!display) return;
        
        const hours = Math.floor(this.elapsedTime / (1000 * 60 * 60));
        const minutes = Math.floor((this.elapsedTime % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((this.elapsedTime % (1000 * 60)) / 1000);
        
        display.textContent = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    // 更新UI状态
    updateUI() {
        const currentSkill = this.currentSkill ? this.skills.find(s => s.id === this.currentSkill) : null;
        const currentSkillName = currentSkill ? currentSkill.name : '选择一个技能开始计时';
        const stopBtn = document.getElementById('stopBtn');
        const currentSkillElement = document.getElementById('currentSkill');
        
        // 更新当前技能显示
        currentSkillElement.textContent = currentSkillName;
        currentSkillElement.classList.toggle('active', !!this.currentSkill);
        
        // 更新计时器显示
        const timerDisplay = document.getElementById('timerDisplay');
        timerDisplay.classList.toggle('active', !!this.currentSkill);
        
        // 更新停止和暂停按钮
        stopBtn.disabled = !this.currentSkill;
        
        // 更新暂停按钮
        const pauseBtn = document.getElementById('pauseBtn');
        if (pauseBtn) {
            pauseBtn.disabled = !this.currentSkill;
            pauseBtn.textContent = this.isPaused ? '继续' : '暂停';
            pauseBtn.className = this.isPaused ? 'pause-btn resume' : 'pause-btn pause';
        }
        
        // 更新技能项的活跃状态
        document.querySelectorAll('.skill-item').forEach(item => {
            item.classList.remove('active', 'paused');
            if (item.dataset.skillId === this.currentSkill) {
                item.classList.add('active');
                if (this.isPaused) {
                    item.classList.add('paused');
                }
            }
        });
    }

    // 检查里程碑
    checkMilestones(skill, sessionMinutes) {
        const totalHours = skill.totalMinutes / 60;
        const oldHours = (skill.totalMinutes - sessionMinutes) / 60;
        
        this.milestones.forEach(milestone => {
            if (oldHours < milestone && totalHours >= milestone) {
                setTimeout(() => {
                    this.showToast(`🎉 恭喜！「${skill.name}」达到 ${milestone} 小时里程碑！`);
                }, 500);
            }
        });
    }

    // 渲染技能列表
    renderSkills() {
        const skillsList = document.getElementById('skillsList');
        if (!skillsList) return;
        
        skillsList.innerHTML = '';
        
        this.skills
            .sort((a, b) => (b.totalMinutes || 0) - (a.totalMinutes || 0))
            .forEach(skill => {
                const skillElement = this.createSkillElement(skill);
                skillsList.appendChild(skillElement);
            });
        
        this.updateUI();
    }

    // 创建技能元素
    createSkillElement(skill) {
        const skillItem = document.createElement('div');
        skillItem.className = 'skill-item';
        skillItem.dataset.skillId = skill.id;
        
        const totalHours = skill.totalMinutes / 60;
        const nextMilestone = this.getNextMilestone(totalHours);
        const progress = nextMilestone ? (totalHours / nextMilestone) * 100 : 100;
        
        skillItem.innerHTML = `
            <div class="skill-header">
                <div class="skill-info">
                    <div class="skill-name">${this.escapeHtml(skill.name)}</div>
                    <div class="skill-hours">
                        ${this.formatDuration(skill.totalMinutes)} 
                        ${nextMilestone ? `· 距离 ${nextMilestone}h 还需 ${this.formatDuration(Math.ceil((nextMilestone - totalHours) * 60))}` : '· 已达到最高里程碑'}
                    </div>
                </div>
                <div class="skill-actions">
                    ${this.currentSkill === skill.id 
                        ? `<button class="action-btn ${this.isPaused ? 'resume-btn' : 'pause-btn'}" 
                                  onclick="skillTracker.${this.isPaused ? 'resumeTimer' : 'pauseTimer'}()" 
                                  title="${this.isPaused ? '继续计时' : '暂停计时'}">
                               ${this.isPaused ? '▶️' : '⏸️'}
                           </button>
                           <button class="action-btn stop-btn-skill" 
                                  onclick="skillTracker.stopTimer()" 
                                  title="停止计时">
                               ⏹️
                           </button>`
                        : `<button class="action-btn start-btn" 
                                 onclick="skillTracker.startTimer('${skill.id}')" 
                                 title="开始计时">
                              ▶️
                          </button>`
                    }
                    <button class="action-btn delete-btn" 
                            onclick="skillTracker.deleteSkill('${skill.id}')" 
                            title="删除技能">
                        🗑️
                    </button>
                </div>
            </div>
            <div class="progress-container">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${Math.min(progress, 100)}%"></div>
                    ${this.milestones.map(hour => {
                        const position = (hour / 1000) * 100; // 1000h为最大值
                        return `
                            <div class="milestone" style="left: ${position}%"></div>
                            <div class="milestone-label" style="left: ${position}%">${hour}h</div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
        
        return skillItem;
    }

    // 获取下一个里程碑
    getNextMilestone(currentHours) {
        return this.milestones.find(hour => currentHours < hour) || null;
    }

    // 格式化持续时间
    formatDuration(minutes) {
        if (minutes < 60) {
            return `${minutes}分钟`;
        } else {
            const hours = Math.floor(minutes / 60);
            const remainingMinutes = minutes % 60;
            if (remainingMinutes > 0) {
                return `${hours}小时${remainingMinutes}分钟`;
            } else {
                return `${hours}小时`;
            }
        }
    }

    // HTML转义
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 显示提示消息
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastContent = document.getElementById('toastContent');
        
        toastContent.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // 保存活跃会话
    saveActiveSession() {
        if (this.currentSkill && this.startTime) {
            const session = {
                skillId: this.currentSkill,
                startTime: this.startTime,
                pausedTime: this.pausedTime,
                isPaused: this.isPaused
            };
            localStorage.setItem('skillTracker_activeSession', JSON.stringify(session));
        }
    }

    // 加载活跃会话
    loadActiveSession() {
        try {
            const stored = localStorage.getItem('skillTracker_activeSession');
            if (stored) {
                const session = JSON.parse(stored);
                const skill = this.skills.find(s => s.id === session.skillId);
                if (skill) {
                    this.currentSkill = session.skillId;
                    this.startTime = session.startTime;
                    this.pausedTime = session.pausedTime || 0;
                    this.isPaused = session.isPaused || false;
                    
                    if (!this.isPaused) {
                        this.timer = setInterval(() => this.updateTimer(), 1000);
                    } else {
                        this.elapsedTime = this.pausedTime;
                    }
                    
                    this.updateTimerDisplay();
                    this.updateUI();
                }
            }
        } catch (error) {
            console.error('加载活跃会话失败:', error);
            this.clearActiveSession();
        }
    }

    // 清除活跃会话
    clearActiveSession() {
        localStorage.removeItem('skillTracker_activeSession');
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.skillTracker = new SkillTracker();
});

// 页面关闭时保存状态
window.addEventListener('beforeunload', () => {
    if (window.skillTracker && window.skillTracker.currentSkill) {
        window.skillTracker.saveActiveSession();
    }
});

// 防止意外关闭
window.addEventListener('beforeunload', (e) => {
    if (window.skillTracker && window.skillTracker.currentSkill) {
        e.preventDefault();
        e.returnValue = '';
    }
});