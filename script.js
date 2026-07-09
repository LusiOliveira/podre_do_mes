// Dados do app
let players = JSON.parse(localStorage.getItem('players')) || [];
let weeklyVotes = JSON.parse(localStorage.getItem('weeklyVotes')) || {};
let monthlyVotes = JSON.parse(localStorage.getItem('monthlyVotes')) || {};
let userVotes = JSON.parse(localStorage.getItem('userVotes')) || {}; // Para autenticação
let winnersHistory = JSON.parse(localStorage.getItem('winnersHistory')) || []; // Histórico de vencedores
let selectedWeekly = null;
let selectedMonthly = null;
let currentUser = localStorage.getItem('currentUser') || null;

// Salva todos os dados no localStorage
function saveData() {
    localStorage.setItem('players', JSON.stringify(players));
    localStorage.setItem('weeklyVotes', JSON.stringify(weeklyVotes));
    localStorage.setItem('monthlyVotes', JSON.stringify(monthlyVotes));
    localStorage.setItem('userVotes', JSON.stringify(userVotes));
    localStorage.setItem('winnersHistory', JSON.stringify(winnersHistory));
    if (currentUser) {
        localStorage.setItem('currentUser', currentUser);
    }
}

// Autenticação: Login
function login() {
    const usernameInput = document.getElementById('username');
    const username = usernameInput.value.trim();
    
    if (!username) {
        alert('Digite seu nome!');
        return;
    }
    
    currentUser = username;
    localStorage.setItem('currentUser', currentUser);
    updateAuthUI();
    renderPlayers();
}

// Autenticação: Logout
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateAuthUI();
}

// Atualiza a UI de autenticação
function updateAuthUI() {
    const authSection = document.getElementById('auth-section');
    const userInfo = document.getElementById('user-info');
    const displayName = document.getElementById('display-name');
    
    if (currentUser) {
        authSection.style.display = 'none';
        userInfo.style.display = 'flex';
        displayName.textContent = currentUser;
    } else {
        authSection.style.display = 'flex';
        userInfo.style.display = 'none';
    }
}

// Renderiza jogadores e seções principais
function renderPlayers() {
    const weeklyGrid = document.getElementById('weekly-players');
    const monthlyGrid = document.getElementById('monthly-players');
    const playersList = document.getElementById('players-list');

    weeklyGrid.innerHTML = '';
    monthlyGrid.innerHTML = '';
    playersList.innerHTML = '';

    players.forEach(player => {
        // Card semanal
        const weeklyCard = document.createElement('div');
        weeklyCard.className = 'player-card' + (selectedWeekly === player ? ' selected' : '');
        weeklyCard.innerHTML = `<div class="player-name">${player}</div>`;
        weeklyCard.onclick = () => selectPlayer(player, 'weekly');
        weeklyGrid.appendChild(weeklyCard);

        // Card mensal
        const monthlyCard = document.createElement('div');
        monthlyCard.className = 'player-card' + (selectedMonthly === player ? ' selected' : '');
        monthlyCard.innerHTML = `<div class="player-name">${player}</div>`;
        monthlyCard.onclick = () => selectPlayer(player, 'monthly');
        monthlyGrid.appendChild(monthlyCard);

        // Tag para remover jogador
        const playerTag = document.createElement('div');
        playerTag.className = 'player-tag';
        playerTag.innerHTML = `${player} <button class="delete-btn" onclick="removePlayer('${player}')">×</button>`;
        playersList.appendChild(playerTag);
    });

    renderResults('weekly');
    renderResults('monthly');
    renderHistory();
    renderStats();
}

// Seleciona jogador para votar
function selectPlayer(player, type) {
    if (type === 'weekly') {
        selectedWeekly = player;
    } else {
        selectedMonthly = player;
    }
    renderPlayers();
}

// Vota com autenticação
function vote(type) {
    // Verifica se o usuário está logado
    if (!currentUser) {
        alert('Faça login para votar!');
        return;
    }
    
    const selected = type === 'weekly' ? selectedWeekly : selectedMonthly;
    if (!selected) {
        alert('Selecione um jogador para votar!');
        return;
    }
    
    // Verifica se o usuário já votou nesta categoria
    const voteKey = `${currentUser}-${type}`;
    if (userVotes[voteKey]) {
        alert(`Você já votou no ${type === 'weekly' ? 'Podre da Semana' : 'Podre do Mês'}!`);
        return;
    }

    // Registra o voto
    const votes = type === 'weekly' ? weeklyVotes : monthlyVotes;
    votes[selected] = (votes[selected] || 0) + 1;
    userVotes[voteKey] = selected; // Marca que o usuário votou
    
    saveData();
    renderPlayers();
    
    alert(`Voto registrado para ${selected} no ${type === 'weekly' ? 'Podre da Semana' : 'Podre do Mês'}!`);
    
    if (type === 'weekly') {
        selectedWeekly = null;
    } else {
        selectedMonthly = null;
    }
}

// Renderiza resultados com barras
function renderResults(type) {
    const votes = type === 'weekly' ? weeklyVotes : monthlyVotes;
    const resultsDiv = document.getElementById(`${type}-results`);
    
    const sortedPlayers = Object.entries(votes).sort((a, b) => b[1] - a[1]);
    const totalVotes = sortedPlayers.reduce((sum, [, count]) => sum + count, 0);

    resultsDiv.innerHTML = `<h3>Resultados</h3>`;
    
    sortedPlayers.forEach(([player, count]) => {
        const percentage = totalVotes > 0 ? (count / totalVotes) * 100 : 0;
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        resultItem.innerHTML = `
            <span>${player}</span>
            <div class="result-bar">
                <div class="result-fill" style="width: ${percentage}%"></div>
            </div>
            <span>${count} votos (${percentage.toFixed(1)}%)</span>
        `;
        resultsDiv.appendChild(resultItem);
    });
}

// Adiciona jogador
function addPlayer() {
    const input = document.getElementById('player-name');
    const name = input.value.trim();
    
    if (!name) {
        alert('Digite o nome do jogador!');
        return;
    }
    
    if (players.includes(name)) {
        alert('Jogador já está na lista!');
        return;
    }
    
    players.push(name);
    input.value = '';
    saveData();
    renderPlayers();
}

// Remove jogador
function removePlayer(playerName) {
    if (confirm(`Remover ${playerName}?`)) {
        players = players.filter(p => p !== playerName);
        delete weeklyVotes[playerName];
        delete monthlyVotes[playerName];
        saveData();
        renderPlayers();
    }
}

// Limpa votos e salva vencedor no histórico
function clearVotes(type) {
    if (confirm(`Limpar votos do ${type === 'weekly' ? 'Podre da Semana' : 'Podre do Mês'}? Isso salvará o vencedor no histórico!`)) {
        // Encontra o vencedor
        const votes = type === 'weekly' ? weeklyVotes : monthlyVotes;
        const sorted = Object.entries(votes).sort((a, b) => b[1] - a[1]);
        
        if (sorted.length > 0) {
            const winner = sorted[0][0];
            const winnerVotes = sorted[0][1];
            
            // Adiciona ao histórico
            winnersHistory.unshift({
                type: type,
                period: type === 'weekly' ? getCurrentWeekLabel() : getCurrentMonthLabel(),
                winner: winner,
                votes: winnerVotes,
                date: new Date().toISOString()
            });
        }
        
        // Limpa votos e votos dos usuários
        if (type === 'weekly') {
            weeklyVotes = {};
            // Remove votos semanais dos usuários
            Object.keys(userVotes).forEach(key => {
                if (key.endsWith('-weekly')) {
                    delete userVotes[key];
                }
            });
        } else {
            monthlyVotes = {};
            // Remove votos mensais dos usuários
            Object.keys(userVotes).forEach(key => {
                if (key.endsWith('-monthly')) {
                    delete userVotes[key];
                }
            });
        }
        
        saveData();
        renderPlayers();
    }
}

// Obtém rótulo da semana atual
function getCurrentWeekLabel() {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const weekNumber = Math.ceil((((now - startOfYear) / 86400000) + startOfYear.getDay() + 1) / 7);
    return `Semana ${weekNumber} de ${now.getFullYear()}`;
}

// Obtém rótulo do mês atual
function getCurrentMonthLabel() {
    const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const now = new Date();
    return `${months[now.getMonth()]} de ${now.getFullYear()}`;
}

// Renderiza o histórico de vencedores
function renderHistory() {
    const historyGrid = document.getElementById('history-grid');
    historyGrid.innerHTML = '';
    
    winnersHistory.forEach(entry => {
        const card = document.createElement('div');
        card.className = 'history-card';
        card.innerHTML = `
            <div class="period">${entry.period} (${entry.type === 'weekly' ? 'Semanal' : 'Mensal'})</div>
            <div class="winner">🏆 ${entry.winner}</div>
            <div class="votes">${entry.votes} votos</div>
        `;
        historyGrid.appendChild(card);
    });
}

// Calcula e renderiza estatísticas dos jogadores
function renderStats() {
    const statsGrid = document.getElementById('stats-grid');
    statsGrid.innerHTML = '';
    
    players.forEach(player => {
        // Calcula estatísticas
        const weeklyWins = winnersHistory.filter(e => e.winner === player && e.type === 'weekly').length;
        const monthlyWins = winnersHistory.filter(e => e.winner === player && e.type === 'monthly').length;
        const totalWins = weeklyWins + monthlyWins;
        const totalVotesAllTime = (weeklyVotes[player] || 0) + (monthlyVotes[player] || 0);
        
        // Cria card de estatísticas
        const card = document.createElement('div');
        card.className = 'stats-card';
        card.innerHTML = `
            <div class="player-name">${player}</div>
            <div class="stat-item">
                <span class="stat-label">Vitórias Semanais</span>
                <span class="stat-value">${weeklyWins}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Vitórias Mensais</span>
                <span class="stat-value">${monthlyWins}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Total de Vitórias</span>
                <span class="stat-value">${totalWins}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Votos Totais</span>
                <span class="stat-value">${totalVotesAllTime}</span>
            </div>
        `;
        statsGrid.appendChild(card);
    });
}

// Event listeners
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const activeElement = document.activeElement;
        if (activeElement.id === 'player-name') {
            addPlayer();
        } else if (activeElement.id === 'username') {
            login();
        }
    }
});

// Inicializa a app
updateAuthUI();
renderPlayers();
