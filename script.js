// Full integration:
// - Attempts hidden initially
// - Wrong login decreases attempts
// - Attempts persisted in localStorage
// - 24-hour lockout enforced and persisted in localStorage
// Loops: WHILE for validation, DO-WHILE for attempt block

const MAX_ATTEMPTS = 3;
const LOCK_HOURS = 24;
let currentAttempts = 0;
const validUsername = "admin";
const validPassword = "admin123";

document.addEventListener('DOMContentLoaded', () => {
    const attemptsInfo = document.querySelector('.attempts-info');
    const attemptsLeft = document.getElementById('attemptsLeft');
    const loginButton = document.querySelector('.login-btn');

    // Load persisted attempts
    currentAttempts = parseInt(localStorage.getItem('currentAttempts')) || 0;

    // If locked, enforce lock
    if (isLockedOut()) {
        lockAccount();
    } else {
        // Update UI if there were previous attempts
        if (currentAttempts > 0) {
            attemptsInfo.style.display = 'block';
            const rem = Math.max(0, MAX_ATTEMPTS - currentAttempts);
            attemptsLeft.textContent = rem > 0 ? 'Attempts Remaining: ' + rem : 'No attempts left';
            attemptsLeft.style.background = rem > 0 ? '#fff3cd' : '#f8d7da';
            attemptsLeft.style.color = rem > 0 ? '#856404' : '#721c24';
            if (rem === 0) loginButton.disabled = true;
        } else {
            attemptsInfo.style.display = 'none';
        }
    }

    document.getElementById('loginForm').addEventListener('submit', handleLogin);
});

function handleLogin(e) {
    e.preventDefault();

    // If currently locked, show lock message
    if (isLockedOut()) {
        lockAccount();
        return;
    }

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const attemptsInfo = document.querySelector('.attempts-info');
    const attemptsLeft = document.getElementById('attemptsLeft');
    const loginButton = document.querySelector('.login-btn');

    // Show attempts area once user starts trying
    attemptsInfo.style.display = 'block';

    // Reset errors
    document.getElementById('usernameError').textContent = '';
    document.getElementById('passwordError').textContent = '';
    document.getElementById('username').classList.remove('error');
    document.getElementById('password').classList.remove('error');

    // WHILE loop validate username >=5
    let i = 0;
    let usernameValid = false;
    while (i < username.length) {
        i++;
        if (i >= 5) {
            usernameValid = true;
            break;
        }
    }
    if (!usernameValid) {
        document.getElementById('usernameError').textContent = 'Username must be at least 5 characters (WHILE loop validation)';
        document.getElementById('username').classList.add('error');
        return;
    }

    // WHILE loop validate password >=6
    let j = 0;
    let passwordValid = false;
    while (j < password.length) {
        j++;
        if (j >= 6) {
            passwordValid = true;
            break;
        }
    }
    if (!passwordValid) {
        document.getElementById('passwordError').textContent = 'Password must be at least 6 characters (WHILE loop validation)';
        document.getElementById('password').classList.add('error');
        return;
    }

    // DO-WHILE block for single attempt
    do {
        currentAttempts++;
        localStorage.setItem('currentAttempts', currentAttempts);
        const attemptsRemaining = Math.max(0, MAX_ATTEMPTS - currentAttempts);

        if (username === validUsername && password === validPassword) {
            // success: clear attempts and lock info
            localStorage.removeItem('currentAttempts');
            localStorage.removeItem('lockedUntil');
            currentAttempts = 0;
            showDashboard(username);
            return;
        } else {
            // failure: update UI and persist
            if (attemptsRemaining > 0) {
                document.getElementById('passwordError').textContent =
                    `Invalid credentials. ${attemptsRemaining} attempt(s) remaining`;
                attemptsLeft.textContent = `Attempts Remaining: ${attemptsRemaining}`;
                attemptsLeft.style.background = '#fff3cd';
                attemptsLeft.style.color = '#856404';
            } else {
                // reached zero attempts -> lock account for LOCK_HOURS
                const lockUntil = Date.now() + LOCK_HOURS * 60 * 60 * 1000;
                localStorage.setItem('lockedUntil', lockUntil);
                localStorage.setItem('currentAttempts', MAX_ATTEMPTS);
                lockAccount();
            }
        }
    } while (false);
}

function lockAccount() {
    const attemptsInfo = document.querySelector('.attempts-info');
    const attemptsLeft = document.getElementById('attemptsLeft');
    const loginButton = document.querySelector('.login-btn');

    attemptsInfo.style.display = 'block';
    loginButton.disabled = true;

    const unlockStr = localStorage.getItem('lockedUntil');
    if (!unlockStr) {
        // Set lock if missing
        const lockUntil = Date.now() + LOCK_HOURS * 60 * 60 * 1000;
        localStorage.setItem('lockedUntil', lockUntil);
        attemptsLeft.textContent = `Account locked. Try again in ${LOCK_HOURS} hour(s).`;
    } else {
        const unlock = parseInt(unlockStr);
        const now = Date.now();
        if (now < unlock) {
            const msLeft = unlock - now;
            const hours = Math.floor(msLeft / (1000 * 60 * 60));
            const minutes = Math.floor((msLeft % (1000 * 60 * 60)) / (1000 * 60));
            attemptsLeft.textContent = `Account locked. Try again in ${hours}h ${minutes}m.`;
        } else {
            // lock expired - clear
            localStorage.removeItem('lockedUntil');
            localStorage.removeItem('currentAttempts');
            attemptsLeft.textContent = `Attempts Remaining: ${MAX_ATTEMPTS}`;
            loginButton.disabled = false;
            document.querySelector('.attempts-info').style.display = 'none';
        }
    }

    attemptsLeft.style.background = '#f8d7da';
    attemptsLeft.style.color = '#721c24';
}

function isLockedOut() {
    const unlock = localStorage.getItem('lockedUntil');
    if (!unlock) return false;
    return Date.now() < parseInt(unlock);
}

// Dashboard and helpers
function showDashboard(username) {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('dashboardSection').style.display = 'block';
    document.getElementById('welcomeUser').textContent = username;

    generateStats();
    generateSalesTable();
    generateUsersTable();
    generateGridPattern();
}

function generateStats() {
    const stats = [
        { icon: '👥', label: 'Total Users', value: 1250 },
        { icon: '💰', label: 'Revenue', value: '$45,678' },
        { icon: '📦', label: 'Products', value: 342 },
        { icon: '🎯', label: 'Conversions', value: '87%' }
    ];
    const statsGrid = document.getElementById('statsGrid');
    statsGrid.innerHTML = '';
    for (let i = 0; i < stats.length; i++) {
        const card = document.createElement('div');
        card.className = 'stat-card';
        card.style.animationDelay = (i * 0.1) + 's';
        card.innerHTML = `
            <div class="icon">${stats[i].icon}</div>
            <h3>${stats[i].label}</h3>
            <div class="value">${stats[i].value}</div>
        `;
        statsGrid.appendChild(card);
    }
}

function generateSalesTable() {
    const salesData = [
        { month: 'January', sales: '$12,500', growth: '+15%' },
        { month: 'February', sales: '$15,200', growth: '+22%' },
        { month: 'March', sales: '$18,700', growth: '+23%' },
        { month: 'April', sales: '$14,300', growth: '+14%' },
        { month: 'May', sales: '$19,800', growth: '+25%' }
    ];
    const table = document.getElementById('salesTable');
    let tableHTML = `
        <thead>
            <tr>
                <th>Month</th>
                <th>Sales</th>
                <th>Growth</th>
            </tr>
        </thead>
        <tbody>
    `;
    for (let i = 0; i < salesData.length; i++) {
        tableHTML += `
            <tr>
                <td>${salesData[i].month}</td>
                <td>${salesData[i].sales}</td>
                <td style="color: #27ae60; font-weight: bold;">${salesData[i].growth}</td>
            </tr>
        `;
    }
    tableHTML += '</tbody>';
    table.innerHTML = tableHTML;
}

function generateUsersTable() {
    const users = [
        { id: 1, name: 'John Doe', role: 'Admin', status: 'Active' },
        { id: 2, name: 'Jane Smith', role: 'Manager', status: 'Active' },
        { id: 3, name: 'Mike Johnson', role: 'User', status: 'Active' },
        { id: 4, name: 'Sarah Williams', role: 'User', status: 'Inactive' },
        { id: 5, name: 'Tom Brown', role: 'Manager', status: 'Active' }
    ];
    const table = document.getElementById('usersTable');
    let tableHTML = `
        <thead>
            <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
    `;
    for (let i = 0; i < users.length; i++) {
        const statusColor = users[i].status === 'Active' ? '#27ae60' : '#e74c3c';
        tableHTML += `
            <tr>
                <td>${users[i].id}</td>
                <td>${users[i].name}</td>
                <td>${users[i].role}</td>
                <td style="color: ${statusColor}; font-weight: bold;">${users[i].status}</td>
            </tr>
        `;
    }
    tableHTML += '</tbody>';
    table.innerHTML = tableHTML;
}

function generateGridPattern() {
    const gridPattern = document.getElementById('gridPattern');
    gridPattern.innerHTML = '';
    const rows = 10;
    const cols = 10;
    const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a'];
    let cellNumber = 1;
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            cell.textContent = cellNumber;
            const colorIndex = (i + j) % colors.length;
            cell.style.background = colors[colorIndex];
            cell.style.animationDelay = ((i * cols + j) * 0.01) + 's';
            cell.addEventListener('click', function() {
                alert('You clicked cell number: ' + this.textContent);
            });
            gridPattern.appendChild(cell);
            cellNumber++;
        }
    }
}

function logout() {
    currentAttempts = 0;
    localStorage.removeItem('currentAttempts');
    localStorage.removeItem('lockedUntil');
    document.querySelector('.attempts-info').style.display = 'none';
    document.getElementById('loginForm').reset();
    document.getElementById('loginForm').querySelector('button').disabled = false;
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('loginSection').style.display = 'flex';
}
