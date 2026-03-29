class DecisionsUI {
    init() {
        this.bindEvents();
    }

    bindEvents() {
        document.getElementById('btn-hire').addEventListener('click', () => {
            const state = window.gameState.current;
            if (state.cash >= 2000) {
                state.cash -= 2000;
                state.truth.staff.rookies += 5; 
                state.truth.staff.count = state.truth.staff.veterans + state.truth.staff.rookies;
                state.truth.staff.skill = ((state.truth.staff.veterans * 80) + (state.truth.staff.rookies * 30)) / state.truth.staff.count;
                
                window.inboxUI.addMessage({
                    id: Date.now(), type: 'staff-alert', source: 'HR',
                    text: 'Hired 5 new rookie staff members. They will need time to train.',
                    read: false
                });
                window.simEngine.updateUI();
            }
        });

        document.getElementById('btn-fire').addEventListener('click', () => {
            const state = window.gameState.current;
            if (state.truth.staff.count >= 2) {
                for(let i=0; i<2; i++) {
                   if (state.truth.staff.rookies > 0 && state.truth.staff.veterans > 0) {
                       if (Math.random() > 0.5) state.truth.staff.veterans--;
                       else state.truth.staff.rookies--;
                   } else if (state.truth.staff.rookies > 0) {
                       state.truth.staff.rookies--;
                   } else {
                       state.truth.staff.veterans--;
                   }
                }
                
                state.truth.staff.count = state.truth.staff.veterans + state.truth.staff.rookies;
                state.truth.staff.skill = state.truth.staff.count > 0 ? ((state.truth.staff.veterans * 80) + (state.truth.staff.rookies * 30)) / state.truth.staff.count : 0;
                state.truth.staff.morale -= 15; // Cutting costs tanks morale immediately
                
                window.inboxUI.addMessage({
                    id: Date.now(), type: 'staff-alert', source: 'HR',
                    text: 'Let go of 2 random staff members. The remaining staff are nervous.',
                    read: false
                });
                window.simEngine.updateUI();
            }
        });

        document.getElementById('btn-price-up').addEventListener('click', () => {
            const state = window.gameState.current;
            state.truth.guests.roomRate += 20;
            
            window.inboxUI.addMessage({
                id: Date.now(), type: 'staff-alert', source: 'Front Desk',
                text: `Room rates increased to $${state.truth.guests.roomRate}. Guests might expect a higher level of service now.`,
                read: false
            });
            window.simEngine.updateUI();
        });

        document.getElementById('btn-price-down').addEventListener('click', () => {
            const state = window.gameState.current;
            const rate = state.truth.guests.roomRate;
            state.truth.guests.roomRate = Math.max(50, rate - 20);
            
            window.inboxUI.addMessage({
                id: Date.now(), type: 'staff-alert', source: 'Front Desk',
                text: `Room rates dropped to $${state.truth.guests.roomRate}. We may see a spike in budget-conscious volume.`,
                read: false
            });
            window.simEngine.updateUI();
        });

        document.getElementById('btn-train').addEventListener('click', () => {
            const state = window.gameState.current;
            if (state.cash >= 5000) {
                state.cash -= 5000;
                state.flags.trainingActiveDays = 3;
                
                window.inboxUI.addMessage({
                    id: Date.now(), type: 'staff-alert', source: 'Operations',
                    text: 'Initiated mandatory training. Service skills will gradually improve over the next 3 days.',
                    read: false
                });
                window.simEngine.updateUI();
            }
        });

        document.getElementById('btn-pizza').addEventListener('click', () => {
            const state = window.gameState.current;
            if (state.cash >= 500) {
                state.cash -= 500;
                // Pizza party helps morale slightly but doesn't fix burnout
                state.truth.staff.morale += 5; 
                
                window.inboxUI.addMessage({
                    id: Date.now(), type: 'staff-alert', source: 'Admin',
                    text: 'Threw a pizza party for the staff. It helped morale slightly, but they are still tired.',
                    read: false
                });
                window.simEngine.updateUI();
            }
        });

        document.getElementById('btn-marketing').addEventListener('click', () => {
            const state = window.gameState.current;
            if (state.cash >= 3000) {
                state.cash -= 3000;
                state.flags.marketingActiveDays += 7; 
                
                window.inboxUI.addMessage({
                    id: Date.now(), type: 'staff-alert', source: 'Marketing',
                    text: 'Launched an aggressive ad campaign. Expect a surge in bookings, but guests will expect premium service.',
                    read: false
                });
                window.simEngine.updateUI();
            }
        });
    }
}

window.decisionsUI = new DecisionsUI();
