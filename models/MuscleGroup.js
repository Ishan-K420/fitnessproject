// MuscleGroup class - demonstrates Encapsulation and Data Management
class MuscleGroup {
    #name;
    #category;
    #description;
    #bodyPart;

    constructor(name, category, bodyPart, description = '') {
        this.#name = name;
        this.#category = category;
        this.#bodyPart = bodyPart;
        this.#description = description;
    }

    // Getters
    getName() { return this.#name; }
    getCategory() { return this.#category; }
    getBodyPart() { return this.#bodyPart; }
    getDescription() { return this.#description; }

    // Setters with validation
    setDescription(description) {
        if (typeof description === 'string') {
            this.#description = description;
        }
    }

    toJSON() {
        return {
            name: this.#name,
            category: this.#category,
            bodyPart: this.#bodyPart,
            description: this.#description
        };
    }

    // Static factory method (Factory Pattern)
    static createUpperBodyMuscle(name, description) {
        return new MuscleGroup(name, 'Upper Body', 'Torso', description);
    }

    static createLowerBodyMuscle(name, description) {
        return new MuscleGroup(name, 'Lower Body', 'Legs', description);
    }

    static createCoreMuscle(name, description) {
        return new MuscleGroup(name, 'Core', 'Torso', description);
    }
}

module.exports = MuscleGroup;
