// UIController class - demonstrates MVC pattern and Event Handling
class UIController {
    constructor(exerciseManager) {
        this.exerciseManager = exerciseManager;
        this.selectedMuscle = null;
        this.currentView = 'front';
        this.initializeEventListeners();
        this.loadInitialData();
    }

    // Event Listener Setup (Observer Pattern)
    initializeEventListeners() {
        // Muscle dropdown selection
        const muscleDropdown = document.getElementById('muscle-dropdown');
        if (muscleDropdown) {
            muscleDropdown.addEventListener('change', (e) => {
                this.handleMuscleDropdownChange(e.target.value);
            });
        }

        // View toggle buttons
        const frontViewBtn = document.getElementById('front-view');
        const backViewBtn = document.getElementById('back-view');
        
        if (frontViewBtn) {
            frontViewBtn.addEventListener('click', () => {
                this.switchView('front');
            });
        }
        
        if (backViewBtn) {
            backViewBtn.addEventListener('click', () => {
                this.switchView('back');
            });
        }

        // Muscle group selection
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('muscle-overlay')) {
                this.handleMuscleSelection(e.target);
            }
        });

        // Filter changes
        const equipmentFilter = document.getElementById('equipment-filter');
        const difficultyFilter = document.getElementById('difficulty-filter');
        const clearFiltersBtn = document.getElementById('clear-filters');

        if (equipmentFilter) {
            equipmentFilter.addEventListener('change', (e) => {
                this.handleFilterChange('equipment', e.target.value);
            });
        }

        if (difficultyFilter) {
            difficultyFilter.addEventListener('change', (e) => {
                this.handleFilterChange('difficulty', e.target.value);
            });
        }

        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                this.clearAllFilters();
            });
        }

        // Exercise card clicks
        document.addEventListener('click', (e) => {
            if (e.target.closest('.exercise-card')) {
                const exerciseId = e.target.closest('.exercise-card').dataset.exerciseId;
                this.showExerciseDetails(exerciseId);
            }
        });

        // Modal close
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('close-modal') || e.target.classList.contains('exercise-modal')) {
                this.closeModal();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    // Initial data loading
    async loadInitialData() {
        try {
            this.showLoading();
            await this.exerciseManager.fetchExercises();
            await this.exerciseManager.fetchMuscleGroups();
            this.renderExercises(this.exerciseManager.exercises);
            this.hideLoading();
        } catch (error) {
            this.showError('Failed to load initial data: ' + error.message);
        }
    }

    // Muscle Dropdown Handler
    async handleMuscleDropdownChange(muscleName) {
        if (!muscleName) {
            this.clearAllFilters();
            return;
        }
        
        try {
            // Clear visual selection and set new one
            this.clearMuscleSelection();
            this.selectedMuscle = muscleName;
            
            // Highlight muscle on diagram
            const muscleElements = document.querySelectorAll(`[data-muscle="${muscleName}"]`);
            muscleElements.forEach(element => {
                if (element.classList.contains('muscle-overlay')) {
                    element.classList.add('selected');
                }
            });
            
            // Update UI
            this.updateSelectedMuscleInfo(muscleName);
            
            // Set filter and fetch exercises
            this.exerciseManager.setFilter('muscle', muscleName);
            this.showLoading();
            
            await this.exerciseManager.fetchExercises(this.exerciseManager.getCurrentFilters());
            this.renderExercises(this.exerciseManager.exercises);
            this.hideLoading();
            
        } catch (error) {
            this.showError('Failed to load exercises for ' + muscleName + ': ' + error.message);
        }
    }

    // View Switching Handler
    switchView(view) {
        this.currentView = view;
        
        const frontBody = document.getElementById('front-body');
        const backBody = document.getElementById('back-body');
        const frontBtn = document.getElementById('front-view');
        const backBtn = document.getElementById('back-view');
        
        if (view === 'front') {
            frontBody.style.display = 'block';
            backBody.style.display = 'none';
            frontBtn.classList.add('active');
            backBtn.classList.remove('active');
        } else {
            frontBody.style.display = 'none';
            backBody.style.display = 'block';
            backBtn.classList.add('active');
            frontBtn.classList.remove('active');
        }
        
        // Clear selection when switching views
        this.clearMuscleSelection();
        
        // If a muscle was selected, try to highlight it in the new view
        if (this.selectedMuscle) {
            const muscleElements = document.querySelectorAll(`[data-muscle="${this.selectedMuscle}"]`);
            muscleElements.forEach(element => {
                if (element.closest(`#${view}-body`)) {
                    element.classList.add('selected');
                }
            });
        }
    }

    // Muscle Selection Handler
    async handleMuscleSelection(muscleElement) {
        try {
            // Visual feedback
            this.clearMuscleSelection();
            muscleElement.classList.add('selected');
            
            const muscleName = muscleElement.dataset.muscle;
            this.selectedMuscle = muscleName;
            
            // Sync dropdown
            const dropdown = document.getElementById('muscle-dropdown');
            if (dropdown) {
                dropdown.value = muscleName;
            }
            
            // Update UI
            this.updateSelectedMuscleInfo(muscleName);
            
            // Set filter and fetch exercises
            this.exerciseManager.setFilter('muscle', muscleName);
            this.showLoading();
            
            await this.exerciseManager.fetchExercises(this.exerciseManager.getCurrentFilters());
            this.renderExercises(this.exerciseManager.exercises);
            this.hideLoading();
            
        } catch (error) {
            this.showError('Failed to load exercises for ' + muscleName + ': ' + error.message);
        }
    }

    // Filter Change Handler
    async handleFilterChange(filterType, value) {
        try {
            this.exerciseManager.setFilter(filterType, value || null);
            this.showLoading();
            
            await this.exerciseManager.fetchExercises(this.exerciseManager.getCurrentFilters());
            this.renderExercises(this.exerciseManager.exercises);
            this.hideLoading();
            
        } catch (error) {
            this.showError('Failed to apply filter: ' + error.message);
        }
    }

    // Clear all filters
    async clearAllFilters() {
        try {
            // Reset UI elements
            document.getElementById('equipment-filter').value = '';
            document.getElementById('difficulty-filter').value = '';
            this.clearMuscleSelection();
            
            // Reset manager filters
            this.exerciseManager.clearFilters();
            this.selectedMuscle = null;
            
            // Update UI
            this.updateSelectedMuscleInfo(null);
            this.showLoading();
            
            // Fetch all exercises
            await this.exerciseManager.fetchExercises();
            this.renderExercises(this.exerciseManager.exercises);
            this.hideLoading();
            
        } catch (error) {
            this.showError('Failed to clear filters: ' + error.message);
        }
    }

    // UI Rendering Methods
    renderExercises(exercises) {
        const container = document.getElementById('exercises-container');
        
        if (!exercises || exercises.length === 0) {
            container.innerHTML = `
                <div class="no-exercises">
                    <h3>No exercises found</h3>
                    <p>Try adjusting your filters or selecting a different muscle group.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = exercises.map(exercise => this.createExerciseCard(exercise)).join('');
    }

    createExerciseCard(exercise) {
        const exerciseObj = new Exercise(exercise);
        
        // Get animation HTML
        const animationHtml = window.exerciseAnimations ? 
            window.exerciseAnimations.createAnimationElement(exercise.name) : '';
        
        return `
            <div class="exercise-card" data-exercise-id="${exercise.id}">
                ${animationHtml}
                <h4>${exercise.name}</h4>
                <p>${exercise.description}</p>
                <div class="exercise-meta">
                    <span class="exercise-type">${exercise.equipment}</span>
                    <span class="exercise-difficulty ${exerciseObj.getDifficultyClass()}">${exercise.difficulty}</span>
                </div>
                ${exercise.type === 'Bodyweight' ? 
                    `<div class="exercise-stats">
                        <small>${exercise.sets} sets × ${exercise.reps} reps</small>
                    </div>` : 
                    exercise.type === 'Weighted' ? 
                    `<div class="exercise-stats">
                        <small>${exercise.sets} sets × ${exercise.reps} reps</small>
                    </div>` : ''
                }
                <div class="exercise-actions">
                    <button class="btn-primary view-details" onclick="uiController.showExerciseDetails(${exercise.id})">
                        View Details
                    </button>
                    <button class="btn-secondary watch-demo" onclick="window.exerciseAnimations?.createVideoModal('${exercise.name}')">
                        🎬 Demo
                    </button>
                </div>
            </div>
        `;
    }

    // Exercise Details Modal
    async showExerciseDetails(exerciseId) {
        try {
            const exercise = await this.exerciseManager.fetchExerciseById(exerciseId);
            const modal = document.getElementById('exercise-modal');
            const detailsContainer = document.getElementById('exercise-details');
            
            detailsContainer.innerHTML = this.createExerciseDetailsHTML(exercise);
            modal.style.display = 'flex';
            
        } catch (error) {
            this.showError('Failed to load exercise details: ' + error.message);
        }
    }

    createExerciseDetailsHTML(exercise) {
        const exerciseObj = new Exercise(exercise);
        
        return `
            <h2>${exercise.name}</h2>
            <div class="exercise-detail-meta">
                <span class="exercise-type">${exercise.equipment}</span>
                <span class="exercise-difficulty ${exerciseObj.getDifficultyClass()}">${exercise.difficulty}</span>
            </div>
            
            <div class="exercise-description">
                <h3>Description</h3>
                <p>${exercise.description}</p>
            </div>
            
            <div class="exercise-muscles">
                <h3>Target Muscles</h3>
                <p><strong>Primary:</strong> ${exercise.primaryMuscle}</p>
                ${exercise.secondaryMuscles && exercise.secondaryMuscles.length > 0 ? 
                    `<p><strong>Secondary:</strong> ${exercise.secondaryMuscles.join(', ')}</p>` : ''
                }
            </div>
            
            ${exercise.instructions && exercise.instructions.length > 0 ? `
                <div class="exercise-instructions">
                    <h3>Instructions</h3>
                    <ol>
                        ${exercise.instructions.map(instruction => `<li>${instruction}</li>`).join('')}
                    </ol>
                </div>
            ` : ''}
            
            ${exercise.type === 'Bodyweight' || exercise.type === 'Weighted' ? `
                <div class="exercise-workout-info">
                    <h3>Workout Information</h3>
                    <p><strong>Sets:</strong> ${exercise.sets}</p>
                    <p><strong>Reps:</strong> ${exercise.reps}</p>
                    ${exercise.weight ? `<p><strong>Weight:</strong> ${exercise.weight} lbs</p>` : ''}
                </div>
            ` : ''}
        `;
    }

    closeModal() {
        const modal = document.getElementById('exercise-modal');
        modal.style.display = 'none';
    }

    // UI State Management
    updateSelectedMuscleInfo(muscleName) {
        const nameElement = document.getElementById('selected-muscle-name');
        const descriptionElement = document.getElementById('selected-muscle-description');
        
        if (muscleName) {
            nameElement.textContent = muscleName + ' Exercises';
            descriptionElement.textContent = `Showing exercises that target the ${muscleName.toLowerCase()} muscles`;
        } else {
            nameElement.textContent = 'Select a muscle group';
            descriptionElement.textContent = 'Click on a muscle group above to see exercises';
        }
    }

    clearMuscleSelection() {
        document.querySelectorAll('.muscle-overlay.selected').forEach(element => {
            element.classList.remove('selected');
        });
    }

    // Loading and Error States
    showLoading() {
        const container = document.getElementById('exercises-container');
        container.innerHTML = '<div class="loading">Loading exercises...</div>';
    }

    hideLoading() {
        // Loading is hidden when content is rendered
    }

    showError(message) {
        const container = document.getElementById('exercises-container');
        container.innerHTML = `
            <div class="error-message">
                <h3>Error</h3>
                <p>${message}</p>
                <button onclick="location.reload()" class="btn-secondary">Retry</button>
            </div>
        `;
    }

    // Utility Methods
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Animation helpers
    fadeIn(element, duration = 300) {
        element.style.opacity = 0;
        element.style.display = 'block';
        
        let start = performance.now();
        
        function animate(currentTime) {
            let elapsed = currentTime - start;
            let progress = elapsed / duration;
            
            if (progress < 1) {
                element.style.opacity = progress;
                requestAnimationFrame(animate);
            } else {
                element.style.opacity = 1;
            }
        }
        
        requestAnimationFrame(animate);
    }

    fadeOut(element, duration = 300) {
        let start = performance.now();
        let startOpacity = parseFloat(element.style.opacity) || 1;
        
        function animate(currentTime) {
            let elapsed = currentTime - start;
            let progress = elapsed / duration;
            
            if (progress < 1) {
                element.style.opacity = startOpacity * (1 - progress);
                requestAnimationFrame(animate);
            } else {
                element.style.opacity = 0;
                element.style.display = 'none';
            }
        }
        
        requestAnimationFrame(animate);
    }
}
