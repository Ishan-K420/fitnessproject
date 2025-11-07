const express = require('express');
const cors = require('cors');
const path = require('path');
const ExerciseService = require('./services/ExerciseService');
const DatabaseManager = require('./database/DatabaseManager');

class FitnessWikiServer {
    constructor() {
        this.app = express();
        this.port = process.env.PORT || 3000;
        this.exerciseService = new ExerciseService();
        this.setupMiddleware();
        this.setupRoutes();
        this.initializeDatabase();
    }

    setupMiddleware() {
        this.app.use(cors());
        this.app.use(express.json());
        this.app.use(express.static(path.join(__dirname, 'public')));
    }

    setupRoutes() {
        // API Routes
        this.app.get('/api/exercises', (req, res) => {
            try {
                const { muscle, equipment, difficulty } = req.query;
                const exercises = this.exerciseService.getExercises({ muscle, equipment, difficulty });
                res.json(exercises);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.get('/api/exercises/:id', (req, res) => {
            try {
                const exercise = this.exerciseService.getExerciseById(req.params.id);
                if (!exercise) {
                    return res.status(404).json({ error: 'Exercise not found' });
                }
                res.json(exercise);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.get('/api/muscles', (req, res) => {
            try {
                const muscles = this.exerciseService.getAllMuscleGroups();
                res.json(muscles);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // Serve main page
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'public', 'index.html'));
        });
    }

    async initializeDatabase() {
        try {
            await DatabaseManager.initialize();
            await this.exerciseService.loadSampleData();
            console.log('Database initialized successfully');
        } catch (error) {
            console.error('Database initialization failed:', error);
        }
    }

    start() {
        this.app.listen(this.port, () => {
            console.log(`Fitness Wiki server running on http://localhost:${this.port}`);
        });
    }
}

const server = new FitnessWikiServer();
server.start();
