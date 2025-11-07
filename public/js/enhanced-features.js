// Enhanced Features for Fitness Wiki
class EnhancedFeatures {
    constructor() {
        this.timer = { seconds: 0, interval: null, isRunning: false };
        this.streak = parseInt(localStorage.getItem('workoutStreak') || '0');
        this.totalWorkouts = parseInt(localStorage.getItem('totalWorkouts') || '0');
        this.caloriesBurned = parseInt(localStorage.getItem('caloriesBurned') || '0');
        this.achievements = JSON.parse(localStorage.getItem('achievements') || '[]');
        this.theme = localStorage.getItem('theme') || 'light';
        
        this.init();
    }

    init() {
        this.setupThemeToggle();
        this.setupTimer();
        this.setupSurpriseButton();
        this.setupProgressChart();
        this.updateStats();
        this.updateAchievements();
        this.applyTheme();
    }

    // Theme Toggle
    setupThemeToggle() {
        const themeBtn = document.getElementById('theme-toggle');
        themeBtn.addEventListener('click', () => {
            this.theme = this.theme === 'light' ? 'dark' : 'light';
            this.applyTheme();
            localStorage.setItem('theme', this.theme);
        });
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
        const themeBtn = document.getElementById('theme-toggle');
        themeBtn.textContent = this.theme === 'light' ? '🌙' : '☀️';
    }

    // Workout Timer
    setupTimer() {
        const startBtn = document.getElementById('start-timer');
        const pauseBtn = document.getElementById('pause-timer');
        const resetBtn = document.getElementById('reset-timer');

        startBtn.addEventListener('click', () => this.startTimer());
        pauseBtn.addEventListener('click', () => this.pauseTimer());
        resetBtn.addEventListener('click', () => this.resetTimer());
    }

    startTimer() {
        if (!this.timer.isRunning) {
            this.timer.isRunning = true;
            this.timer.interval = setInterval(() => {
                this.timer.seconds++;
                this.updateTimerDisplay();
            }, 1000);
        }
    }

    pauseTimer() {
        this.timer.isRunning = false;
        clearInterval(this.timer.interval);
    }

    resetTimer() {
        this.pauseTimer();
        this.timer.seconds = 0;
        this.updateTimerDisplay();
        
        // Award workout completion
        if (this.timer.seconds > 60) { // If workout was longer than 1 minute
            this.completeWorkout();
        }
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timer.seconds / 60);
        const seconds = this.timer.seconds % 60;
        document.getElementById('timer').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    // Surprise Exercise Feature
    setupSurpriseButton() {
        const surpriseBtn = document.getElementById('surprise-btn');
        surpriseBtn.addEventListener('click', () => this.showSurpriseExercise());
    }

    async showSurpriseExercise() {
        const muscles = ['Chest', 'Shoulders', 'Back', 'Biceps', 'Triceps', 'Abs', 'Quadriceps'];
        const randomMuscle = muscles[Math.floor(Math.random() * muscles.length)];
        
        // Trigger the existing muscle selection
        const muscleDropdown = document.getElementById('muscle-dropdown');
        muscleDropdown.value = randomMuscle;
        muscleDropdown.dispatchEvent(new Event('change'));
        
        // Show notification
        this.showNotification(`🎲 Surprise! Let's work on ${randomMuscle}!`);
    }

    // Progress Tracking
    completeWorkout() {
        this.totalWorkouts++;
        this.caloriesBurned += Math.floor(this.timer.seconds / 60) * 5; // Rough estimate
        this.updateStreak();
        this.checkAchievements();
        this.updateStats();
        this.saveProgress();
        
        this.showNotification('🎉 Workout completed! Great job!');
    }

    updateStreak() {
        const lastWorkout = localStorage.getItem('lastWorkoutDate');
        const today = new Date().toDateString();
        
        if (lastWorkout !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastWorkout === yesterday.toDateString()) {
                this.streak++;
            } else {
                this.streak = 1;
            }
            
            localStorage.setItem('lastWorkoutDate', today);
        }
    }

    // Achievement System
    checkAchievements() {
        const newAchievements = [];
        
        if (this.totalWorkouts === 1 && !this.achievements.includes('first-workout')) {
            newAchievements.push({ id: 'first-workout', name: '🏃 First Steps', desc: 'Complete your first workout' });
        }
        
        if (this.totalWorkouts === 10 && !this.achievements.includes('dedicated')) {
            newAchievements.push({ id: 'dedicated', name: '💪 Dedicated', desc: 'Complete 10 workouts' });
        }
        
        if (this.streak === 7 && !this.achievements.includes('week-streak')) {
            newAchievements.push({ id: 'week-streak', name: '🔥 Week Warrior', desc: '7-day workout streak' });
        }
        
        if (this.caloriesBurned >= 1000 && !this.achievements.includes('calorie-burner')) {
            newAchievements.push({ id: 'calorie-burner', name: '🔥 Calorie Crusher', desc: 'Burn 1000+ calories' });
        }

        newAchievements.forEach(achievement => {
            this.achievements.push(achievement.id);
            this.showAchievement(achievement);
        });
    }

    showAchievement(achievement) {
        const badge = document.createElement('div');
        badge.className = 'badge';
        badge.textContent = achievement.name;
        badge.title = achievement.desc;
        
        document.getElementById('badges').appendChild(badge);
        
        setTimeout(() => {
            this.showNotification(`🏆 Achievement Unlocked: ${achievement.name}`);
        }, 500);
    }

    updateAchievements() {
        const badgesContainer = document.getElementById('badges');
        badgesContainer.innerHTML = '';
        
        this.achievements.forEach(achievementId => {
            const achievementData = this.getAchievementData(achievementId);
            if (achievementData) {
                const badge = document.createElement('div');
                badge.className = 'badge';
                badge.textContent = achievementData.name;
                badge.title = achievementData.desc;
                badgesContainer.appendChild(badge);
            }
        });
    }

    getAchievementData(id) {
        const achievements = {
            'first-workout': { name: '🏃 First Steps', desc: 'Complete your first workout' },
            'dedicated': { name: '💪 Dedicated', desc: 'Complete 10 workouts' },
            'week-streak': { name: '🔥 Week Warrior', desc: '7-day workout streak' },
            'calorie-burner': { name: '🔥 Calorie Crusher', desc: 'Burn 1000+ calories' }
        };
        return achievements[id];
    }

    // Progress Chart
    setupProgressChart() {
        const canvas = document.getElementById('progress-chart');
        const ctx = canvas.getContext('2d');
        
        // Simple chart drawing
        this.drawProgressChart(ctx, canvas.width, canvas.height);
    }

    drawProgressChart(ctx, width, height) {
        ctx.clearRect(0, 0, width, height);
        
        // Background
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--card-bg');
        ctx.fillRect(0, 0, width, height);
        
        // Sample data for the last 7 days
        const data = this.getWeeklyData();
        const maxValue = Math.max(...data, 1);
        
        // Draw bars
        const barWidth = width / data.length * 0.8;
        const barSpacing = width / data.length * 0.2;
        
        data.forEach((value, index) => {
            const barHeight = (value / maxValue) * (height * 0.8);
            const x = index * (barWidth + barSpacing) + barSpacing / 2;
            const y = height - barHeight - 20;
            
            // Gradient
            const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(1, '#764ba2');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);
            
            // Labels
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-color');
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(value.toString(), x + barWidth / 2, height - 5);
        });
        
        // Title
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-color');
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Weekly Workouts', width / 2, 20);
    }

    getWeeklyData() {
        // Mock data - in real app, this would come from stored workout history
        return [2, 1, 3, 2, 4, 1, 2];
    }

    // Stats Update
    updateStats() {
        document.getElementById('streak').textContent = this.streak;
        document.getElementById('total-workouts').textContent = this.totalWorkouts;
        document.getElementById('calories-burned').textContent = this.caloriesBurned;
    }

    // Notifications
    showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Save Progress
    saveProgress() {
        localStorage.setItem('workoutStreak', this.streak.toString());
        localStorage.setItem('totalWorkouts', this.totalWorkouts.toString());
        localStorage.setItem('caloriesBurned', this.caloriesBurned.toString());
        localStorage.setItem('achievements', JSON.stringify(this.achievements));
    }
}

// Add notification animations to CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Initialize enhanced features when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new EnhancedFeatures();
});
