// Base Exercise class - demonstrates Abstraction and Encapsulation
class Exercise {
    #id;
    #name;
    #description;
    #primaryMuscle;
    #secondaryMuscles;
    #equipment;
    #difficulty;
    #instructions;
    #imageUrl;

    constructor(id, name, description, primaryMuscle, equipment, difficulty) {
        this.#id = id;
        this.#name = name;
        this.#description = description;
        this.#primaryMuscle = primaryMuscle;
        this.#secondaryMuscles = [];
        this.#equipment = equipment;
        this.#difficulty = difficulty;
        this.#instructions = [];
        this.#imageUrl = null;
    }

    // Getters (Encapsulation)
    getId() { return this.#id; }
    getName() { return this.#name; }
    getDescription() { return this.#description; }
    getPrimaryMuscle() { return this.#primaryMuscle; }
    getSecondaryMuscles() { return [...this.#secondaryMuscles]; }
    getEquipment() { return this.#equipment; }
    getDifficulty() { return this.#difficulty; }
    getInstructions() { return [...this.#instructions]; }
    getImageUrl() { return this.#imageUrl; }

    // Setters with validation (Encapsulation)
    setSecondaryMuscles(muscles) {
        if (Array.isArray(muscles)) {
            this.#secondaryMuscles = [...muscles];
        }
    }

    setInstructions(instructions) {
        if (Array.isArray(instructions)) {
            this.#instructions = [...instructions];
        }
    }

    setImageUrl(url) {
        this.#imageUrl = url;
    }

    // Abstract method to be overridden (Polymorphism)
    getExerciseType() {
        throw new Error('getExerciseType must be implemented by subclass');
    }

    // Common method for all exercises
    toJSON() {
        return {
            id: this.#id,
            name: this.#name,
            description: this.#description,
            primaryMuscle: this.#primaryMuscle,
            secondaryMuscles: this.#secondaryMuscles,
            equipment: this.#equipment,
            difficulty: this.#difficulty,
            instructions: this.#instructions,
            imageUrl: this.#imageUrl,
            type: this.getExerciseType()
        };
    }
}

// Inheritance - BodyweightExercise extends Exercise
class BodyweightExercise extends Exercise {
    #reps;
    #sets;

    constructor(id, name, description, primaryMuscle, difficulty, reps = 10, sets = 3) {
        super(id, name, description, primaryMuscle, 'Bodyweight', difficulty);
        this.#reps = reps;
        this.#sets = sets;
    }

    getReps() { return this.#reps; }
    getSets() { return this.#sets; }

    setReps(reps) {
        if (reps > 0) this.#reps = reps;
    }

    setSets(sets) {
        if (sets > 0) this.#sets = sets;
    }

    // Polymorphism - Override abstract method
    getExerciseType() {
        return 'Bodyweight';
    }

    toJSON() {
        return {
            ...super.toJSON(),
            reps: this.#reps,
            sets: this.#sets
        };
    }
}

// Inheritance - WeightedExercise extends Exercise
class WeightedExercise extends Exercise {
    #weight;
    #reps;
    #sets;

    constructor(id, name, description, primaryMuscle, equipment, difficulty, weight = 0, reps = 8, sets = 3) {
        super(id, name, description, primaryMuscle, equipment, difficulty);
        this.#weight = weight;
        this.#reps = reps;
        this.#sets = sets;
    }

    getWeight() { return this.#weight; }
    getReps() { return this.#reps; }
    getSets() { return this.#sets; }

    setWeight(weight) {
        if (weight >= 0) this.#weight = weight;
    }

    setReps(reps) {
        if (reps > 0) this.#reps = reps;
    }

    setSets(sets) {
        if (sets > 0) this.#sets = sets;
    }

    // Polymorphism - Override abstract method
    getExerciseType() {
        return 'Weighted';
    }

    toJSON() {
        return {
            ...super.toJSON(),
            weight: this.#weight,
            reps: this.#reps,
            sets: this.#sets
        };
    }
}

module.exports = { Exercise, BodyweightExercise, WeightedExercise };
