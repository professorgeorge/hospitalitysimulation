// Global State Object
// This separates the "Hidden Truth" from the "Perceived Reality"

const defaultState = {
    // ---------------------------------
    // TIME & MONEY (Fully visible)
    // ---------------------------------
    day: 1,
    cash: 50000,
    dailyFixedCosts: 1000, // base building ops
    
    // ---------------------------------
    // TRUE STATE (Hidden from player)
    // ---------------------------------
    truth: {
        staff: {
            count: 20,            // current headcount
            veterans: 20,         // start with all veterans
            rookies: 0,
            burnout: 20,          // 0-100 (0=fresh, 100=exhausted)
            skill: 80,            // computed dynamically
            morale: 80,           // 0-100 (happiness)
            basePayroll: 120      // daily cost per staff
        },
        guests: {
            expectedOccupancy: 40,// theoretical demand (percent)
            currentOccupancy: 40, // actual heads in beds
            roomRate: 150,        // dynamic rate set by player
            baseExpectation: 60,  // what guests expect out of 100 based on price
            recentStays: [],      // internal buffer of stay experiences
        },
        reputation: {
            trueRating: 3.5,      // un-lagged, exact calculation
            recentReviews: []     // invisible buffer of written but unposted reviews
        }
    },

    // ---------------------------------
    // PERCEIVED STATE (Visible, lagged/skewed)
    // ---------------------------------
    perceived: {
        reportedMorale: "High", // "Unknown", "Critical", etc.
        dashboardOccupancy: 40,
        dashboardSatisfaction: "Average",
        publishedRating: 3.5,
        ratingHistory: [3.5],   // For trend chart
        messages: []            // Array of inbox messages {id, type, source, text, read}
    },

    // ---------------------------------
    // GAME FLAGS (Events, active policies)
    // ---------------------------------
    flags: {
        trainingActiveDays: 0,
        marketingActiveDays: 0,
        foodPoisoningIncident: false,
        strikeRisk: false
    }
};

class StateManager {
    constructor() {
        this.current = JSON.parse(JSON.stringify(defaultState));
    }

    async load() {
        const saved = await window.dbUtils.loadState();
        if (saved) {
            this.current = saved;
            console.log("State loaded.");
        } else {
            this.current = JSON.parse(JSON.stringify(defaultState));
            console.log("New state initialized.");
        }
    }

    async save() {
        await window.dbUtils.saveState(this.current);
    }

    async reset() {
        await window.dbUtils.clearState();
        this.current = JSON.parse(JSON.stringify(defaultState));
        await this.save();
        location.reload();
    }
}

window.gameState = new StateManager();
