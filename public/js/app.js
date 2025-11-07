// Main Application Entry Point - demonstrates Application Architecture
class FitnessWikiApp {
    constructor() {
        this.exerciseManager = null;
        this.uiController = null;
        this.isInitialized = false;
    }

    // Application Initialization (Template Method Pattern)
    async initialize() {
        try {
            console.log('Initializing Fitness Wiki Application...');
            
            // Step 1: Initialize core services
            this.initializeServices();
            
            // Step 2: Setup UI Controller
            this.initializeUI();
            
            // Step 3: Setup global error handling
            this.setupErrorHandling();
            
            // Step 4: Setup performance monitoring
            this.setupPerformanceMonitoring();
            
            this.isInitialized = true;
            console.log('Fitness Wiki Application initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.handleInitializationError(error);
        }
    }

    // Service Initialization (Dependency Injection pattern)
    initializeServices() {
        // Singleton pattern - get single instance of ExerciseManager
        this.exerciseManager = ExerciseManager.getInstance();
        console.log('Exercise Manager initialized');
    }

    // UI Initialization
    initializeUI() {
        // MVC pattern - UI Controller manages view interactions
        this.uiController = new UIController(this.exerciseManager);
        console.log('UI Controller initialized');
    }

    // Global Error Handling (Exception Handling pattern)
    setupErrorHandling() {
        // Catch unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            this.handleGlobalError(event.reason);
            event.preventDefault();
        });

        // Catch JavaScript errors
        window.addEventListener('error', (event) => {
            console.error('JavaScript error:', event.error);
            this.handleGlobalError(event.error);
        });

        console.log('Global error handling setup complete');
    }

    // Performance Monitoring
    setupPerformanceMonitoring() {
        // Monitor page load performance
        window.addEventListener('load', () => {
            const loadTime = performance.now();
            console.log(`Page loaded in ${loadTime.toFixed(2)}ms`);
            
            // Monitor navigation timing
            if (performance.getEntriesByType) {
                const navigationEntries = performance.getEntriesByType('navigation');
                if (navigationEntries.length > 0) {
                    const nav = navigationEntries[0];
                    console.log('Navigation timing:', {
                        domContentLoaded: nav.domContentLoadedEventEnd - nav.domContentLoadedEventStart,
                        loadComplete: nav.loadEventEnd - nav.loadEventStart
                    });
                }
            }
        });

        console.log('Performance monitoring setup complete');
    }

    // Error Handlers
    handleInitializationError(error) {
        const errorContainer = document.createElement('div');
        errorContainer.className = 'initialization-error';
        errorContainer.innerHTML = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #e74c3c;
                color: white;
                padding: 2rem;
                border-radius: 10px;
                text-align: center;
                z-index: 9999;
                box-shadow: 0 4px 6px rgba(0,0,0,0.3);
            ">
                <h2>Application Error</h2>
                <p>Failed to initialize Fitness Wiki</p>
                <p><small>${error.message}</small></p>
                <button onclick="location.reload()" style="
                    background: white;
                    color: #e74c3c;
                    border: none;
                    padding: 0.5rem 1rem;
                    border-radius: 5px;
                    cursor: pointer;
                    margin-top: 1rem;
                ">Reload Page</button>
            </div>
        `;
        document.body.appendChild(errorContainer);
    }

    handleGlobalError(error) {
        // Log error for debugging
        console.error('Global error caught:', error);
        
        // Show user-friendly error message
        this.showErrorNotification('An unexpected error occurred. Please try refreshing the page.');
    }

    // Utility Methods
    showErrorNotification(message) {
        // Create error notification
        const notification = document.createElement('div');
        notification.className = 'error-notification';
        notification.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: #e74c3c;
                color: white;
                padding: 1rem;
                border-radius: 5px;
                z-index: 1000;
                max-width: 300px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.2);
            ">
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" style="
                    background: none;
                    border: none;
                    color: white;
                    float: right;
                    cursor: pointer;
                    font-size: 1.2rem;
                    margin-left: 10px;
                ">&times;</button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    // Application State Management
    getApplicationState() {
        return {
            isInitialized: this.isInitialized,
            exerciseCount: this.exerciseManager ? this.exerciseManager.getExerciseCount() : 0,
            currentFilters: this.exerciseManager ? this.exerciseManager.getCurrentFilters() : {},
            selectedMuscle: this.uiController ? this.uiController.selectedMuscle : null
        };
    }

    // Cleanup method for proper resource management
    cleanup() {
        console.log('Cleaning up application resources...');
        
        // Remove event listeners
        window.removeEventListener('unhandledrejection', this.handleGlobalError);
        window.removeEventListener('error', this.handleGlobalError);
        
        // Clear references
        this.exerciseManager = null;
        this.uiController = null;
        this.isInitialized = false;
        
        console.log('Application cleanup complete');
    }
}

// Application Startup (immediately invoked function expression)
(function() {
    'use strict';
    
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startApplication);
    } else {
        startApplication();
    }
    
    async function startApplication() {
        // Create and initialize application
        const app = new FitnessWikiApp();
        
        try {
            await app.initialize();
            
            // Make app globally available for debugging
            window.fitnessWikiApp = app;
            
            // Setup cleanup on page unload
            window.addEventListener('beforeunload', () => {
                app.cleanup();
            });
            
        } catch (error) {
            console.error('Failed to start application:', error);
        }
    }
})();

// Development helpers (only available in development)
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    // Debug utilities
    window.debugFitnessWiki = {
        getAppState: () => window.fitnessWikiApp ? window.fitnessWikiApp.getApplicationState() : null,
        getExerciseManager: () => window.fitnessWikiApp ? window.fitnessWikiApp.exerciseManager : null,
        getUIController: () => window.fitnessWikiApp ? window.fitnessWikiApp.uiController : null,
        logPerformance: () => {
            console.log('Performance entries:', performance.getEntries());
        }
    };
    
    console.log('Debug utilities available: window.debugFitnessWiki');
}
