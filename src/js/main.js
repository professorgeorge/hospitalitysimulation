// Main Game Loop

// Tick interval: 1 real second = 1 sim hour? Or discrete days? 
// The concept says "Each day compressed into ~5-10 minutes". 
// Let's say 1 day is a discrete step that triggers every 10 seconds.
const DAY_TICK_MS = 5000; 

class SimulationEngine {
    constructor() {
        this.isRunning = false;
        this.tickTimer = null;
    }

    async init() {
        console.log("Initializing Invisible Hotel Engine...");
        
        // Initialize DB
        await window.dbUtils.init();
        
        // Load State
        await window.gameState.load();

        // Bind Systems (to be implemented)
        window.staffSystem.init();
        window.guestSystem.init();
        window.reputationSystem.init();
        window.eventsSystem.init();

        // Bind UI
        window.inboxUI.init();
        window.dashboardUI.init();
        window.decisionsUI.init();

        // Initial UI Render
        this.updateUI();

        // Start Loop
        this.start();
        
        // Reset hook
        document.getElementById('btn-reset').addEventListener('click', () => {
            if(confirm("Are you sure you want to reset the simulation?")) {
                window.gameState.reset();
            }
        });

        document.getElementById('btn-help').addEventListener('click', () => {
            this.showHelp();
        });
    }

    showHelp() {
        this.pause();
        const modal = document.getElementById('modal-container');
        const title = document.getElementById('modal-title');
        const body = document.getElementById('modal-body');
        const optionsInfo = document.getElementById('modal-options');
        
        optionsInfo.innerHTML = ''; 
        title.textContent = "Welcome to The Invisible Hotel";
        body.innerHTML = `
            <div class="modal-body-container" style="max-height: 50vh; overflow-y: auto; padding-right: 10px;">
                <strong>About the Simulation:</strong><br>
                You are the General Manager of a mid-scale hotel. Unlike a traditional game, you do not manage the hotel directly—you can only influence it through imperfect levers. You operate under ambiguity, receiving fragmented signals from guests and staff while dealing with the tension between financial survival and human capital.<br><br>
                
                <strong>Expected Learning Outcome:</strong><br>
                This simulation is designed to teach system dynamics, second-order thinking, and the consequences of managing human beings like machines. You will experience how decisions in a complex service system have delayed, distorted, and unintended consequences.<br><br>
                
                <strong>How to Play & Best Practices:</strong><br>
                - <em>Pacing Demand vs. Capacity:</em> Running ad campaigns will spike your bookings, but it also inflates guest expectations ("hype"). If your staff isn't trained to handle the volume, your reputation will fatally crash.<br>
                - <em>Retention Over Replacement:</em> Hitting "Cut Costs" fires staff and saves cash instantly, but it randomly eliminates your highly skilled Veterans. Hiring replaces them with low-skill Rookies. Protect your experienced team.<br>
                - <em>Signals Over Dashboards:</em> The 5-star rating on your Dashboard is a lagging indicator. By the time it drops, your true reputation is already damaged. Make decisions based on the raw, real-time signals in your Inbox feed.<br>
                - <em>Managing Burnout:</em> Understaffing causes severe burnout. Burned-out staff provide poor service and threaten strikes. Keep your staff-to-guest ratios healthy.<br>
                - <em>Win/Loss:</em> Hitting $0 means instant Bankruptcy. Every 30 days, the Owners audit your performance. Reach >$250k cash and a >4.5 Rating to trigger a massive Acquisition!
            </div>
        `;
        
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.textContent = "Resume";
        btn.onclick = () => {
            modal.classList.add('hidden');
            this.start();
        };
        optionsInfo.appendChild(btn);
        
        modal.classList.remove('hidden');
    }

    start() {
        if(this.isRunning) return;
        this.isRunning = true;
        this.tickTimer = setInterval(() => this.processDay(), DAY_TICK_MS);
        console.log("Sim started.");
    }

    pause() {
        this.isRunning = false;
        clearInterval(this.tickTimer);
        console.log("Sim paused.");
    }

    processDay() {
        const state = window.gameState.current;
        
        // 1. Advance Time
        state.day += 1;
        console.log(`--- Processing Day ${state.day} ---`);

        // 2. Systems Step (Placeholder calls)
        window.staffSystem.processDay(state);
        window.guestSystem.processDay(state);
        window.reputationSystem.processDay(state);
        window.eventsSystem.processDay(state);

        // 3. Financials
        // Revenue from expected occupancy * rooms * rate
        // Assuming 100 rooms total for ease.
        const roomsSold = Math.floor((state.truth.guests.currentOccupancy / 100) * 100);
        const dailyRev = roomsSold * state.truth.guests.roomRate;
        const payroll = state.truth.staff.count * state.truth.staff.basePayroll;
        
        state.cash += dailyRev;
        state.cash -= payroll;
        state.cash -= state.dailyFixedCosts;

        // 4. Update Perceived State (Lagged)
        // This simulates the manager finally getting a report
        state.perceived.dashboardOccupancy = state.truth.guests.currentOccupancy;
        
        // 5. Render
        this.updateUI();

        // 6. Save
        window.gameState.save();
    }

    updateUI() {
        const state = window.gameState.current;
        
        // Header
        document.getElementById('current-day').textContent = state.day;
        document.getElementById('global-cash').textContent = '$' + state.cash.toLocaleString();
        document.getElementById('global-rating').textContent = state.perceived.publishedRating.toFixed(1);
        
        // Dashboard
        document.getElementById('dash-occupancy').textContent = state.perceived.dashboardOccupancy + '%';
        document.getElementById('current-rate-ui').textContent = state.truth.guests.roomRate;
        
        // Notify UI modules
        window.inboxUI.render();
        window.dashboardUI.render();
    }
}

window.simEngine = new SimulationEngine();

// Boot on load
window.addEventListener('DOMContentLoaded', () => {
    window.simEngine.init();
});
