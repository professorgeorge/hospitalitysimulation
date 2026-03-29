class InboxUI {
    init() {
        this.container = document.getElementById('inbox-feed');
    }

    addMessage(msg) {
        const state = window.gameState.current;
        state.perceived.messages.push(msg);
        
        // Keep inbox from overflowing visually
        if (state.perceived.messages.length > 50) {
            state.perceived.messages.shift();
        }
        
        this.render();
    }

    render() {
        const state = window.gameState.current;
        if (!this.container) return;
        
        this.container.innerHTML = '';
        
        // Render top 20 newest first
        const toShow = [...state.perceived.messages].reverse().slice(0, 20);
        
        toShow.forEach(msg => {
            const div = document.createElement('div');
            div.className = `message ${msg.type}`;
            
            div.innerHTML = `
                <div class="message-header">
                    <span>${msg.source}</span>
                </div>
                <div class="message-body">${msg.text}</div>
            `;
            
            this.container.appendChild(div);
        });
    }
}

window.inboxUI = new InboxUI();
