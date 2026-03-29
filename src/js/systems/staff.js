class StaffSystem {
    init() {
        console.log("Staff System init");
    }

    processDay(state) {
        const truth = state.truth.staff;
        
        // 0. Update Seniority/Skill
        if (truth.rookies > 0 && truth.morale > 60 && Math.random() < 0.1) {
            truth.rookies--;
            truth.veterans++;
            window.inboxUI.addMessage({
                id: Date.now(), type: 'staff-alert', source: 'HR',
                text: 'A rookie staff member is now fully trained and considered a veteran.',
                read: false
            });
        }
        truth.count = truth.veterans + truth.rookies;
        truth.skill = (truth.count === 0) ? 0 : ((truth.veterans * 80) + (truth.rookies * 30)) / truth.count;

        // 1. Calculate base workload
        // 100 rooms, scaled by occupancy, divided by staff count.
        // Ideal ratio might be 1 staff for 2 occupied rooms (very rough)
        const occupiedRooms = (state.truth.guests.currentOccupancy / 100) * 100;
        const requiredStaff = occupiedRooms / 2 + 5; // Base 5 for front desk etc
        
        let workloadRatio = requiredStaff / truth.count; 
        // > 1 means understaffed, < 1 means overstaffed

        // 2. Adjust Burnout
        if (workloadRatio > 1.2) {
            truth.burnout += (workloadRatio - 1) * 5; // Huge spike if very understaffed
        } else if (workloadRatio < 0.9) {
            truth.burnout -= 2; // Recovers slightly if overstaffed
        }

        // Bound burnout
        truth.burnout = Math.max(0, Math.min(100, truth.burnout));

        // 3. Adjust Morale
        // Morale drops as burnout increases, but has inertia
        const targetMorale = 100 - truth.burnout;
        truth.morale += (targetMorale - truth.morale) * 0.2; // Moves 20% towards target

        // 4. Update Perceived State (Lagged)
        // Managers only get vibes unless morale is critically low
        if (truth.morale > 80) state.perceived.reportedMorale = "Excellent";
        else if (truth.morale > 60) state.perceived.reportedMorale = "Good";
        else if (truth.morale > 40) state.perceived.reportedMorale = "Stressed";
        else if (truth.morale > 20) state.perceived.reportedMorale = "Toxic";
        else state.perceived.reportedMorale = "Critical";

        // Generate Complaints implicitly based on morale/burnout
        if (truth.burnout > 70 && Math.random() < 0.3) {
            window.inboxUI.addMessage({
                id: Date.now(),
                type: 'staff-alert',
                source: 'HR Department',
                text: 'Staff are complaining about unmanageable workloads. We risk walkouts if this continues.',
                read: false
            });
        }
    }
}

window.staffSystem = new StaffSystem();
