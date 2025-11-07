// ExerciseManager class - demonstrates Singleton Pattern and API management
class ExerciseManager {
    static instance = null;
    
    constructor() {
        if (ExerciseManager.instance) {
            return ExerciseManager.instance;
        }
        
        this.baseUrl = '/api';
        this.exercises = [];
        this.muscleGroups = [];
        this.currentFilters = {
            muscle: null,
            equipment: null,
            difficulty: null
        };
        
        ExerciseManager.instance = this;
    }

    // Singleton Pattern
    static getInstance() {
        if (!ExerciseManager.instance) {
            ExerciseManager.instance = new ExerciseManager();
        }
        return ExerciseManager.instance;
    }

    // API Methods with Exception Handling
    async fetchExercises(filters = {}) {
        try {
            const queryParams = new URLSearchParams();
            
            Object.entries(filters).forEach(([key, value]) => {
                if (value) {
                    queryParams.append(key, value);
                }
            });

            const url = `${this.baseUrl}/exercises${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.exercises = await response.json();
            return this.exercises;
        } catch (error) {
            console.error('Failed to fetch exercises:', error);
            throw new Error(`Failed to load exercises: ${error.message}`);
        }
    }

    async fetchExerciseById(id) {
        try {
            const response = await fetch(`${this.baseUrl}/exercises/${id}`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Failed to fetch exercise details:', error);
            throw new Error(`Failed to load exercise details: ${error.message}`);
        }
    }

    async fetchMuscleGroups() {
        try {
            const response = await fetch(`${this.baseUrl}/muscles`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.muscleGroups = await response.json();
            return this.muscleGroups;
        } catch (error) {
            console.error('Failed to fetch muscle groups:', error);
            throw new Error(`Failed to load muscle groups: ${error.message}`);
        }
    }

    // Filter Management (demonstrates Encapsulation)
    setFilter(filterType, value) {
        if (this.currentFilters.hasOwnProperty(filterType)) {
            this.currentFilters[filterType] = value;
        } else {
            throw new Error(`Invalid filter type: ${filterType}`);
        }
    }

    getFilter(filterType) {
        if (this.currentFilters.hasOwnProperty(filterType)) {
            return this.currentFilters[filterType];
        }
        throw new Error(`Invalid filter type: ${filterType}`);
    }

    clearFilters() {
        this.currentFilters = {
            muscle: null,
            equipment: null,
            difficulty: null
        };
    }

    getCurrentFilters() {
        // Return copy to prevent external modification (Encapsulation)
        return { ...this.currentFilters };
    }

    // Exercise Operations (demonstrates Collection operations like Java Stream API)
    filterExercisesByMuscle(muscle) {
        return this.exercises.filter(exercise => 
            exercise.primaryMuscle.toLowerCase() === muscle.toLowerCase()
        );
    }

    filterExercisesByEquipment(equipment) {
        return this.exercises.filter(exercise => 
            exercise.equipment.toLowerCase() === equipment.toLowerCase()
        );
    }

    filterExercisesByDifficulty(difficulty) {
        return this.exercises.filter(exercise => 
            exercise.difficulty.toLowerCase() === difficulty.toLowerCase()
        );
    }

    // Advanced filtering with multiple criteria (Chain of Responsibility pattern)
    getFilteredExercises() {
        let filtered = [...this.exercises];

        if (this.currentFilters.muscle) {
            filtered = filtered.filter(exercise => 
                exercise.primaryMuscle.toLowerCase() === this.currentFilters.muscle.toLowerCase()
            );
        }

        if (this.currentFilters.equipment) {
            filtered = filtered.filter(exercise => 
                exercise.equipment.toLowerCase() === this.currentFilters.equipment.toLowerCase()
            );
        }

        if (this.currentFilters.difficulty) {
            filtered = filtered.filter(exercise => 
                exercise.difficulty.toLowerCase() === this.currentFilters.difficulty.toLowerCase()
            );
        }

        return filtered;
    }

    // Sorting methods (similar to Java Comparator)
    sortExercisesByName(exercises = this.exercises) {
        return [...exercises].sort((a, b) => a.name.localeCompare(b.name));
    }

    sortExercisesByDifficulty(exercises = this.exercises) {
        const difficultyOrder = { 'beginner': 1, 'intermediate': 2, 'advanced': 3 };
        return [...exercises].sort((a, b) => 
            difficultyOrder[a.difficulty.toLowerCase()] - difficultyOrder[b.difficulty.toLowerCase()]
        );
    }

    // Search functionality
    searchExercises(query) {
        const searchTerm = query.toLowerCase();
        return this.exercises.filter(exercise => 
            exercise.name.toLowerCase().includes(searchTerm) ||
            exercise.description.toLowerCase().includes(searchTerm) ||
            exercise.primaryMuscle.toLowerCase().includes(searchTerm)
        );
    }

    // Statistics methods
    getExerciseCount() {
        return this.exercises.length;
    }

    getExerciseCountByMuscle() {
        const counts = {};
        this.exercises.forEach(exercise => {
            const muscle = exercise.primaryMuscle;
            counts[muscle] = (counts[muscle] || 0) + 1;
        });
        return counts;
    }

    getExerciseCountByDifficulty() {
        const counts = {};
        this.exercises.forEach(exercise => {
            const difficulty = exercise.difficulty;
            counts[difficulty] = (counts[difficulty] || 0) + 1;
        });
        return counts;
    }
}

// Exercise class for client-side representation
class Exercise {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.description = data.description;
        this.primaryMuscle = data.primaryMuscle;
        this.secondaryMuscles = data.secondaryMuscles || [];
        this.equipment = data.equipment;
        this.difficulty = data.difficulty;
        this.instructions = data.instructions || [];
        this.imageUrl = data.imageUrl;
        this.type = data.type;
        this.reps = data.reps;
        this.sets = data.sets;
        this.weight = data.weight;
    }

    // Method to get formatted difficulty class for CSS
    getDifficultyClass() {
        return `difficulty-${this.difficulty.toLowerCase()}`;
    }

    // Method to check if exercise requires equipment
    requiresEquipment() {
        return this.equipment && this.equipment.toLowerCase() !== 'bodyweight';
    }

    // Method to get exercise summary
    getSummary() {
        let summary = `${this.name} - ${this.difficulty} level`;
        if (this.type === 'Bodyweight') {
            summary += ` (${this.sets} sets of ${this.reps} reps)`;
        } else if (this.type === 'Weighted') {
            summary += ` (${this.sets} sets of ${this.reps} reps)`;
        }
        return summary;
    }
}
