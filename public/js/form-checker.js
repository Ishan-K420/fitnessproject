// AI Form Checker using Camera and Pose Detection
class FormChecker {
    constructor() {
        this.video = null;
        this.canvas = null;
        this.ctx = null;
        this.stream = null;
        this.isActive = false;
        this.currentExercise = null;
        this.poseNet = null;
        this.poses = [];
        this.formFeedback = [];
        
        this.exerciseRules = {
            'Push-ups': {
                keyPoints: ['leftShoulder', 'rightShoulder', 'leftElbow', 'rightElbow', 'leftWrist', 'rightWrist'],
                checks: ['armAlignment', 'bodyLine', 'depthCheck']
            },
            'Squats': {
                keyPoints: ['leftHip', 'rightHip', 'leftKnee', 'rightKnee', 'leftAnkle', 'rightAnkle'],
                checks: ['kneeAlignment', 'hipDepth', 'backStraight']
            },
            'Plank': {
                keyPoints: ['nose', 'leftShoulder', 'rightShoulder', 'leftHip', 'rightHip'],
                checks: ['bodyLine', 'hipPosition', 'shoulderAlignment']
            }
        };

        this.init();
    }

    async init() {
        try {
            // Load TensorFlow.js and PoseNet (using CDN)
            await this.loadPoseNet();
            this.createFormCheckerUI();
        } catch (error) {
            console.error('Failed to initialize Form Checker:', error);
        }
    }

    async loadPoseNet() {
        // For demo purposes, we'll simulate pose detection
        // In production, you'd load actual TensorFlow.js and PoseNet
        console.log('Loading PoseNet model...');
        
        // Simulate loading delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        this.poseNet = {
            estimatePoses: this.simulatePoseEstimation.bind(this)
        };
    }

    createFormCheckerUI() {
        // Create form checker button
        const formBtn = document.createElement('button');
        formBtn.id = 'form-checker-btn';
        formBtn.className = 'form-checker-btn';
        formBtn.innerHTML = '📹 Form Check';
        formBtn.title = 'AI Form Checker - Analyze your exercise form';
        
        formBtn.addEventListener('click', () => this.toggleFormChecker());

        // Add to navbar
        const navLinks = document.querySelector('.nav-links');
        if (navLinks) {
            navLinks.appendChild(formBtn);
        }

        // Create form checker modal
        this.createFormCheckerModal();
    }

    createFormCheckerModal() {
        const modal = document.createElement('div');
        modal.id = 'form-checker-modal';
        modal.className = 'form-checker-modal';
        modal.innerHTML = `
            <div class="form-checker-content">
                <div class="form-checker-header">
                    <h3>🤖 AI Form Checker</h3>
                    <button class="close-form-checker">&times;</button>
                </div>
                
                <div class="exercise-selector">
                    <label>Select Exercise:</label>
                    <select id="form-exercise-select">
                        <option value="">Choose an exercise...</option>
                        <option value="Push-ups">Push-ups</option>
                        <option value="Squats">Squats</option>
                        <option value="Plank">Plank</option>
                    </select>
                </div>

                <div class="camera-container">
                    <video id="form-video" autoplay muted></video>
                    <canvas id="form-canvas"></canvas>
                    <div class="pose-overlay" id="pose-overlay"></div>
                </div>

                <div class="form-controls">
                    <button id="start-camera" class="btn-primary">📹 Start Camera</button>
                    <button id="stop-camera" class="btn-secondary">⏹️ Stop</button>
                    <button id="analyze-form" class="btn-success">🔍 Analyze Form</button>
                </div>

                <div class="form-feedback" id="form-feedback">
                    <h4>📊 Form Analysis</h4>
                    <div class="feedback-content">
                        <p>Select an exercise and start your camera to begin form analysis.</p>
                    </div>
                </div>

                <div class="form-tips">
                    <h4>💡 Tips for Better Analysis</h4>
                    <ul>
                        <li>Ensure good lighting</li>
                        <li>Position camera to see full body</li>
                        <li>Wear contrasting colors</li>
                        <li>Perform exercise slowly</li>
                    </ul>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        this.setupFormCheckerEvents();
    }

    setupFormCheckerEvents() {
        // Close modal
        document.querySelector('.close-form-checker').addEventListener('click', () => {
            this.closeFormChecker();
        });

        // Exercise selection
        document.getElementById('form-exercise-select').addEventListener('change', (e) => {
            this.currentExercise = e.target.value;
            this.updateExerciseInstructions();
        });

        // Camera controls
        document.getElementById('start-camera').addEventListener('click', () => {
            this.startCamera();
        });

        document.getElementById('stop-camera').addEventListener('click', () => {
            this.stopCamera();
        });

        document.getElementById('analyze-form').addEventListener('click', () => {
            this.analyzeForm();
        });

        // Close on outside click
        document.getElementById('form-checker-modal').addEventListener('click', (e) => {
            if (e.target.id === 'form-checker-modal') {
                this.closeFormChecker();
            }
        });
    }

    toggleFormChecker() {
        const modal = document.getElementById('form-checker-modal');
        if (modal.style.display === 'flex') {
            this.closeFormChecker();
        } else {
            modal.style.display = 'flex';
        }
    }

    closeFormChecker() {
        const modal = document.getElementById('form-checker-modal');
        modal.style.display = 'none';
        this.stopCamera();
    }

    async startCamera() {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({ 
                video: { width: 640, height: 480 } 
            });
            
            this.video = document.getElementById('form-video');
            this.canvas = document.getElementById('form-canvas');
            this.ctx = this.canvas.getContext('2d');
            
            this.video.srcObject = this.stream;
            this.canvas.width = 640;
            this.canvas.height = 480;
            
            this.isActive = true;
            this.detectPoses();
            
            this.updateFeedback('Camera started! Perform your exercise slowly.', 'success');
            
        } catch (error) {
            console.error('Camera access denied:', error);
            this.updateFeedback('Camera access denied. Please allow camera permissions.', 'error');
        }
    }

    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        this.isActive = false;
        
        if (this.video) {
            this.video.srcObject = null;
        }
        
        if (this.ctx) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    async detectPoses() {
        if (!this.isActive || !this.video) return;

        // Simulate pose detection (in production, use actual PoseNet)
        const poses = await this.poseNet.estimatePoses(this.video);
        this.poses = poses;
        
        this.drawPoses();
        
        requestAnimationFrame(() => this.detectPoses());
    }

    simulatePoseEstimation(video) {
        // Simulate pose detection results
        return new Promise(resolve => {
            setTimeout(() => {
                const mockPose = {
                    keypoints: [
                        { part: 'nose', position: { x: 320, y: 100 }, score: 0.9 },
                        { part: 'leftShoulder', position: { x: 280, y: 150 }, score: 0.8 },
                        { part: 'rightShoulder', position: { x: 360, y: 150 }, score: 0.8 },
                        { part: 'leftElbow', position: { x: 250, y: 200 }, score: 0.7 },
                        { part: 'rightElbow', position: { x: 390, y: 200 }, score: 0.7 },
                        { part: 'leftWrist', position: { x: 220, y: 250 }, score: 0.6 },
                        { part: 'rightWrist', position: { x: 420, y: 250 }, score: 0.6 },
                        { part: 'leftHip', position: { x: 290, y: 300 }, score: 0.8 },
                        { part: 'rightHip', position: { x: 350, y: 300 }, score: 0.8 },
                        { part: 'leftKnee', position: { x: 280, y: 380 }, score: 0.7 },
                        { part: 'rightKnee', position: { x: 360, y: 380 }, score: 0.7 },
                        { part: 'leftAnkle', position: { x: 270, y: 450 }, score: 0.6 },
                        { part: 'rightAnkle', position: { x: 370, y: 450 }, score: 0.6 }
                    ]
                };
                resolve([mockPose]);
            }, 100);
        });
    }

    drawPoses() {
        if (!this.ctx || !this.poses.length) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.poses.forEach(pose => {
            // Draw keypoints
            pose.keypoints.forEach(keypoint => {
                if (keypoint.score > 0.5) {
                    this.ctx.beginPath();
                    this.ctx.arc(keypoint.position.x, keypoint.position.y, 5, 0, 2 * Math.PI);
                    this.ctx.fillStyle = '#00ff00';
                    this.ctx.fill();
                }
            });

            // Draw skeleton
            this.drawSkeleton(pose.keypoints);
        });
    }

    drawSkeleton(keypoints) {
        const connections = [
            ['leftShoulder', 'rightShoulder'],
            ['leftShoulder', 'leftElbow'],
            ['rightShoulder', 'rightElbow'],
            ['leftElbow', 'leftWrist'],
            ['rightElbow', 'rightWrist'],
            ['leftShoulder', 'leftHip'],
            ['rightShoulder', 'rightHip'],
            ['leftHip', 'rightHip'],
            ['leftHip', 'leftKnee'],
            ['rightHip', 'rightKnee'],
            ['leftKnee', 'leftAnkle'],
            ['rightKnee', 'rightAnkle']
        ];

        connections.forEach(([partA, partB]) => {
            const pointA = keypoints.find(kp => kp.part === partA);
            const pointB = keypoints.find(kp => kp.part === partB);

            if (pointA && pointB && pointA.score > 0.5 && pointB.score > 0.5) {
                this.ctx.beginPath();
                this.ctx.moveTo(pointA.position.x, pointA.position.y);
                this.ctx.lineTo(pointB.position.x, pointB.position.y);
                this.ctx.strokeStyle = '#ff0000';
                this.ctx.lineWidth = 2;
                this.ctx.stroke();
            }
        });
    }

    analyzeForm() {
        if (!this.currentExercise) {
            this.updateFeedback('Please select an exercise first.', 'warning');
            return;
        }

        if (!this.poses.length) {
            this.updateFeedback('No pose detected. Make sure you\'re in camera view.', 'warning');
            return;
        }

        const analysis = this.performFormAnalysis();
        this.displayFormAnalysis(analysis);
    }

    performFormAnalysis() {
        const pose = this.poses[0];
        const rules = this.exerciseRules[this.currentExercise];
        const feedback = [];
        let score = 100;

        if (!rules) {
            return { score: 0, feedback: ['Exercise analysis not available'] };
        }

        // Simulate form analysis based on exercise
        switch (this.currentExercise) {
            case 'Push-ups':
                feedback.push(...this.analyzePushups(pose));
                break;
            case 'Squats':
                feedback.push(...this.analyzeSquats(pose));
                break;
            case 'Plank':
                feedback.push(...this.analyzePlank(pose));
                break;
        }

        // Calculate score based on feedback
        score = Math.max(0, 100 - (feedback.length * 15));

        return { score, feedback };
    }

    analyzePushups(pose) {
        const feedback = [];
        
        // Simulate push-up analysis
        const leftShoulder = pose.keypoints.find(kp => kp.part === 'leftShoulder');
        const rightShoulder = pose.keypoints.find(kp => kp.part === 'rightShoulder');
        const leftWrist = pose.keypoints.find(kp => kp.part === 'leftWrist');
        const rightWrist = pose.keypoints.find(kp => kp.part === 'rightWrist');

        if (leftShoulder && rightShoulder) {
            const shoulderDiff = Math.abs(leftShoulder.position.y - rightShoulder.position.y);
            if (shoulderDiff > 20) {
                feedback.push('⚠️ Keep shoulders level');
            } else {
                feedback.push('✅ Good shoulder alignment');
            }
        }

        if (leftWrist && rightWrist) {
            const wristWidth = Math.abs(leftWrist.position.x - rightWrist.position.x);
            if (wristWidth < 200) {
                feedback.push('⚠️ Hands too close - widen grip');
            } else {
                feedback.push('✅ Good hand positioning');
            }
        }

        feedback.push('💡 Lower chest closer to ground');
        feedback.push('💡 Keep core engaged');

        return feedback;
    }

    analyzeSquats(pose) {
        const feedback = [];
        
        const leftKnee = pose.keypoints.find(kp => kp.part === 'leftKnee');
        const rightKnee = pose.keypoints.find(kp => kp.part === 'rightKnee');
        const leftHip = pose.keypoints.find(kp => kp.part === 'leftHip');
        const rightHip = pose.keypoints.find(kp => kp.part === 'rightHip');

        if (leftKnee && rightKnee && leftHip && rightHip) {
            const hipLevel = (leftHip.position.y + rightHip.position.y) / 2;
            const kneeLevel = (leftKnee.position.y + rightKnee.position.y) / 2;
            
            if (hipLevel < kneeLevel) {
                feedback.push('✅ Good squat depth');
            } else {
                feedback.push('⚠️ Go deeper - hips below knees');
            }
        }

        feedback.push('💡 Keep chest up');
        feedback.push('💡 Drive through heels');

        return feedback;
    }

    analyzePlank(pose) {
        const feedback = [];
        
        const nose = pose.keypoints.find(kp => kp.part === 'nose');
        const leftHip = pose.keypoints.find(kp => kp.part === 'leftHip');
        const rightHip = pose.keypoints.find(kp => kp.part === 'rightHip');

        if (nose && leftHip && rightHip) {
            const hipLevel = (leftHip.position.y + rightHip.position.y) / 2;
            const headLevel = nose.position.y;
            
            const bodyLine = Math.abs(hipLevel - headLevel);
            if (bodyLine < 50) {
                feedback.push('✅ Good body alignment');
            } else {
                feedback.push('⚠️ Keep body in straight line');
            }
        }

        feedback.push('💡 Engage core muscles');
        feedback.push('💡 Don\'t let hips sag');

        return feedback;
    }

    displayFormAnalysis(analysis) {
        const scoreColor = analysis.score >= 80 ? '#4CAF50' : 
                          analysis.score >= 60 ? '#FF9800' : '#F44336';
        
        const feedbackHtml = `
            <div class="form-score">
                <div class="score-circle" style="border-color: ${scoreColor}">
                    <span style="color: ${scoreColor}">${analysis.score}%</span>
                </div>
                <p>Form Score</p>
            </div>
            <div class="feedback-list">
                ${analysis.feedback.map(item => `<div class="feedback-item">${item}</div>`).join('')}
            </div>
        `;

        this.updateFeedback(feedbackHtml, 'analysis');
    }

    updateExerciseInstructions() {
        if (!this.currentExercise) return;

        const instructions = {
            'Push-ups': 'Position yourself in plank position. Lower chest to ground and push back up.',
            'Squats': 'Stand with feet shoulder-width apart. Lower hips below knees and stand back up.',
            'Plank': 'Hold plank position with straight body line from head to heels.'
        };

        const instruction = instructions[this.currentExercise] || '';
        this.updateFeedback(`Selected: ${this.currentExercise}. ${instruction}`, 'info');
    }

    updateFeedback(content, type = 'info') {
        const feedback = document.querySelector('#form-feedback .feedback-content');
        if (feedback) {
            feedback.innerHTML = content;
            feedback.className = `feedback-content ${type}`;
        }
    }
}

// Form Checker Styles
const formCheckerStyles = `
    .form-checker-btn {
        background: rgba(255,255,255,0.2);
        border: none;
        color: white;
        padding: 8px 12px;
        border-radius: 20px;
        cursor: pointer;
        font-size: 14px;
        transition: all 0.3s ease;
    }

    .form-checker-btn:hover {
        background: rgba(255,255,255,0.3);
        transform: scale(1.05);
    }

    .form-checker-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: none;
        align-items: center;
        justify-content: center;
        z-index: 2000;
    }

    .form-checker-content {
        background: var(--card-bg);
        padding: 2rem;
        border-radius: 15px;
        max-width: 800px;
        width: 90%;
        max-height: 90vh;
        overflow-y: auto;
        position: relative;
    }

    .form-checker-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
    }

    .close-form-checker {
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: var(--text-color);
    }

    .exercise-selector {
        margin-bottom: 1rem;
    }

    .exercise-selector select {
        width: 100%;
        padding: 10px;
        border-radius: 8px;
        border: 1px solid var(--border-color);
        background: var(--card-bg);
        color: var(--text-color);
    }

    .camera-container {
        position: relative;
        margin: 1rem 0;
        text-align: center;
    }

    #form-video {
        width: 100%;
        max-width: 640px;
        border-radius: 10px;
    }

    #form-canvas {
        position: absolute;
        top: 0;
        left: 50%;
        transform: translateX(-50%);
        pointer-events: none;
        border-radius: 10px;
    }

    .form-controls {
        display: flex;
        gap: 10px;
        justify-content: center;
        margin: 1rem 0;
    }

    .form-controls button {
        padding: 10px 15px;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-size: 14px;
        transition: all 0.3s ease;
    }

    .btn-success {
        background: #4CAF50;
        color: white;
    }

    .form-feedback {
        margin: 1rem 0;
        padding: 1rem;
        border-radius: 10px;
        background: rgba(102, 126, 234, 0.1);
    }

    .feedback-content.success {
        color: #4CAF50;
    }

    .feedback-content.error {
        color: #F44336;
    }

    .feedback-content.warning {
        color: #FF9800;
    }

    .feedback-content.analysis {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .form-score {
        text-align: center;
    }

    .score-circle {
        width: 80px;
        height: 80px;
        border: 4px solid;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 10px;
    }

    .score-circle span {
        font-size: 18px;
        font-weight: bold;
    }

    .feedback-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .feedback-item {
        padding: 8px 12px;
        background: rgba(255,255,255,0.1);
        border-radius: 8px;
        font-size: 14px;
    }

    .form-tips ul {
        margin: 0;
        padding-left: 1.5rem;
    }

    .form-tips li {
        margin-bottom: 0.5rem;
        color: var(--text-color);
    }
`;

// Add styles
const formStyleSheet = document.createElement('style');
formStyleSheet.textContent = formCheckerStyles;
document.head.appendChild(formStyleSheet);

// Initialize Form Checker
document.addEventListener('DOMContentLoaded', () => {
    window.formChecker = new FormChecker();
});
