class ReputationSystem {
    init() {
        console.log("Reputation System init");
    }

    processDay(state) {
        const rep = state.truth.reputation;
        
        if (rep.recentReviews.length > 0) {
            // Calculate average of new reviews
            const newAvg = rep.recentReviews.reduce((a, b) => a + b) / rep.recentReviews.length;
            
            // True rating is a slow moving average of all time (represented as momentum)
            rep.trueRating = (rep.trueRating * 0.95) + (newAvg * 0.05);
            rep.trueRating = Math.max(1, Math.min(5, rep.trueRating));
            
            // Clear buffer
            rep.recentReviews = [];
        }

        // Perceived rating updates with a delay. 
        // Published rating catches up to true rating slowly, but plummets fast (virality of bad news)
        if (rep.trueRating < state.perceived.publishedRating) {
            state.perceived.publishedRating -= 0.1; // Drops faster
        } else if (rep.trueRating > state.perceived.publishedRating) {
            state.perceived.publishedRating += 0.02; // Climbs slower
        }
        
        // Ensure bounds and precision
        state.perceived.publishedRating = parseFloat(Math.max(1, Math.min(5, state.perceived.publishedRating)).toFixed(2));

        // Update history for trend chart (keep last 14 days)
        state.perceived.ratingHistory.push(state.perceived.publishedRating);
        if (state.perceived.ratingHistory.length > 14) {
            state.perceived.ratingHistory.shift();
        }
    }
}

window.reputationSystem = new ReputationSystem();
