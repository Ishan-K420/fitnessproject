// Singleton Pattern - demonstrates single database connection management (In-Memory)
class DatabaseManager {
    static instance = null;
    static storage = {
        exercises: new Map(),
        muscleGroups: new Map(),
        users: new Map()
    };

    constructor() {
        if (DatabaseManager.instance) {
            return DatabaseManager.instance;
        }
        DatabaseManager.instance = this;
    }

    static getInstance() {
        if (!DatabaseManager.instance) {
            DatabaseManager.instance = new DatabaseManager();
        }
        return DatabaseManager.instance;
    }

    static async initialize() {
        try {
            console.log('Initializing in-memory database...');
            
            // Initialize storage collections
            DatabaseManager.storage.exercises.clear();
            DatabaseManager.storage.muscleGroups.clear();
            DatabaseManager.storage.users.clear();
            
            console.log('In-memory database initialized successfully');
            return DatabaseManager.storage;
        } catch (error) {
            throw new Error(`Database initialization failed: ${error.message}`);
        }
    }

    static getDatabase() {
        return DatabaseManager.storage;
    }

    static close() {
        console.log('Clearing in-memory database...');
        DatabaseManager.storage.exercises.clear();
        DatabaseManager.storage.muscleGroups.clear();
        DatabaseManager.storage.users.clear();
    }

    // Exception handling for database operations
    static executeQuery(collection, operation, params = {}) {
        return new Promise((resolve, reject) => {
            try {
                const db = DatabaseManager.getDatabase();
                
                switch (operation) {
                    case 'findAll':
                        resolve(Array.from(db[collection].values()));
                        break;
                    case 'findById':
                        resolve(db[collection].get(params.id) || null);
                        break;
                    case 'insert':
                        db[collection].set(params.id, params.data);
                        resolve({ id: params.id, data: params.data });
                        break;
                    case 'update':
                        if (db[collection].has(params.id)) {
                            db[collection].set(params.id, params.data);
                            resolve({ id: params.id, data: params.data });
                        } else {
                            reject(new Error('Record not found'));
                        }
                        break;
                    case 'delete':
                        if (db[collection].has(params.id)) {
                            db[collection].delete(params.id);
                            resolve({ deleted: true });
                        } else {
                            reject(new Error('Record not found'));
                        }
                        break;
                    default:
                        reject(new Error(`Unknown operation: ${operation}`));
                }
            } catch (error) {
                reject(new Error(`Database operation failed: ${error.message}`));
            }
        });
    }

    static executeUpdate(collection, id, data) {
        return DatabaseManager.executeQuery(collection, 'update', { id, data });
    }
}

module.exports = DatabaseManager;
