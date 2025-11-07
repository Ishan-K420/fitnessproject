// Voice Assistant for Fitness Wiki
class VoiceAssistant {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isSupported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
        
        this.commands = {
            muscles: ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'abs', 'legs', 'quadriceps', 'hamstrings', 'calves', 'glutes'],
            actions: ['show', 'find', 'search', 'display', 'get'],
            equipment: ['bodyweight', 'dumbbell', 'barbell', 'machine', 'cable'],
            difficulty: ['beginner', 'intermediate', 'advanced', 'easy', 'hard']
        };

        this.init();
    }

    init() {
        if (!this.isSupported) {
            console.warn('Speech recognition not supported');
            return;
        }

        this.setupSpeechRecognition();
        this.createVoiceUI();
        this.setupVoiceCommands();
    }

    setupSpeechRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = 'en-US';

        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateVoiceUI();
            this.speak("I'm listening. What would you like to find?");
        };

        this.recognition.onresult = (event) => {
            const command = event.results[0][0].transcript.toLowerCase();
            this.processCommand(command);
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.speak("Sorry, I didn't catch that. Please try again.");
            this.stopListening();
        };

        this.recognition.onend = () => {
            this.stopListening();
        };
    }

    createVoiceUI() {
        const voiceButton = document.createElement('button');
        voiceButton.id = 'voice-assistant-btn';
        voiceButton.className = 'voice-btn';
        voiceButton.innerHTML = '🎤';
        voiceButton.title = 'Voice Assistant - Click and speak';
        
        voiceButton.addEventListener('click', () => {
            if (this.isListening) {
                this.stopListening();
            } else {
                this.startListening();
            }
        });

        // Add to navbar
        const navLinks = document.querySelector('.nav-links');
        if (navLinks) {
            navLinks.appendChild(voiceButton);
        }

        // Create voice feedback display
        const voiceFeedback = document.createElement('div');
        voiceFeedback.id = 'voice-feedback';
        voiceFeedback.className = 'voice-feedback';
        document.body.appendChild(voiceFeedback);
    }

    setupVoiceCommands() {
        // Add keyboard shortcut (Space bar to activate)
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.ctrlKey) {
                e.preventDefault();
                if (this.isListening) {
                    this.stopListening();
                } else {
                    this.startListening();
                }
            }
        });
    }

    startListening() {
        if (!this.isSupported || this.isListening) return;
        
        try {
            this.recognition.start();
        } catch (error) {
            console.error('Failed to start voice recognition:', error);
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.isListening = false;
            this.updateVoiceUI();
        }
    }

    updateVoiceUI() {
        const voiceBtn = document.getElementById('voice-assistant-btn');
        if (voiceBtn) {
            voiceBtn.innerHTML = this.isListening ? '🔴' : '🎤';
            voiceBtn.className = this.isListening ? 'voice-btn listening' : 'voice-btn';
        }
    }

    processCommand(command) {
        console.log('Processing command:', command);
        this.showVoiceFeedback(`You said: "${command}"`);

        // Parse the command
        const result = this.parseCommand(command);
        
        if (result.action) {
            this.executeCommand(result);
        } else {
            this.speak("I didn't understand that command. Try saying something like 'show me chest exercises' or 'find beginner workouts'.");
        }
    }

    parseCommand(command) {
        const words = command.toLowerCase().split(' ');
        const result = {
            action: null,
            muscle: null,
            equipment: null,
            difficulty: null
        };

        // Find action words
        for (const action of this.commands.actions) {
            if (words.includes(action)) {
                result.action = action;
                break;
            }
        }

        // Find muscle groups
        for (const muscle of this.commands.muscles) {
            if (words.includes(muscle)) {
                result.muscle = muscle;
                break;
            }
        }

        // Find equipment
        for (const equipment of this.commands.equipment) {
            if (words.includes(equipment)) {
                result.equipment = equipment;
                break;
            }
        }

        // Find difficulty
        for (const difficulty of this.commands.difficulty) {
            if (words.includes(difficulty)) {
                result.difficulty = difficulty;
                break;
            }
        }

        // Special commands
        if (words.includes('timer') || words.includes('start') && words.includes('workout')) {
            result.action = 'timer';
        }
        
        if (words.includes('surprise') || words.includes('random')) {
            result.action = 'surprise';
        }

        return result;
    }

    async executeCommand(result) {
        try {
            switch (result.action) {
                case 'show':
                case 'find':
                case 'search':
                case 'display':
                case 'get':
                    await this.searchExercises(result);
                    break;
                
                case 'timer':
                    this.startWorkoutTimer();
                    break;
                
                case 'surprise':
                    this.surpriseWorkout();
                    break;
                
                default:
                    this.speak("I'm not sure how to help with that. Try asking for exercises by muscle group.");
            }
        } catch (error) {
            console.error('Command execution error:', error);
            this.speak("Sorry, something went wrong. Please try again.");
        }
    }

    async searchExercises(result) {
        let message = "Here are your exercises";
        
        // Set muscle filter
        if (result.muscle) {
            const muscleDropdown = document.getElementById('muscle-dropdown');
            if (muscleDropdown) {
                // Capitalize first letter for dropdown
                const muscleValue = result.muscle.charAt(0).toUpperCase() + result.muscle.slice(1);
                muscleDropdown.value = muscleValue;
                muscleDropdown.dispatchEvent(new Event('change'));
                message = `Showing ${result.muscle} exercises`;
            }
        }

        // Set equipment filter
        if (result.equipment) {
            const equipmentDropdown = document.getElementById('equipment-filter');
            if (equipmentDropdown) {
                const equipmentValue = result.equipment.charAt(0).toUpperCase() + result.equipment.slice(1);
                equipmentDropdown.value = equipmentValue;
                equipmentDropdown.dispatchEvent(new Event('change'));
                message += ` using ${result.equipment}`;
            }
        }

        // Set difficulty filter
        if (result.difficulty) {
            const difficultyDropdown = document.getElementById('difficulty-filter');
            if (difficultyDropdown) {
                const difficultyValue = result.difficulty.charAt(0).toUpperCase() + result.difficulty.slice(1);
                difficultyDropdown.value = difficultyValue;
                difficultyDropdown.dispatchEvent(new Event('change'));
                message += ` for ${result.difficulty} level`;
            }
        }

        this.speak(message);
        
        // Scroll to exercises section
        const exercisesSection = document.getElementById('exercises-container');
        if (exercisesSection) {
            exercisesSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    startWorkoutTimer() {
        const startBtn = document.getElementById('start-timer');
        if (startBtn) {
            startBtn.click();
            this.speak("Workout timer started. Good luck with your training!");
        } else {
            this.speak("Timer not available right now.");
        }
    }

    surpriseWorkout() {
        const surpriseBtn = document.getElementById('surprise-btn');
        if (surpriseBtn) {
            surpriseBtn.click();
            this.speak("Here's a surprise workout for you!");
        } else {
            this.speak("Surprise feature not available.");
        }
    }

    speak(text) {
        if (this.synthesis) {
            // Cancel any ongoing speech
            this.synthesis.cancel();
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.9;
            utterance.pitch = 1;
            utterance.volume = 0.8;
            
            // Try to use a female voice if available
            const voices = this.synthesis.getVoices();
            const femaleVoice = voices.find(voice => 
                voice.name.includes('Female') || 
                voice.name.includes('Samantha') ||
                voice.name.includes('Karen')
            );
            
            if (femaleVoice) {
                utterance.voice = femaleVoice;
            }
            
            this.synthesis.speak(utterance);
        }
    }

    showVoiceFeedback(message) {
        const feedback = document.getElementById('voice-feedback');
        if (feedback) {
            feedback.textContent = message;
            feedback.classList.add('show');
            
            setTimeout(() => {
                feedback.classList.remove('show');
            }, 3000);
        }
    }
}

// Voice Assistant Styles
const voiceStyles = `
    .voice-btn {
        background: rgba(255,255,255,0.2);
        border: none;
        color: white;
        padding: 8px 12px;
        border-radius: 50%;
        cursor: pointer;
        font-size: 16px;
        transition: all 0.3s ease;
        position: relative;
    }

    .voice-btn:hover {
        background: rgba(255,255,255,0.3);
        transform: scale(1.1);
    }

    .voice-btn.listening {
        background: #ff4757;
        animation: pulse 1s infinite;
    }

    .voice-feedback {
        position: fixed;
        top: 80px;
        right: 20px;
        background: rgba(0,0,0,0.9);
        color: white;
        padding: 10px 15px;
        border-radius: 10px;
        font-size: 14px;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
        z-index: 1000;
        max-width: 300px;
    }

    .voice-feedback.show {
        opacity: 1;
        transform: translateX(0);
    }

    @keyframes pulse {
        0% { box-shadow: 0 0 0 0 rgba(255, 71, 87, 0.7); }
        70% { box-shadow: 0 0 0 10px rgba(255, 71, 87, 0); }
        100% { box-shadow: 0 0 0 0 rgba(255, 71, 87, 0); }
    }
`;

// Add styles
const voiceStyleSheet = document.createElement('style');
voiceStyleSheet.textContent = voiceStyles;
document.head.appendChild(voiceStyleSheet);

// Initialize Voice Assistant
document.addEventListener('DOMContentLoaded', () => {
    window.voiceAssistant = new VoiceAssistant();
});
