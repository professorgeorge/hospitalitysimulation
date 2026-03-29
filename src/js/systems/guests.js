class GuestSystem {
    init() {
        console.log("Guest System init");
    }

    processDay(state) {
        const guestTruth = state.truth.guests;
        const staffTruth = state.truth.staff;

        // 1. Demand Calculation (Price vs Baseline Value)
        // Say baseline is $100 for 50% occupancy. 
        // If price is $150, demand drops. Price elasticity.
        let priceFactor = 100 / guestTruth.roomRate; 
        let baseDemand = 60 * priceFactor; // 60% base if rate is 100
        
        // Hype modifier from marketing
        if (state.flags.marketingActiveDays > 0) {
            baseDemand *= 1.4; // 40% spike in demand
        }

        // Add random daily fluxtuation +/- 10%
        baseDemand += (Math.random() * 20 - 10);
        
        guestTruth.currentOccupancy = Math.max(0, Math.min(100, Math.round(baseDemand)));

        // 2. Expectation vs Reality
        // Guests expect more if they pay more.
        guestTruth.baseExpectation = Math.min(100, (guestTruth.roomRate / 100) * 40 + 20);

        // Hype from marketing inflates expectations 
        if (state.flags.marketingActiveDays > 0) {
            guestTruth.baseExpectation = Math.min(100, guestTruth.baseExpectation + 20);
        }

        // Reality is driven by Staff Skill + Staff Morale (which dictates service quality)
        // If staff are burned out, service tanks.
        let serviceQuality = (staffTruth.skill * 0.6) + (staffTruth.morale * 0.4);
        
        // Calculate Satisfaction for today's guests
        let dailySatisfaction = Math.max(0, Math.min(100, serviceQuality - (guestTruth.baseExpectation - 50)));

        // Update dashboard (lagged/smoothing)
        if (dailySatisfaction > 80) state.perceived.dashboardSatisfaction = "Delighted";
        else if (dailySatisfaction > 60) state.perceived.dashboardSatisfaction = "Satisfied";
        else if (dailySatisfaction > 40) state.perceived.dashboardSatisfaction = "Mixed";
        else state.perceived.dashboardSatisfaction = "Angry";

        // Generate micro-interactions (reviews)
        let numReviews = Math.floor(guestTruth.currentOccupancy / 10); // roughly 1 review per 10 rooms
        for(let i=0; i<numReviews; i++) {
            // Each review has a variance around the daily average
            let reviewScore = dailySatisfaction + (Math.random() * 30 - 15);
            let starRating = Math.max(1, Math.min(5, Math.round(reviewScore / 20)));
            state.truth.reputation.recentReviews.push(starRating);
            
            // Push extremely bad ones straight to inbox
            if (starRating <= 2 && Math.random() < 0.5) {
                window.inboxUI.addMessage({
                    id: Date.now() + i,
                    type: 'review-bad',
                    source: 'Guest Review',
                    text: `1-Star Review: Absolutely terrible experience. The staff seemed miserable and the room was dirty. Not worth $${guestTruth.roomRate}.`,
                    read: false
                });
            } else if (starRating === 5 && Math.random() < 0.2) {
                window.inboxUI.addMessage({
                    id: Date.now() + i,
                    type: 'review-good',
                    source: 'Guest Review',
                    text: `5-Star Review: Had a wonderful stay. Service was incredibly responsive!`,
                    read: false
                });
            }
        }
    }
}

window.guestSystem = new GuestSystem();
