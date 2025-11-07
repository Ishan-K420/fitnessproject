// Repository Pattern - demonstrates Data Access Layer abstraction
class ExerciseRepository {
    constructor() {
        this.exercises = new Map(); // In-memory storage (could be replaced with database)
        this.nextId = 1;
    }

    // CRUD Operations following Repository Pattern

    save(exercise) {
        try {
            if (!exercise || !exercise.getId()) {
                throw new Error('Invalid exercise data');
            }
            
            this.exercises.set(exercise.getId(), exercise);
            return exercise;
        } catch (error) {
            throw new Error(`Failed to save exercise: ${error.message}`);
        }
    }

    findById(id) {
        try {
            return this.exercises.get(id) || null;
        } catch (error) {
            throw new Error(`Failed to find exercise by ID: ${error.message}`);
        }
    }

    findAll() {
        try {
            return Array.from(this.exercises.values());
        } catch (error) {
            throw new Error(`Failed to retrieve all exercises: ${error.message}`);
        }
    }

    findByMuscleGroup(muscleGroup) {
        try {
            return this.findAll().filter(exercise => 
                exercise.getPrimaryMuscle().toLowerCase() === muscleGroup.toLowerCase()
            );
        } catch (error) {
            throw new Error(`Failed to find exercises by muscle group: ${error.message}`);
        }
    }

    findByEquipment(equipment) {
        try {
            return this.findAll().filter(exercise => 
                exercise.getEquipment().toLowerCase() === equipment.toLowerCase()
            );
        } catch (error) {
            throw new Error(`Failed to find exercises by equipment: ${error.message}`);
        }
    }

    findByDifficulty(difficulty) {
        try {
            return this.findAll().filter(exercise => 
                exercise.getDifficulty().toLowerCase() === difficulty.toLowerCase()
            );
        } catch (error) {
            throw new Error(`Failed to find exercises by difficulty: ${error.message}`);
        }
    }

    update(id, updatedExercise) {
        try {
            if (!this.exercises.has(id)) {
                throw new Error('Exercise not found');
            }
            
            this.exercises.set(id, updatedExercise);
            return updatedExercise;
        } catch (error) {
            throw new Error(`Failed to update exercise: ${error.message}`);
        }
    }

    delete(id) {
        try {
            if (!this.exercises.has(id)) {
                throw new Error('Exercise not found');
            }
            
            return this.exercises.delete(id);
        } catch (error) {
            throw new Error(`Failed to delete exercise: ${error.message}`);
        }
    }

    count() {
        return this.exercises.size;
    }

    // Advanced query methods demonstrating Collection operations (Java Stream API concepts)
    findByMultipleCriteria(criteria) {
        try {
            let results = this.findAll();

            // Chain filters like Java Stream operations
            if (criteria.muscleGroup) {
                results = results.filter(ex => 
                    ex.getPrimaryMuscle().toLowerCase().includes(criteria.muscleGroup.toLowerCase())
                );
            }

            if (criteria.equipment) {
                results = results.filter(ex => 
                    ex.getEquipment().toLowerCase().includes(criteria.equipment.toLowerCase())
                );
            }

            if (criteria.difficulty) {
                results = results.filter(ex => 
                    ex.getDifficulty().toLowerCase() === criteria.difficulty.toLowerCase()
                );
            }

            // Sort results (similar to Java Comparator)
            if (criteria.sortBy) {
                results.sort((a, b) => {
                    switch (criteria.sortBy) {
                        case 'name':
                            return a.getName().localeCompare(b.getName());
                        case 'difficulty':
                            const difficultyOrder = { 'beginner': 1, 'intermediate': 2, 'advanced': 3 };
                            return difficultyOrder[a.getDifficulty().toLowerCase()] - 
                                   difficultyOrder[b.getDifficulty().toLowerCase()];
                        default:
                            return 0;
                    }
                });
            }

            return results;
        } catch (error) {
            throw new Error(`Failed to execute complex query: ${error.message}`);
        }
    }
}

module.exports = ExerciseRepository;
