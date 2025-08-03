import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getDatabase, ref, push, onValue, update, orderByChild, query } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

const firebaseConfig = {
    apiKey: "AIzaSyAqNwOCZTGeO1L4-PvtxZSc3DfZtG4kFjk",
    authDomain: "videowall-675c4.firebaseapp.com",
    databaseURL: "https://videowall-675c4-default-rtdb.firebaseio.com",
    projectId: "videowall-675c4",
    storageBucket: "videowall-675c4.firebasestorage.app",
    messagingSenderId: "958669479849",
    appId: "1:958669479849:web:479bcde27528f07aedaeb8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const atendenteScreen = document.getElementById('atendenteScreen');
const supervisorScreen = document.getElementById('supervisorScreen');
const passwordModal = document.getElementById('passwordModal');

const atendenteBtn = document.getElementById('atendenteBtn');
const supervisorBtn = document.getElementById('supervisorBtn');
const logoutBtn1 = document.getElementById('logoutBtn1');
const logoutBtn2 = document.getElementById('logoutBtn2');

const cancelPasswordBtn = document.getElementById('cancelPasswordBtn');
const confirmPasswordBtn = document.getElementById('confirmPasswordBtn');
const supervisorPasswordInput = document.getElementById('supervisorPassword');

const atendimentoForm = document.getElementById('atendimentoForm');
const atendimentosBody = document.getElementById('atendimentosBody');

// Tab elements
const cadastroTab = document.getElementById('cadastroTab');
const minhasOcorrenciasTab = document.getElementById('minhasOcorrenciasTab');
const cadastroContent = document.getElementById('cadastroContent');
const minhasOcorrenciasContent = document.getElementById('minhasOcorrenciasContent');
const minhasOcorrenciasBody = document.getElementById('minhasOcorrenciasBody');

// Theme toggle buttons
const themeToggleLogin = document.getElementById('themeToggleLogin');
const themeToggleAtendente = document.getElementById('themeToggleAtendente');
const themeToggleSupervisor = document.getElementById('themeToggleSupervisor');

// Global variables
let currentUserPA = '';

// Theme Management
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeButtons(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeButtons(newTheme);
}

function updateThemeButtons(theme) {
    const icon = theme === 'dark' ? '☀️' : '🌙';
    [themeToggleLogin, themeToggleAtendente, themeToggleSupervisor].forEach(btn => {
        if (btn) btn.textContent = icon;
    });
}

// Screen Navigation
function showScreen(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
}

function showLogin() {
    showScreen(loginScreen);
}

function showAtendente() {
    showScreen(atendenteScreen);
    document.getElementById('pa').value = currentUserPA;
    document.getElementById('numeroTalao').focus();
    loadMinhasOcorrencias();
}

function showSupervisor() {
    showScreen(supervisorScreen);
    loadAtendimentos();
}

function showPasswordModal() {
    passwordModal.style.display = 'block';
    supervisorPasswordInput.focus();
}

function hidePasswordModal() {
    passwordModal.style.display = 'none';
    supervisorPasswordInput.value = '';
}

function showPAModal() {
    paModal.style.display = 'block';
    atendentePAInput.focus();
}

function hidePAModal() {
    paModal.style.display = 'none';
    atendentePAInput.value = '';
}

// Tab Management
function showTab(activeTab, activeContent) {
    document.querySelectorAll('.tab-btn').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    activeTab.classList.add('active');
    activeContent.classList.add('active');
}

// Event Listeners
atendenteBtn.addEventListener('click', showPAModal);
supervisorBtn.addEventListener('click', showPasswordModal);
logoutBtn1.addEventListener('click', showLogin);
logoutBtn2.addEventListener('click', showLogin);

cancelPasswordBtn.addEventListener('click', hidePasswordModal);
confirmPasswordBtn.addEventListener('click', () => {
    const password = supervisorPasswordInput.value;
    if (password === 'superv190cop') {
        hidePasswordModal();
        showSupervisor();
    } else {
        showNotification('Senha incorreta!', 'error');
        supervisorPasswordInput.value = '';
        supervisorPasswordInput.focus();
    }
});

// P.A Modal events
const paModal = document.getElementById('paModal');
const cancelPABtn = document.getElementById('cancelPABtn');
const confirmPABtn = document.getElementById('confirmPABtn');
const atendentePAInput = document.getElementById('atendentePA');
const currentPASpan = document.getElementById('currentPA');

cancelPABtn.addEventListener('click', hidePAModal);
confirmPABtn.addEventListener('click', () => {
    const pa = atendentePAInput.value.trim();
    if (pa) {
        currentUserPA = pa;
        currentPASpan.textContent = pa;
        hidePAModal();
        showAtendente();
    } else {
        showNotification('Por favor, insira a P.A!', 'error');
        atendentePAInput.focus();
    }
});

atendentePAInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        confirmPABtn.click();
    }
});

// Tab events
cadastroTab.addEventListener('click', () => {
    showTab(cadastroTab, cadastroContent);
});

minhasOcorrenciasTab.addEventListener('click', () => {
    showTab(minhasOcorrenciasTab, minhasOcorrenciasContent);
    loadMinhasOcorrencias();
});

// Theme toggle events
themeToggleLogin.addEventListener('click', toggleTheme);
themeToggleAtendente.addEventListener('click', toggleTheme);
themeToggleSupervisor.addEventListener('click', toggleTheme);

// Form Submission
atendimentoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const numeroTalao = document.getElementById('numeroTalao').value.trim();
    const pa = currentUserPA; // Use the logged in P.A
    const natureza = document.getElementById('natureza').value;
    const breveHistorico = document.getElementById('breveHistorico').value.trim();
    
    // Validate required fields
    if (!numeroTalao || !pa || !natureza || !breveHistorico) {
        showNotification('Por favor, preencha todos os campos obrigatórios!', 'error');
        return;
    }
    
    const formData = {
        numeroTalao: numeroTalao,
        pa: pa,
        natureza: natureza,
        breveHistorico: breveHistorico,
        dataCadastro: Date.now(),
        dataAbertura: null,
        status: 'pending'
    };

    try {
        console.log('Tentando salvar:', formData); // Debug log
        
        const atendimentosRef = ref(database, 'atendimentos');
        const newAtendimentoRef = await push(atendimentosRef, formData);
        console.log('Documento salvo com ID:', newAtendimentoRef.key); // Debug log
        
        // Reset form fields
        document.getElementById('numeroTalao').value = '';
        document.getElementById('pa').value = '';
        document.getElementById('natureza').value = '';
        document.getElementById('breveHistorico').value = '';
        
        // Show success message
        showNotification('Salvo com sucesso!', 'success');
        
        // Focus on first field
        document.getElementById('numeroTalao').focus();
        
    } catch (error) {
        console.error('Erro detalhado ao salvar:', error);
        showNotification(`Erro ao salvar: ${error.message}`, 'error');
    }
});

// Load and display atendimentos for supervisor
async function loadAtendimentos() {
    try {
        const atendimentosRef = ref(database, 'atendimentos');
        
        // Listen for real-time updates
        onValue(atendimentosRef, (snapshot) => {
            atendimentosBody.innerHTML = '';
            
            const data = snapshot.val();
            if (data) {
                // Convert to array and sort by dataCadastro (newest first)
                const atendimentosArray = Object.entries(data).map(([key, value]) => ({
                    id: key,
                    ...value
                })).sort((a, b) => b.dataCadastro - a.dataCadastro);
                
                atendimentosArray.forEach((atendimento) => {
                    const row = createAtendimentoRow(atendimento.id, atendimento);
                    atendimentosBody.appendChild(row);
                });
            }
        });
        
    } catch (error) {
        console.error('Erro ao carregar atendimentos:', error);
        showNotification('Erro ao carregar dados!', 'error');
    }
}

// Load minhas ocorrências for current P.A
async function loadMinhasOcorrencias() {
    if (!currentUserPA) return;
    
    try {
        const atendimentosRef = ref(database, 'atendimentos');
        
        onValue(atendimentosRef, (snapshot) => {
            minhasOcorrenciasBody.innerHTML = '';
            
            const data = snapshot.val();
            if (data) {
                // Filter by current user's P.A and sort by dataCadastro (newest first)
                const minhasOcorrenciasArray = Object.entries(data)
                    .map(([key, value]) => ({ id: key, ...value }))
                    .filter(item => item.pa === currentUserPA)
                    .sort((a, b) => b.dataCadastro - a.dataCadastro);
                
                minhasOcorrenciasArray.forEach((ocorrencia) => {
                    const row = createMinhaOcorrenciaRow(ocorrencia);
                    minhasOcorrenciasBody.appendChild(row);
                });
            }
        });
        
    } catch (error) {
        console.error('Erro ao carregar minhas ocorrências:', error);
        showNotification('Erro ao carregar dados!', 'error');
    }
}

// Create table row for atendimento
function createAtendimentoRow(id, data) {
    const row = document.createElement('tr');
    
    if (data.status === 'pending') {
        row.classList.add('pending-row');
        row.addEventListener('click', () => markAsViewed(id, data));
    }
    
    const dataCadastro = new Date(data.dataCadastro);
    const dataAbertura = data.dataAbertura ? new Date(data.dataAbertura) : null;
    
    row.innerHTML = `
        <td>${data.numeroTalao}</td>
        <td>${data.pa}</td>
        <td>${data.natureza}</td>
        <td class="historico-cell">${data.breveHistorico}</td>
        <td>${formatDateTime(dataCadastro)}</td>
        <td>${dataAbertura ? formatDateTime(dataAbertura) : '-'}</td>
        <td class="${data.status === 'pending' ? 'status-pending' : 'status-viewed'}">
            ${data.status === 'pending' ? 'Pendente' : 'Visualizado'}
        </td>
    `;
    
    return row;
}

// Create table row for minha ocorrência
function createMinhaOcorrenciaRow(data) {
    const row = document.createElement('tr');
    
    const dataCadastro = new Date(data.dataCadastro);
    const statusText = data.status === 'pending' ? 'Não visualizado' : 'Visualizado pelo supervisor';
    const statusClass = data.status === 'pending' ? 'status-pending' : 'status-viewed';
    
    row.innerHTML = `
        <td>${data.numeroTalao}</td>
        <td>${data.natureza}</td>
        <td class="historico-cell">${data.breveHistorico}</td>
        <td>${formatDateTime(dataCadastro)}</td>
        <td class="${statusClass}">${statusText}</td>
    `;
    
    return row;
}

// Mark atendimento as viewed
async function markAsViewed(id, data) {
    if (data.status === 'pending') {
        try {
            const atendimentoRef = ref(database, `atendimentos/${id}`);
            await update(atendimentoRef, {
                status: 'viewed',
                dataAbertura: Date.now()
            });
        } catch (error) {
            console.error('Erro ao marcar como visualizado:', error);
            showNotification('Erro ao atualizar status!', 'error');
        }
    }
}

// Format date and time
function formatDateTime(date) {
    if (!date) return '-';
    return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Show notification
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 6px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Add slide-in animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// Initialize app
initTheme();
showLogin();