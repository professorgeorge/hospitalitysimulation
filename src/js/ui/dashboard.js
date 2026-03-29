class DashboardUI {
    init() {
        // Setup chart structure maybe later
    }

    render() {
        const state = window.gameState.current;
        
        if (state.cash < 5000 || state.truth.staff.burnout > 85) {
            document.body.classList.add('critical-panic');
        } else {
            document.body.classList.remove('critical-panic');
        }
        
        // Update basic text fields
        document.getElementById('dash-occupancy').textContent = state.perceived.dashboardOccupancy + '%';
        document.getElementById('dash-morale').textContent = state.perceived.reportedMorale;
        document.getElementById('dash-satisfaction').textContent = state.perceived.dashboardSatisfaction;
        
        const trText = state.truth.staff.burnout > 80 ? "Critical" : (state.truth.staff.burnout > 50 ? "Elevated" : "Low");
        const dashTurnover = document.getElementById('dash-turnover');
        dashTurnover.textContent = trText;
        if(trText === "Critical") dashTurnover.parentElement.style.borderColor = "var(--accent-red)";
        else dashTurnover.parentElement.style.borderColor = "var(--border-color)";

        // Render trend chart (simple CSS bars)
        const chartContainer = document.getElementById('trend-rep');
        chartContainer.innerHTML = '';

        const history = state.perceived.ratingHistory;
        
        // normalize 1 to 5 to 0 to 100% height
        history.forEach(rating => {
            const bar = document.createElement('div');
            bar.className = 'trend-bar';
            
            const heightPerc = ((rating - 1) / 4) * 100;
            bar.style.height = `${heightPerc}%`;
            
            if (rating < 3.0) bar.classList.add('bad');
            
            chartContainer.appendChild(bar);
        });
    }
}

window.dashboardUI = new DashboardUI();
