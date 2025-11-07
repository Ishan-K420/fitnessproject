const { BodyweightExercise, WeightedExercise } = require('../models/Exercise');
const MuscleGroup = require('../models/MuscleGroup');
const ExerciseRepository = require('../repositories/ExerciseRepository');

// Service Layer - demonstrates Business Logic separation and Dependency Injection
class ExerciseService {
    constructor() {
        this.exerciseRepository = new ExerciseRepository();
        this.muscleGroups = new Map();
        this.initializeMuscleGroups();
    }

    initializeMuscleGroups() {
        // Using Factory Pattern for muscle group creation
        const muscles = [
            MuscleGroup.createUpperBodyMuscle('Chest', 'Pectoral muscles'),
            MuscleGroup.createUpperBodyMuscle('Back', 'Latissimus dorsi and rhomboids'),
            MuscleGroup.createUpperBodyMuscle('Lats', 'Latissimus dorsi muscles'),
            MuscleGroup.createUpperBodyMuscle('Traps', 'Trapezius muscles'),
            MuscleGroup.createUpperBodyMuscle('Lower Back', 'Lower back muscles'),
            MuscleGroup.createUpperBodyMuscle('Shoulders', 'Deltoid muscles'),
            MuscleGroup.createUpperBodyMuscle('Biceps', 'Bicep brachii'),
            MuscleGroup.createUpperBodyMuscle('Triceps', 'Tricep brachii'),
            MuscleGroup.createUpperBodyMuscle('Forearms', 'Forearm muscles'),
            MuscleGroup.createLowerBodyMuscle('Quadriceps', 'Front thigh muscles'),
            MuscleGroup.createLowerBodyMuscle('Hamstrings', 'Back thigh muscles'),
            MuscleGroup.createLowerBodyMuscle('Glutes', 'Gluteal muscles'),
            MuscleGroup.createLowerBodyMuscle('Calves', 'Calf muscles'),
            MuscleGroup.createCoreMuscle('Abs', 'Abdominal muscles'),
            MuscleGroup.createCoreMuscle('Obliques', 'Oblique muscles')
        ];

        muscles.forEach(muscle => {
            this.muscleGroups.set(muscle.getName(), muscle);
        });
    }

    // Repository Pattern - delegate data operations
    getExercises(filters = {}) {
        try {
            let exercises = this.exerciseRepository.findAll();

            // Apply filters using Stream-like operations (Java concept)
            if (filters.muscle) {
                exercises = exercises.filter(ex => 
                    ex.getPrimaryMuscle().toLowerCase() === filters.muscle.toLowerCase()
                );
            }

            if (filters.equipment) {
                exercises = exercises.filter(ex => 
                    ex.getEquipment().toLowerCase() === filters.equipment.toLowerCase()
                );
            }

            if (filters.difficulty) {
                exercises = exercises.filter(ex => 
                    ex.getDifficulty().toLowerCase() === filters.difficulty.toLowerCase()
                );
            }

            return exercises.map(ex => ex.toJSON());
        } catch (error) {
            throw new Error(`Failed to retrieve exercises: ${error.message}`);
        }
    }

    getExerciseById(id) {
        try {
            const exercise = this.exerciseRepository.findById(parseInt(id));
            return exercise ? exercise.toJSON() : null;
        } catch (error) {
            throw new Error(`Failed to retrieve exercise: ${error.message}`);
        }
    }

    getAllMuscleGroups() {
        return Array.from(this.muscleGroups.values()).map(muscle => muscle.toJSON());
    }

    // Factory Method Pattern - create different exercise types
    createExercise(type, exerciseData) {
        const { id, name, description, primaryMuscle, equipment, difficulty } = exerciseData;

        switch (type.toLowerCase()) {
            case 'bodyweight':
                return new BodyweightExercise(id, name, description, primaryMuscle, difficulty);
            case 'weighted':
                return new WeightedExercise(id, name, description, primaryMuscle, equipment, difficulty);
            default:
                throw new Error(`Unknown exercise type: ${type}`);
        }
    }

    async loadSampleData() {
        try {
            const sampleExercises = [
                // CHEST EXERCISES
                { type: 'bodyweight', data: { id: 1, name: 'Push-ups', description: 'Classic chest exercise', primaryMuscle: 'Chest', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 2, name: 'Diamond Push-ups', description: 'Tricep-focused push-up variation', primaryMuscle: 'Chest', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 3, name: 'Wide-Grip Push-ups', description: 'Chest-focused push-up variation', primaryMuscle: 'Chest', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 4, name: 'Decline Push-ups', description: 'Feet elevated push-ups', primaryMuscle: 'Chest', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 5, name: 'Chest Dips', description: 'Bodyweight chest dips', primaryMuscle: 'Chest', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 6, name: 'Bench Press', description: 'Classic barbell chest press', primaryMuscle: 'Chest', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 7, name: 'Incline Bench Press', description: 'Upper chest focused press', primaryMuscle: 'Chest', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 8, name: 'Dumbbell Flyes', description: 'Chest isolation exercise', primaryMuscle: 'Chest', equipment: 'Dumbbell', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 9, name: 'Cable Crossovers', description: 'Cable chest isolation', primaryMuscle: 'Chest', equipment: 'Cable', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 10, name: 'Chest Press Machine', description: 'Machine chest press', primaryMuscle: 'Chest', equipment: 'Machine', difficulty: 'Beginner' }},

                // BACK EXERCISES
                { type: 'bodyweight', data: { id: 11, name: 'Pull-ups', description: 'Classic back exercise', primaryMuscle: 'Back', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 12, name: 'Chin-ups', description: 'Underhand pull-ups', primaryMuscle: 'Back', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 13, name: 'Wide-Grip Pull-ups', description: 'Lat-focused pull-ups', primaryMuscle: 'Back', difficulty: 'Advanced' }},
                { type: 'bodyweight', data: { id: 14, name: 'Inverted Rows', description: 'Horizontal pulling exercise', primaryMuscle: 'Back', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 15, name: 'Superman', description: 'Lower back strengthening', primaryMuscle: 'Back', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 16, name: 'Deadlifts', description: 'Full body compound movement', primaryMuscle: 'Back', equipment: 'Barbell', difficulty: 'Advanced' }},
                { type: 'weighted', data: { id: 17, name: 'Bent-Over Rows', description: 'Barbell rowing exercise', primaryMuscle: 'Back', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 18, name: 'T-Bar Rows', description: 'T-bar rowing exercise', primaryMuscle: 'Back', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 19, name: 'Lat Pulldowns', description: 'Cable lat exercise', primaryMuscle: 'Back', equipment: 'Cable', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 20, name: 'Seated Cable Rows', description: 'Seated rowing exercise', primaryMuscle: 'Back', equipment: 'Cable', difficulty: 'Beginner' }},

                // SHOULDERS EXERCISES
                { type: 'bodyweight', data: { id: 21, name: 'Pike Push-ups', description: 'Shoulder-focused push-ups', primaryMuscle: 'Shoulders', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 22, name: 'Handstand Push-ups', description: 'Advanced shoulder exercise', primaryMuscle: 'Shoulders', difficulty: 'Advanced' }},
                { type: 'bodyweight', data: { id: 23, name: 'Wall Handstand Hold', description: 'Shoulder stability exercise', primaryMuscle: 'Shoulders', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 24, name: 'Overhead Press', description: 'Standing shoulder press', primaryMuscle: 'Shoulders', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 25, name: 'Dumbbell Shoulder Press', description: 'Seated shoulder press', primaryMuscle: 'Shoulders', equipment: 'Dumbbell', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 26, name: 'Lateral Raises', description: 'Side deltoid isolation', primaryMuscle: 'Shoulders', equipment: 'Dumbbell', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 27, name: 'Front Raises', description: 'Front deltoid isolation', primaryMuscle: 'Shoulders', equipment: 'Dumbbell', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 28, name: 'Rear Delt Flyes', description: 'Rear deltoid isolation', primaryMuscle: 'Shoulders', equipment: 'Dumbbell', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 29, name: 'Arnold Press', description: 'Rotating shoulder press', primaryMuscle: 'Shoulders', equipment: 'Dumbbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 30, name: 'Upright Rows', description: 'Shoulder and trap exercise', primaryMuscle: 'Shoulders', equipment: 'Barbell', difficulty: 'Intermediate' }},

                // BICEPS EXERCISES
                { type: 'bodyweight', data: { id: 31, name: 'Chin-ups', description: 'Bicep-focused pull-ups', primaryMuscle: 'Biceps', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 32, name: 'Inverted Curls', description: 'Bodyweight bicep curls', primaryMuscle: 'Biceps', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 33, name: 'Barbell Curls', description: 'Classic bicep exercise', primaryMuscle: 'Biceps', equipment: 'Barbell', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 34, name: 'Dumbbell Curls', description: 'Alternating bicep curls', primaryMuscle: 'Biceps', equipment: 'Dumbbell', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 35, name: 'Hammer Curls', description: 'Neutral grip bicep curls', primaryMuscle: 'Biceps', equipment: 'Dumbbell', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 36, name: 'Preacher Curls', description: 'Isolated bicep curls', primaryMuscle: 'Biceps', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 37, name: 'Cable Curls', description: 'Cable bicep curls', primaryMuscle: 'Biceps', equipment: 'Cable', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 38, name: 'Concentration Curls', description: 'Single-arm bicep isolation', primaryMuscle: 'Biceps', equipment: 'Dumbbell', difficulty: 'Beginner' }},

                // TRICEPS EXERCISES
                { type: 'bodyweight', data: { id: 39, name: 'Tricep Dips', description: 'Bodyweight tricep exercise', primaryMuscle: 'Triceps', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 40, name: 'Diamond Push-ups', description: 'Tricep-focused push-ups', primaryMuscle: 'Triceps', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 41, name: 'Close-Grip Push-ups', description: 'Narrow grip push-ups', primaryMuscle: 'Triceps', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 42, name: 'Close-Grip Bench Press', description: 'Tricep-focused bench press', primaryMuscle: 'Triceps', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 43, name: 'Overhead Tricep Extension', description: 'Tricep isolation exercise', primaryMuscle: 'Triceps', equipment: 'Dumbbell', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 44, name: 'Tricep Pushdowns', description: 'Cable tricep exercise', primaryMuscle: 'Triceps', equipment: 'Cable', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 45, name: 'Skull Crushers', description: 'Lying tricep extension', primaryMuscle: 'Triceps', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 46, name: 'Kickbacks', description: 'Tricep kickback exercise', primaryMuscle: 'Triceps', equipment: 'Dumbbell', difficulty: 'Beginner' }},

                // QUADRICEPS EXERCISES
                { type: 'bodyweight', data: { id: 47, name: 'Squats', description: 'Basic bodyweight squats', primaryMuscle: 'Quadriceps', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 48, name: 'Jump Squats', description: 'Explosive squat variation', primaryMuscle: 'Quadriceps', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 49, name: 'Lunges', description: 'Single-leg quad exercise', primaryMuscle: 'Quadriceps', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 50, name: 'Bulgarian Split Squats', description: 'Elevated rear foot squats', primaryMuscle: 'Quadriceps', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 51, name: 'Wall Sits', description: 'Isometric quad exercise', primaryMuscle: 'Quadriceps', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 52, name: 'Back Squats', description: 'Barbell back squats', primaryMuscle: 'Quadriceps', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 53, name: 'Front Squats', description: 'Front-loaded squats', primaryMuscle: 'Quadriceps', equipment: 'Barbell', difficulty: 'Advanced' }},
                { type: 'weighted', data: { id: 54, name: 'Leg Press', description: 'Machine leg press', primaryMuscle: 'Quadriceps', equipment: 'Machine', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 55, name: 'Leg Extensions', description: 'Quad isolation exercise', primaryMuscle: 'Quadriceps', equipment: 'Machine', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 56, name: 'Goblet Squats', description: 'Dumbbell front squats', primaryMuscle: 'Quadriceps', equipment: 'Dumbbell', difficulty: 'Beginner' }},

                // HAMSTRINGS EXERCISES
                { type: 'bodyweight', data: { id: 57, name: 'Single-Leg Deadlifts', description: 'Bodyweight hamstring exercise', primaryMuscle: 'Hamstrings', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 58, name: 'Glute Ham Raises', description: 'Hamstring and glute exercise', primaryMuscle: 'Hamstrings', difficulty: 'Advanced' }},
                { type: 'bodyweight', data: { id: 59, name: 'Good Mornings', description: 'Bodyweight hip hinge', primaryMuscle: 'Hamstrings', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 60, name: 'Romanian Deadlifts', description: 'Hamstring-focused deadlifts', primaryMuscle: 'Hamstrings', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 61, name: 'Stiff-Leg Deadlifts', description: 'Straight-leg deadlifts', primaryMuscle: 'Hamstrings', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 62, name: 'Leg Curls', description: 'Hamstring isolation exercise', primaryMuscle: 'Hamstrings', equipment: 'Machine', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 63, name: 'Dumbbell RDLs', description: 'Dumbbell Romanian deadlifts', primaryMuscle: 'Hamstrings', equipment: 'Dumbbell', difficulty: 'Beginner' }},

                // GLUTES EXERCISES
                { type: 'bodyweight', data: { id: 64, name: 'Glute Bridges', description: 'Basic glute activation', primaryMuscle: 'Glutes', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 65, name: 'Single-Leg Glute Bridges', description: 'Unilateral glute exercise', primaryMuscle: 'Glutes', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 66, name: 'Clamshells', description: 'Glute medius activation', primaryMuscle: 'Glutes', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 67, name: 'Fire Hydrants', description: 'Glute abduction exercise', primaryMuscle: 'Glutes', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 68, name: 'Hip Thrusts', description: 'Weighted glute exercise', primaryMuscle: 'Glutes', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 69, name: 'Sumo Deadlifts', description: 'Wide-stance deadlifts', primaryMuscle: 'Glutes', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 70, name: 'Cable Kickbacks', description: 'Cable glute kickbacks', primaryMuscle: 'Glutes', equipment: 'Cable', difficulty: 'Beginner' }},

                // CALVES EXERCISES
                { type: 'bodyweight', data: { id: 71, name: 'Calf Raises', description: 'Basic calf exercise', primaryMuscle: 'Calves', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 72, name: 'Single-Leg Calf Raises', description: 'Unilateral calf exercise', primaryMuscle: 'Calves', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 73, name: 'Jump Rope', description: 'Cardio calf exercise', primaryMuscle: 'Calves', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 74, name: 'Standing Calf Raises', description: 'Weighted calf raises', primaryMuscle: 'Calves', equipment: 'Machine', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 75, name: 'Seated Calf Raises', description: 'Seated calf exercise', primaryMuscle: 'Calves', equipment: 'Machine', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 76, name: 'Dumbbell Calf Raises', description: 'Dumbbell calf exercise', primaryMuscle: 'Calves', equipment: 'Dumbbell', difficulty: 'Beginner' }},

                // ABS EXERCISES
                { type: 'bodyweight', data: { id: 77, name: 'Plank', description: 'Core stability exercise', primaryMuscle: 'Abs', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 78, name: 'Crunches', description: 'Basic ab exercise', primaryMuscle: 'Abs', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 79, name: 'Bicycle Crunches', description: 'Dynamic ab exercise', primaryMuscle: 'Abs', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 80, name: 'Mountain Climbers', description: 'Dynamic core exercise', primaryMuscle: 'Abs', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 81, name: 'Russian Twists', description: 'Oblique-focused exercise', primaryMuscle: 'Abs', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 82, name: 'Leg Raises', description: 'Lower ab exercise', primaryMuscle: 'Abs', difficulty: 'Intermediate' }},
                { type: 'bodyweight', data: { id: 83, name: 'Dead Bug', description: 'Core stability exercise', primaryMuscle: 'Abs', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 84, name: 'Hollow Body Hold', description: 'Isometric core exercise', primaryMuscle: 'Abs', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 85, name: 'Cable Crunches', description: 'Weighted ab exercise', primaryMuscle: 'Abs', equipment: 'Cable', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 86, name: 'Weighted Planks', description: 'Loaded plank exercise', primaryMuscle: 'Abs', equipment: 'Dumbbell', difficulty: 'Advanced' }},

                // OBLIQUES EXERCISES
                { type: 'bodyweight', data: { id: 87, name: 'Side Planks', description: 'Oblique stability exercise', primaryMuscle: 'Obliques', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 88, name: 'Russian Twists', description: 'Oblique rotation exercise', primaryMuscle: 'Obliques', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 89, name: 'Bicycle Crunches', description: 'Dynamic oblique exercise', primaryMuscle: 'Obliques', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 90, name: 'Side Crunches', description: 'Lateral ab exercise', primaryMuscle: 'Obliques', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 91, name: 'Wood Chops', description: 'Cable oblique exercise', primaryMuscle: 'Obliques', equipment: 'Cable', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 92, name: 'Dumbbell Side Bends', description: 'Weighted oblique exercise', primaryMuscle: 'Obliques', equipment: 'Dumbbell', difficulty: 'Beginner' }},

                // LATS EXERCISES
                { type: 'bodyweight', data: { id: 93, name: 'Wide-Grip Pull-ups', description: 'Lat-focused pull-ups', primaryMuscle: 'Lats', difficulty: 'Advanced' }},
                { type: 'bodyweight', data: { id: 94, name: 'Archer Pull-ups', description: 'Single-arm lat exercise', primaryMuscle: 'Lats', difficulty: 'Advanced' }},
                { type: 'weighted', data: { id: 95, name: 'Lat Pulldowns', description: 'Cable lat exercise', primaryMuscle: 'Lats', equipment: 'Cable', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 96, name: 'Wide-Grip Rows', description: 'Wide-grip rowing', primaryMuscle: 'Lats', equipment: 'Cable', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 97, name: 'Single-Arm Rows', description: 'Unilateral lat exercise', primaryMuscle: 'Lats', equipment: 'Dumbbell', difficulty: 'Beginner' }},

                // TRAPS EXERCISES
                { type: 'bodyweight', data: { id: 98, name: 'Shrugs', description: 'Bodyweight trap exercise', primaryMuscle: 'Traps', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 99, name: 'Barbell Shrugs', description: 'Weighted trap exercise', primaryMuscle: 'Traps', equipment: 'Barbell', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 100, name: 'Dumbbell Shrugs', description: 'Dumbbell trap exercise', primaryMuscle: 'Traps', equipment: 'Dumbbell', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 101, name: 'Upright Rows', description: 'Trap and shoulder exercise', primaryMuscle: 'Traps', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 102, name: 'Face Pulls', description: 'Rear delt and trap exercise', primaryMuscle: 'Traps', equipment: 'Cable', difficulty: 'Beginner' }},

                // FOREARMS EXERCISES
                { type: 'bodyweight', data: { id: 103, name: 'Wrist Curls', description: 'Bodyweight wrist exercise', primaryMuscle: 'Forearms', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 104, name: 'Farmer\'s Walk', description: 'Grip strength exercise', primaryMuscle: 'Forearms', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 105, name: 'Barbell Wrist Curls', description: 'Weighted wrist curls', primaryMuscle: 'Forearms', equipment: 'Barbell', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 106, name: 'Reverse Curls', description: 'Reverse grip curls', primaryMuscle: 'Forearms', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 107, name: 'Hammer Curls', description: 'Neutral grip curls', primaryMuscle: 'Forearms', equipment: 'Dumbbell', difficulty: 'Beginner' }},

                // LOWER BACK EXERCISES
                { type: 'bodyweight', data: { id: 108, name: 'Superman', description: 'Lower back strengthening', primaryMuscle: 'Lower Back', difficulty: 'Beginner' }},
                { type: 'bodyweight', data: { id: 109, name: 'Bird Dog', description: 'Core and lower back stability', primaryMuscle: 'Lower Back', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 110, name: 'Good Mornings', description: 'Hip hinge movement', primaryMuscle: 'Lower Back', equipment: 'Barbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 111, name: 'Hyperextensions', description: 'Lower back extension', primaryMuscle: 'Lower Back', equipment: 'Machine', difficulty: 'Beginner' }},
                { type: 'weighted', data: { id: 112, name: 'Reverse Hyperextensions', description: 'Reverse back extension', primaryMuscle: 'Lower Back', equipment: 'Machine', difficulty: 'Intermediate' }}
            ];
                { type: 'weighted', data: { id: 6, name: 'Deadlift', description: 'Full body compound lift', primaryMuscle: 'Back', equipment: 'Barbell', difficulty: 'Advanced' }},
                { type: 'weighted', data: { id: 7, name: 'Shoulder Press', description: 'Overhead pressing movement', primaryMuscle: 'Shoulders', equipment: 'Dumbbell', difficulty: 'Intermediate' }},
                { type: 'weighted', data: { id: 8, name: 'Bicep Curls', description: 'Isolated bicep exercise', primaryMuscle: 'Biceps', equipment: 'Dumbbell', difficulty: 'Beginner' }}
            ];

            for (const { type, data } of sampleExercises) {
                const exercise = this.createExercise(type, data);
                this.exerciseRepository.save(exercise);
            }

            console.log('Sample data loaded successfully');
        } catch (error) {
            console.error('Failed to load sample data:', error);
        }
    }
}

module.exports = ExerciseService;
