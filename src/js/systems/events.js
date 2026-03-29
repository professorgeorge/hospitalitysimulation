class EventsSystem {
    init() {
        console.log("Events System init");
    }

    processDay(state) {
        // Handle Active Flags
        if (state.flags.trainingActiveDays > 0) {
            state.flags.trainingActiveDays--;
            state.truth.staff.skill += 1;
        }
        
        if (state.flags.marketingActiveDays > 0) {
            state.flags.marketingActiveDays--;
        }

        if (state.cash < 0) {
            this.triggerAudit(state, 'bankruptcy');
            return;
        }

        if (state.day > 1 && state.day % 30 === 0) {
            this.triggerAudit(state, 'monthly');
        }

        // Random Crisis generation (small chance per day)
        if (Math.random() < 0.02 && !state.flags.foodPoisoningIncident) {
            this.triggerCrisis(state, 'food');
        } else if (state.truth.staff.morale < 30 && state.truth.staff.burnout > 80 && Math.random() < 0.05 && !state.flags.strikeRisk) {
            this.triggerCrisis(state, 'strike');
        }
    }

    triggerAudit(state, type) {
        window.simEngine.pause();

        const modal = document.getElementById('modal-container');
        const title = document.getElementById('modal-title');
        const body = document.getElementById('modal-body');
        const optionsInfo = document.getElementById('modal-options');
        
        optionsInfo.innerHTML = ''; 

        if (type === 'bankruptcy') {
            title.textContent = "GAME OVER: Bankruptcy";
            body.innerHTML = "You have completely run out of cash.<br><br>The owners have fired you and the hotel is being liquidated.<br><br>";
            body.innerHTML += `<div class="learning-debrief"><strong>Simulation Debrief:</strong> Over-leveraging cash flow while ignoring operational stability triggers collapse. In hospitality, aggressive cost-cutting without managing the downstream effects on service inevitably leads to an empty, bankrupt hotel.</div>`;
            this.addOption(optionsInfo, "Restart Game", () => {
                window.gameState.reset();
            });
        } 
        else if (type === 'monthly') {
            title.textContent = "Corporate Audit (Day " + state.day + ")";
            
            if (state.cash > 250000 && state.perceived.publishedRating >= 4.5) {
                body.innerHTML = "<strong>YOU WIN!</strong><br><br>A massive hospitality group has acquired the hotel for millions thanks to your incredible profitability and stellar reputation.<br><br>";
                body.innerHTML += `<div class="learning-debrief"><strong>Simulation Debrief:</strong> You successfully navigated the tension between profit constraints and human capital. By maintaining a skilled workforce and deliberately managing guest expectations, you created a highly resilient and valuable service system.</div>`;
                this.addOption(optionsInfo, "Restart Game", () => window.gameState.reset());
                this.addOption(optionsInfo, "Keep Playing", () => this.resolveCrisis());
            } else {
                let review = "The owners have reviewed your performance.<br><br>";
                if (state.truth.staff.morale < 30) review += "<strong style='color:var(--accent-red)'>WARNING:</strong> Staff turnover and morale are catastrophic. You are burning out human capital.<br>";
                if (state.perceived.publishedRating < 2.5) review += "<strong style='color:var(--accent-red)'>WARNING:</strong> Your public reputation is terrible. The brand is suffering.<br>";
                if (state.cash < 20000) review += "<strong style='color:var(--accent-red)'>WARNING:</strong> Cash reserves are dangerously low.<br>";
                
                if (review === "The owners have reviewed your performance.<br><br>") {
                    review += "You are meeting expectations. Keep it up.";
                }
                
                body.innerHTML = review;
                this.addOption(optionsInfo, "Acknowledge", () => this.resolveCrisis());
            }
        }

        modal.classList.remove('hidden');
    }

    triggerCrisis(state, type) {
        window.simEngine.pause(); // Stop time

        const modal = document.getElementById('modal-container');
        const title = document.getElementById('modal-title');
        const body = document.getElementById('modal-body');
        const optionsInfo = document.getElementById('modal-options');
        
        optionsInfo.innerHTML = ''; // Clear old buttons

        if (type === 'food') {
            state.flags.foodPoisoningIncident = true;
            title.textContent = "CRISIS: Food Poisoning";
            body.textContent = "Three guests just went to the hospital after eating at the hotel buffet. The health inspector is on their way.";
            
            this.addOption(optionsInfo, "Bribe the Inspector ($5,000). Highly unethical.", () => {
                state.cash -= 5000;
                // Minor morale hit for staff seeing this
                state.truth.staff.morale -= 10;
                this.resolveCrisis();
            });

            this.addOption(optionsInfo, "Take the hit. Close the kitchen.", () => {
                // Immediate reputation hit
                state.truth.reputation.trueRating -= 0.5;
                state.dailyFixedCosts += 200; // Cost of lost kitchen revenue
                this.resolveCrisis();
            });
        } 
        else if (type === 'strike') {
            state.flags.strikeRisk = true;
            title.textContent = "CRISIS: Impending Strike!";
            body.textContent = "Your staff has had enough. Burnout is critical and morale is rock bottom. They are threatening to walk out immediately unless demands are met.";

            this.addOption(optionsInfo, "Appease them ($10,000 bonuses).", () => {
                state.cash -= 10000;
                state.truth.staff.morale += 30;
                state.truth.staff.burnout -= 20;
                this.resolveCrisis();
            });

            this.addOption(optionsInfo, "Call their bluff.", () => {
                // 50% chance they actually walk
                if (Math.random() < 0.5) {
                    state.truth.staff.veterans = Math.floor(state.truth.staff.veterans / 2);
                    state.truth.staff.rookies = Math.floor(state.truth.staff.rookies / 2);
                    state.truth.staff.count = state.truth.staff.veterans + state.truth.staff.rookies;
                    state.truth.staff.skill = state.truth.staff.count > 0 ? ((state.truth.staff.veterans * 80) + (state.truth.staff.rookies * 30)) / state.truth.staff.count : 0;
                    
                    window.inboxUI.addMessage({
                        id: Date.now(),
                        type: 'staff-alert',
                        source: 'HR',
                        text: 'CRITICAL: Half the staff quit. We are severely understaffed.',
                        read: false
                    });
                } else {
                    state.truth.staff.morale -= 20;
                }
                this.resolveCrisis();
            });
        }

        modal.classList.remove('hidden');
    }

    addOption(container, text, callback) {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.textContent = text;
        btn.onclick = () => callback();
        container.appendChild(btn);
    }

    resolveCrisis() {
        document.getElementById('modal-container').classList.add('hidden');
        window.simEngine.start();
        window.simEngine.updateUI();
    }
}

window.eventsSystem = new EventsSystem();
