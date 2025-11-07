// Exercise Animation System
class ExerciseAnimations {
    constructor() {
        this.animations = new Map();
        this.loadAnimations();
    }

    loadAnimations() {
        // Exercise animation URLs (using Giphy fitness GIFs)
        const exerciseGifs = {
            // Chest exercises
            'Push-ups': 'https://media.giphy.com/media/ZD8ZjehSsLDZQRoJxw/giphy.gif',
            'Bench Press': 'https://media.giphy.com/media/1qfDU4MJv9xoGtAKZh/giphy.gif',
            'Chest Dips': 'https://media.giphy.com/media/3o7TKqm1mNujcBPSpy/giphy.gif',
            
            // Back exercises
            'Pull-ups': 'https://media.giphy.com/media/3oEjI1erPMTMBFmNHi/giphy.gif',
            'Deadlifts': 'https://media.giphy.com/media/3o7TKqnN3Wg5WiuQ0w/giphy.gif',
            'Bent-Over Rows': 'https://media.giphy.com/media/3oEjI4sFlp73fvEYgw/giphy.gif',
            
            // Shoulders
            'Overhead Press': 'https://media.giphy.com/media/3o7TKqnN3Wg5WiuQ0w/giphy.gif',
            'Lateral Raises': 'https://media.giphy.com/media/3oEjI4sFlp73fvEYgw/giphy.gif',
            
            // Arms
            'Barbell Curls': 'https://media.giphy.com/media/3o7TKqm1mNujcBPSpy/giphy.gif',
            'Tricep Dips': 'https://media.giphy.com/media/ZD8ZjehSsLDZQRoJxw/giphy.gif',
            
            // Legs
            'Squats': 'https://media.giphy.com/media/1qfDU4MJv9xoGtAKZh/giphy.gif',
            'Lunges': 'https://media.giphy.com/media/3oEjI1erPMTMBFmNHi/giphy.gif',
            'Calf Raises': 'https://media.giphy.com/media/3o7TKqnN3Wg5WiuQ0w/giphy.gif',
            
            // Core
            'Plank': 'https://media.giphy.com/media/3oEjI4sFlp73fvEYgw/giphy.gif',
            'Crunches': 'https://media.giphy.com/media/3o7TKqm1mNujcBPSpy/giphy.gif',
            'Russian Twists': 'https://media.giphy.com/media/ZD8ZjehSsLDZQRoJxw/giphy.gif'
        };

        // Store animations
        Object.entries(exerciseGifs).forEach(([exercise, url]) => {
            this.animations.set(exercise, url);
        });
    }

    getAnimationUrl(exerciseName) {
        return this.animations.get(exerciseName) || null;
    }

    createAnimationElement(exerciseName) {
        const animationUrl = this.getAnimationUrl(exerciseName);
        
        if (animationUrl) {
            return `
                <div class="exercise-animation">
                    <img src="${animationUrl}" alt="${exerciseName} demonstration" loading="lazy">
                </div>
            `;
        } else {
            // Create animated placeholder for exercises without GIFs
            const exerciseEmoji = this.getExerciseEmoji(exerciseName);
            return `
                <div class="animation-placeholder">
                    ${exerciseEmoji}
                </div>
            `;
        }
    }

    getExerciseEmoji(exerciseName) {
        const emojiMap = {
            // Chest
            'Push-ups': '💪', 'Diamond Push-ups': '💎', 'Wide-Grip Push-ups': '🤲',
            'Decline Push-ups': '📐', 'Chest Dips': '⬇️', 'Bench Press': '🏋️',
            'Incline Bench Press': '📈', 'Dumbbell Flyes': '🦅', 'Cable Crossovers': '❌',
            
            // Back
            'Pull-ups': '⬆️', 'Chin-ups': '🆙', 'Wide-Grip Pull-ups': '🤲',
            'Inverted Rows': '↩️', 'Superman': '🦸', 'Deadlifts': '⚡',
            'Bent-Over Rows': '🚣', 'T-Bar Rows': '📐', 'Lat Pulldowns': '⬇️',
            
            // Shoulders
            'Pike Push-ups': '🔺', 'Handstand Push-ups': '🤸', 'Overhead Press': '☝️',
            'Dumbbell Shoulder Press': '🏋️', 'Lateral Raises': '🤲', 'Front Raises': '👆',
            'Rear Delt Flyes': '🦅', 'Arnold Press': '🔄', 'Upright Rows': '⬆️',
            
            // Arms
            'Barbell Curls': '💪', 'Dumbbell Curls': '🏋️', 'Hammer Curls': '🔨',
            'Preacher Curls': '📚', 'Cable Curls': '🔌', 'Concentration Curls': '🎯',
            'Tricep Dips': '⬇️', 'Close-Grip Push-ups': '🤏', 'Skull Crushers': '💀',
            
            // Legs
            'Squats': '🏃', 'Jump Squats': '🦘', 'Lunges': '🚶', 'Bulgarian Split Squats': '🇧🇬',
            'Wall Sits': '🧱', 'Back Squats': '🎒', 'Front Squats': '👑', 'Leg Press': '🦵',
            'Romanian Deadlifts': '🇷🇴', 'Leg Curls': '🌀', 'Hip Thrusts': '⬆️',
            'Calf Raises': '👠', 'Single-Leg Calf Raises': '🦵',
            
            // Core
            'Plank': '📏', 'Crunches': '🥨', 'Bicycle Crunches': '🚴', 'Mountain Climbers': '⛰️',
            'Russian Twists': '🇷🇺', 'Leg Raises': '🦵', 'Dead Bug': '🐛', 'Hollow Body Hold': '⭕',
            'Side Planks': '📐', 'Wood Chops': '🪓'
        };

        return emojiMap[exerciseName] || '🏋️';
    }

    // Enhanced exercise card creation with animations
    enhanceExerciseCard(exerciseElement, exerciseName) {
        const animationHtml = this.createAnimationElement(exerciseName);
        
        // Find the exercise description and add animation before it
        const descriptionElement = exerciseElement.querySelector('.exercise-description');
        if (descriptionElement) {
            descriptionElement.insertAdjacentHTML('beforebegin', animationHtml);
        }

        // Add hover effects
        exerciseElement.addEventListener('mouseenter', () => {
            const animation = exerciseElement.querySelector('.exercise-animation img');
            if (animation) {
                animation.style.animationPlayState = 'running';
            }
        });

        exerciseElement.addEventListener('mouseleave', () => {
            const animation = exerciseElement.querySelector('.exercise-animation img');
            if (animation) {
                animation.style.animationPlayState = 'paused';
            }
        });
    }

    // Create video demonstration modal
    createVideoModal(exerciseName) {
        const modal = document.createElement('div');
        modal.className = 'video-modal';
        modal.innerHTML = `
            <div class="video-modal-content">
                <span class="close-video">&times;</span>
                <h3>${exerciseName} Demonstration</h3>
                <div class="video-container">
                    ${this.createAnimationElement(exerciseName)}
                </div>
                <div class="video-tips">
                    <h4>💡 Tips:</h4>
                    <ul>
                        ${this.getExerciseTips(exerciseName)}
                    </ul>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Close modal functionality
        modal.querySelector('.close-video').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        return modal;
    }

    getExerciseTips(exerciseName) {
        const tips = {
            'Push-ups': '<li>Keep your body in a straight line</li><li>Lower chest to floor</li><li>Push up explosively</li>',
            'Pull-ups': '<li>Full range of motion</li><li>Control the descent</li><li>Engage your lats</li>',
            'Squats': '<li>Keep knees behind toes</li><li>Go below parallel</li><li>Drive through heels</li>',
            'Plank': '<li>Keep core tight</li><li>Straight line from head to heels</li><li>Breathe normally</li>',
            'Deadlifts': '<li>Keep bar close to body</li><li>Straight back throughout</li><li>Drive with legs first</li>'
        };

        return tips[exerciseName] || '<li>Focus on proper form</li><li>Control the movement</li><li>Breathe consistently</li>';
    }
}

// Add video modal styles
const videoModalStyles = `
    .video-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2000;
        animation: fadeIn 0.3s ease;
    }

    .video-modal-content {
        background: var(--card-bg);
        padding: 2rem;
        border-radius: 15px;
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
        position: relative;
    }

    .close-video {
        position: absolute;
        top: 15px;
        right: 20px;
        font-size: 28px;
        cursor: pointer;
        color: var(--text-color);
    }

    .video-container {
        text-align: center;
        margin: 1rem 0;
    }

    .video-tips {
        margin-top: 1.5rem;
        padding: 1rem;
        background: rgba(102, 126, 234, 0.1);
        border-radius: 10px;
    }

    .video-tips h4 {
        margin-bottom: 0.5rem;
        color: var(--primary-color);
    }

    .video-tips ul {
        margin: 0;
        padding-left: 1.5rem;
    }

    .video-tips li {
        margin-bottom: 0.5rem;
        color: var(--text-color);
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
`;

// Add styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = videoModalStyles;
document.head.appendChild(styleSheet);

// Initialize exercise animations
document.addEventListener('DOMContentLoaded', () => {
    window.exerciseAnimations = new ExerciseAnimations();
});
