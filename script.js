// ========================================
// State Management
// ========================================
const state = {
    currentSection: 'intro',
    completedSections: [],
    currentWizardStep: 1,
    quizAnswers: {},
    currentQuizQuestion: 0,
    progress: 0
};

// ========================================
// Quiz Questions Data
// ========================================
const quizQuestions = [
    {
        question: "Qu'est-ce qu'un pare-feu ?",
        answers: [
            "Un antivirus",
            "Un système de sécurité réseau qui contrôle le trafic",
            "Un logiciel de cryptage",
            "Un gestionnaire de mots de passe"
        ],
        correct: 1
    },
    {
        question: "Quel type de pare-feu suit l'état des connexions actives ?",
        answers: [
            "Pare-feu à filtrage de paquets",
            "Pare-feu applicatif",
            "Pare-feu à état (Stateful)",
            "Proxy"
        ],
        correct: 2
    },
    {
        question: "Quel est le port par défaut pour SSH ?",
        answers: [
            "21",
            "22",
            "23",
            "25"
        ],
        correct: 1
    },
    {
        question: "Combien de profils de réseau existe-t-il dans Windows Defender Firewall ?",
        answers: [
            "1",
            "2",
            "3",
            "4"
        ],
        correct: 2
    },
    {
        question: "Quelle commande PowerShell permet de voir l'état du pare-feu ?",
        answers: [
            "Show-Firewall",
            "Get-NetFirewallProfile",
            "Get-FirewallStatus",
            "View-NetFirewall"
        ],
        correct: 1
    },
    {
        question: "Quel port est utilisé par HTTPS ?",
        answers: [
            "80",
            "8080",
            "443",
            "8443"
        ],
        correct: 2
    },
    {
        question: "Quelle action NE fait PAS partie des actions de règle du pare-feu Windows ?",
        answers: [
            "Autoriser (Allow)",
            "Bloquer (Block)",
            "Autoriser si sécurisé",
            "Rediriger (Redirect)"
        ],
        correct: 3
    },
    {
        question: "Quel fichier permet d'accéder à la console avancée du pare-feu ?",
        answers: [
            "firewall.cpl",
            "wf.msc",
            "firewall.exe",
            "fw.msc"
        ],
        correct: 1
    },
    {
        question: "Que signifie un paquet RST dans une connexion TCP ?",
        answers: [
            "La connexion est établie",
            "La connexion est refusée/réinitialisée",
            "Le paquet est en attente",
            "La connexion est chiffrée"
        ],
        correct: 1
    },
    {
        question: "Quel outil Windows permet de chiffrer un disque entier ?",
        answers: [
            "EFS",
            "BitLocker",
            "NTFS Encryption",
            "Windows Encryption"
        ],
        correct: 1
    }
];

// ========================================
// DOM Elements
// ========================================
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const mainContent = document.getElementById('mainContent');
const themeToggle = document.getElementById('themeToggle');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');

// ========================================
// Initialization
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initTabs();
    initTheme();
    initQuiz();
    generateCommand();
    updateProgress();
});

// ========================================
// Navigation Functions
// ========================================
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const section = item.dataset.section;
            goToSection(section);
        });
    });

    // Sidebar toggle
    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Close sidebar on outside click (mobile)
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024) {
            if (!sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        }
    });
}

function goToSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });

    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        state.currentSection = sectionId;

        // Mark previous section as completed
        if (!state.completedSections.includes(state.currentSection)) {
            const sections = ['intro', 'types', 'windows', 'config-gui', 'config-cli', 'scripts', 'wireshark', 'securite', 'tp', 'quiz'];
            const currentIndex = sections.indexOf(sectionId);
            if (currentIndex > 0) {
                const prevSection = sections[currentIndex - 1];
                if (!state.completedSections.includes(prevSection)) {
                    state.completedSections.push(prevSection);
                }
            }
        }

        // Update nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.section === sectionId) {
                item.classList.add('active');
            }
            if (state.completedSections.includes(item.dataset.section)) {
                item.classList.add('completed');
            }
        });

        updateProgress();
        
        // Close sidebar on mobile
        if (window.innerWidth <= 1024) {
            sidebar.classList.remove('open');
        }

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function updateProgress() {
    const totalSections = 10;
    const completed = state.completedSections.length;
    const progress = Math.round((completed / totalSections) * 100);
    
    state.progress = progress;
    progressBar.style.setProperty('--progress', `${progress}%`);
    progressText.textContent = `${progress}% complété`;
}

// ========================================
// Theme Functions
// ========================================
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    });
}

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    
    const icon = themeToggle.querySelector('i');
    const text = themeToggle.querySelector('span');
    
    if (theme === 'dark') {
        icon.className = 'fas fa-sun';
        text.textContent = 'Mode clair';
    } else {
        icon.className = 'fas fa-moon';
        text.textContent = 'Mode sombre';
    }
}

// ========================================
// Tab Functions
// ========================================
function initTabs() {
    const tabs = document.querySelectorAll('.tab');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.dataset.tab;
            
            // Update tab buttons
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Update tab content
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(`${tabId}-content`).classList.add('active');
        });
    });
}

// ========================================
// Advanced Firewall Animation System
// ========================================
let firewallSimulation = {
    running: false,
    interval: null,
    speed: 5,
    stats: {
        allowed: 0,
        blocked: 0,
        total: 0,
        threats: 0
    }
};

// Packet types with their properties
const packetTypes = [
    { type: 'http', icon: '🌐', label: 'HTTP', port: 80, allowed: true },
    { type: 'https', icon: '🔒', label: 'HTTPS', port: 443, allowed: true },
    { type: 'dns', icon: '📡', label: 'DNS', port: 53, allowed: true },
    { type: 'ssh', icon: '🔑', label: 'SSH', port: 22, allowed: true },
    { type: 'telnet', icon: '💀', label: 'Telnet', port: 23, allowed: false, threat: true },
    { type: 'smb', icon: '📁', label: 'SMB', port: 445, allowed: false, threat: true },
    { type: 'rdp', icon: '🖥️', label: 'RDP', port: 3389, allowed: false },
    { type: 'ftp', icon: '📂', label: 'FTP', port: 21, allowed: false },
    { type: 'sql', icon: '🗃️', label: 'SQL', port: 1433, allowed: false, threat: true },
];

function startFirewallDemo() {
    if (firewallSimulation.running) return;
    
    firewallSimulation.running = true;
    const intervalTime = Math.max(300, 1500 - (firewallSimulation.speed * 120));
    
    firewallSimulation.interval = setInterval(() => {
        const randomPacket = packetTypes[Math.floor(Math.random() * packetTypes.length)];
        createAnimatedPacket(randomPacket);
    }, intervalTime);
    
    addLogEntry('info', 'Simulation démarrée - Surveillance du trafic active');
}

function stopFirewallDemo() {
    firewallSimulation.running = false;
    if (firewallSimulation.interval) {
        clearInterval(firewallSimulation.interval);
        firewallSimulation.interval = null;
    }
    addLogEntry('info', 'Simulation arrêtée');
}

function sendSinglePacket(type) {
    if (type === 'allow') {
        const allowedPackets = packetTypes.filter(p => p.allowed);
        const packet = allowedPackets[Math.floor(Math.random() * allowedPackets.length)];
        createAnimatedPacket(packet);
    } else {
        const blockedPackets = packetTypes.filter(p => !p.allowed);
        const packet = blockedPackets[Math.floor(Math.random() * blockedPackets.length)];
        createAnimatedPacket(packet);
    }
}

function simulateAttack() {
    addLogEntry('threat', '⚠️ ATTAQUE DÉTECTÉE - Tentative de scan de ports');
    
    const threatPackets = packetTypes.filter(p => p.threat);
    let delay = 0;
    
    // Send multiple threat packets rapidly
    for (let i = 0; i < 8; i++) {
        setTimeout(() => {
            const packet = threatPackets[Math.floor(Math.random() * threatPackets.length)];
            createAnimatedPacket({ ...packet, isAttack: true });
        }, delay);
        delay += 200;
    }
    
    // Flash the firewall
    const firewallCore = document.getElementById('firewallCore');
    if (firewallCore) {
        firewallCore.classList.add('under-attack');
        setTimeout(() => firewallCore.classList.remove('under-attack'), 2000);
    }
}

function createAnimatedPacket(packetInfo) {
    const flowArea = document.getElementById('flowPackets');
    if (!flowArea) return;
    
    const packet = document.createElement('div');
    const isAllowed = packetInfo.allowed;
    
    packet.className = `flow-packet ${packetInfo.type} ${isAllowed ? '' : 'threat'}`;
    packet.innerHTML = packetInfo.icon;
    packet.title = `${packetInfo.label} (Port ${packetInfo.port})`;
    
    // Random vertical position
    const topPos = 20 + Math.random() * 60;
    packet.style.top = `${topPos}%`;
    packet.style.left = '-40px';
    
    flowArea.appendChild(packet);
    
    // Animate packet
    const duration = 1500 / (firewallSimulation.speed / 5);
    const firewallPos = 50; // Firewall is at ~50% of the flow area
    
    // Update stats
    firewallSimulation.stats.total++;
    updateStats();
    
    // Phase 1: Move to firewall
    packet.animate([
        { left: '-40px', opacity: 1 },
        { left: `calc(${firewallPos}% - 20px)`, opacity: 1 }
    ], {
        duration: duration * 0.4,
        easing: 'ease-out',
        fill: 'forwards'
    }).onfinish = () => {
        // At firewall - decision point
        if (isAllowed) {
            // Allowed - continue through
            firewallSimulation.stats.allowed++;
            addLogEntry('allow', `✓ AUTORISÉ: ${packetInfo.label} (Port ${packetInfo.port})`);
            
            packet.animate([
                { left: `calc(${firewallPos}% - 20px)`, transform: 'scale(1.2)', opacity: 1 },
                { left: 'calc(100% + 40px)', transform: 'scale(1)', opacity: 0.8 }
            ], {
                duration: duration * 0.5,
                easing: 'ease-in',
                fill: 'forwards'
            }).onfinish = () => packet.remove();
            
            // Success flash on firewall
            flashFirewall('success');
        } else {
            // Blocked
            firewallSimulation.stats.blocked++;
            if (packetInfo.threat) {
                firewallSimulation.stats.threats++;
            }
            addLogEntry('block', `✗ BLOQUÉ: ${packetInfo.label} (Port ${packetInfo.port})${packetInfo.threat ? ' - MENACE' : ''}`);
            
            packet.classList.add('blocked');
            packet.animate([
                { transform: 'scale(1.3)', opacity: 1 },
                { transform: 'scale(0)', opacity: 0 }
            ], {
                duration: 300,
                easing: 'ease-out',
                fill: 'forwards'
            }).onfinish = () => packet.remove();
            
            // Block flash on firewall
            flashFirewall(packetInfo.threat ? 'threat' : 'block');
        }
        updateStats();
    };
}

function flashFirewall(type) {
    const shield = document.querySelector('.firewall-shield');
    if (!shield) return;
    
    shield.classList.add(`flash-${type}`);
    setTimeout(() => shield.classList.remove(`flash-${type}`), 300);
}

function updateStats() {
    const stats = firewallSimulation.stats;
    
    const allowedEl = document.getElementById('statAllowed');
    const blockedEl = document.getElementById('statBlocked');
    const totalEl = document.getElementById('statTotal');
    const threatsEl = document.getElementById('statThreats');
    
    if (allowedEl) allowedEl.textContent = stats.allowed;
    if (blockedEl) blockedEl.textContent = stats.blocked;
    if (totalEl) totalEl.textContent = stats.total;
    if (threatsEl) threatsEl.textContent = stats.threats;
}

function addLogEntry(type, message) {
    const log = document.getElementById('packetLog');
    if (!log) return;
    
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    
    const time = new Date().toLocaleTimeString('fr-FR');
    entry.innerHTML = `<span class="log-time">${time}</span><span class="log-msg">${message}</span>`;
    
    // Add at top
    log.insertBefore(entry, log.firstChild);
    
    // Keep max 50 entries
    while (log.children.length > 50) {
        log.removeChild(log.lastChild);
    }
}

function clearPacketLog() {
    const log = document.getElementById('packetLog');
    if (log) {
        log.innerHTML = '<div class="log-entry info"><span class="log-time">--:--:--</span><span class="log-msg">Journal effacé</span></div>';
    }
    
    // Reset stats
    firewallSimulation.stats = { allowed: 0, blocked: 0, total: 0, threats: 0 };
    updateStats();
}

function updateSimSpeed(value) {
    firewallSimulation.speed = parseInt(value);
    document.getElementById('speedValue').textContent = `${value}x`;
    
    // Restart if running to apply new speed
    if (firewallSimulation.running) {
        stopFirewallDemo();
        startFirewallDemo();
    }
}

// Old animation function - keep for compatibility
function animatePacket(type) {
    if (type === 'allow') {
        sendSinglePacket('allow');
    } else {
        sendSinglePacket('block');
    }
}

// ========================================
// Ports Filter
// ========================================
function filterPorts() {
    const searchTerm = document.getElementById('portSearch').value.toLowerCase();
    // Support both old and new port card formats
    const portCards = document.querySelectorAll('.port-card, .port-card-detailed');
    
    portCards.forEach(card => {
        const port = (card.dataset.port || '').toLowerCase();
        const service = (card.dataset.service || '').toLowerCase();
        const descEl = card.querySelector('.port-desc');
        const desc = descEl ? descEl.textContent.toLowerCase() : '';
        const serviceEl = card.querySelector('.port-service');
        const serviceName = serviceEl ? serviceEl.textContent.toLowerCase() : '';
        
        // Also search in threats and usage lists
        const allText = card.textContent.toLowerCase();
        
        if (port.includes(searchTerm) || 
            service.includes(searchTerm) || 
            desc.includes(searchTerm) || 
            serviceName.includes(searchTerm) ||
            allText.includes(searchTerm)) {
            card.style.display = '';
        } else {
            card.style.display = 'none';
        }
    });
}

// ========================================
// Mini Quiz
// ========================================
function checkMiniQuiz(button, isCorrect) {
    const quizContainer = button.closest('.mini-quiz');
    const feedback = quizContainer.querySelector('.quiz-feedback');
    const options = quizContainer.querySelectorAll('.quiz-option');
    
    options.forEach(opt => {
        opt.disabled = true;
        opt.classList.remove('correct', 'incorrect');
    });
    
    if (isCorrect) {
        button.classList.add('correct');
        feedback.className = 'quiz-feedback show success';
        feedback.innerHTML = '<i class="fas fa-check-circle"></i> Correct ! Un pare-feu à état suit les connexions actives.';
    } else {
        button.classList.add('incorrect');
        options.forEach(opt => {
            if (opt.onclick.toString().includes('true')) {
                opt.classList.add('correct');
            }
        });
        feedback.className = 'quiz-feedback show error';
        feedback.innerHTML = '<i class="fas fa-times-circle"></i> Incorrect. La bonne réponse est : Pare-feu à état.';
    }
}

// ========================================
// Profile Selection
// ========================================
function selectProfile(profile) {
    document.querySelectorAll('.profile-card').forEach(card => {
        card.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
}

// ========================================
// Rule Simulator
// ========================================
function simulateRule() {
    const direction = document.getElementById('simDirection').value;
    const port = document.getElementById('simPort').value;
    const protocol = document.getElementById('simProtocol').value;
    const action = document.getElementById('simAction').value;
    
    const result = document.getElementById('simulatorResult');
    result.classList.add('show');
    
    const dirText = direction === 'inbound' ? 'entrant' : 'sortant';
    const actionText = action === 'allow' ? 'autorisé' : 'bloqué';
    const actionColor = action === 'allow' ? 'var(--success-color)' : 'var(--danger-color)';
    
    result.innerHTML = `
        <div style="text-align: center;">
            <i class="fas fa-${action === 'allow' ? 'check-circle' : 'ban'}" 
               style="font-size: 2rem; color: ${actionColor}; margin-bottom: 0.5rem;"></i>
            <p><strong>Simulation :</strong></p>
            <p>Tout trafic <strong>${dirText}</strong> sur le port <strong>${port}/${protocol}</strong> sera <strong style="color: ${actionColor}">${actionText}</strong>.</p>
        </div>
    `;
}

// ========================================
// Wizard Navigation
// ========================================
function wizardNext() {
    if (state.currentWizardStep < 5) {
        document.querySelector(`.wizard-progress .step[data-step="${state.currentWizardStep}"]`).classList.add('completed');
        state.currentWizardStep++;
        updateWizard();
    }
}

function wizardPrev() {
    if (state.currentWizardStep > 1) {
        document.querySelector(`.wizard-progress .step[data-step="${state.currentWizardStep}"]`).classList.remove('active');
        state.currentWizardStep--;
        document.querySelector(`.wizard-progress .step[data-step="${state.currentWizardStep}"]`).classList.remove('completed');
        updateWizard();
    }
}

function updateWizard() {
    // Update progress steps
    document.querySelectorAll('.wizard-progress .step').forEach(step => {
        step.classList.remove('active');
        if (parseInt(step.dataset.step) === state.currentWizardStep) {
            step.classList.add('active');
        }
    });
    
    // Update content
    document.querySelectorAll('.wizard-step').forEach(step => {
        step.classList.remove('active');
        if (parseInt(step.dataset.step) === state.currentWizardStep) {
            step.classList.add('active');
        }
    });
    
    // Update buttons
    document.getElementById('wizardPrevBtn').disabled = state.currentWizardStep === 1;
    document.getElementById('wizardNextBtn').disabled = state.currentWizardStep === 5;
    
    if (state.currentWizardStep === 5) {
        document.getElementById('wizardNextBtn').innerHTML = '<i class="fas fa-check"></i> Terminé';
    } else {
        document.getElementById('wizardNextBtn').innerHTML = 'Suivant <i class="fas fa-arrow-right"></i>';
    }
}

// ========================================
// Copy Functions
// ========================================
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copié dans le presse-papiers !');
    });
}

function copyCode(button) {
    const codeBlock = button.closest('.code-block');
    const code = codeBlock.querySelector('code').textContent;
    copyToClipboard(code);
}

function copyFilter(filter) {
    copyToClipboard(filter);
}

function copyGeneratedCmd(type) {
    let pre;
    if (type === 'bash') {
        pre = document.getElementById('genBash');
    } else if (type === 'powershell') {
        pre = document.getElementById('genPowershell');
    } else {
        pre = document.getElementById('genNetsh');
    }
    copyToClipboard(pre.textContent);
}

// ========================================
// Command Generator
// ========================================
function generateCommand() {
    const name = document.getElementById('genRuleName').value || 'WSL_MaRegle';
    const direction = document.getElementById('genDirection').value;
    const protocol = document.getElementById('genProtocol').value;
    const port = document.getElementById('genPort').value;
    const action = document.getElementById('genAction').value;
    const remoteAddr = document.getElementById('genRemoteAddr').value;
    
    // Bash (WSL) command - using powershell.exe
    let bashCmd = `# Depuis WSL - utilise powershell.exe\n`;
    bashCmd += `powershell.exe -Command "New-NetFirewallRule -DisplayName '${name}' `;
    bashCmd += `-Direction ${direction} `;
    bashCmd += `-Protocol ${protocol} `;
    if (protocol !== 'ICMPv4') {
        bashCmd += `-LocalPort ${port} `;
    }
    if (remoteAddr) {
        bashCmd += `-RemoteAddress ${remoteAddr} `;
    }
    bashCmd += `-Action ${action}"`;
    
    // PowerShell command
    let psCmd = `New-NetFirewallRule -DisplayName "${name}" \`\n`;
    psCmd += `    -Direction ${direction} \`\n`;
    psCmd += `    -Protocol ${protocol} \`\n`;
    if (protocol !== 'ICMPv4') {
        psCmd += `    -LocalPort ${port} \`\n`;
    }
    if (remoteAddr) {
        psCmd += `    -RemoteAddress ${remoteAddr} \`\n`;
    }
    psCmd += `    -Action ${action}`;
    
    // Netsh command
    const dirNetsh = direction === 'Inbound' ? 'in' : 'out';
    const actionNetsh = action.toLowerCase();
    let netshCmd = `netsh advfirewall firewall add rule name="${name}" ^\n`;
    netshCmd += `    dir=${dirNetsh} action=${actionNetsh} protocol=${protocol}`;
    if (protocol !== 'ICMPv4') {
        netshCmd += ` localport=${port}`;
    }
    if (remoteAddr) {
        netshCmd += ` remoteip=${remoteAddr}`;
    }
    
    // Update display elements
    const bashElem = document.getElementById('genBash');
    if (bashElem) bashElem.textContent = bashCmd;
    
    const psElem = document.getElementById('genPowershell');
    if (psElem) psElem.textContent = psCmd;
    
    const netshElem = document.getElementById('genNetsh');
    if (netshElem) netshElem.textContent = netshCmd;
}

// ========================================
// Code Block Expansion
// ========================================
function toggleCodeExpand(button) {
    const codeBlock = button.closest('.code-block');
    codeBlock.classList.toggle('expanded');
    
    const icon = button.querySelector('i');
    if (codeBlock.classList.contains('expanded')) {
        icon.className = 'fas fa-compress';
    } else {
        icon.className = 'fas fa-expand';
    }
}

// ========================================
// Fake Terminal (WSL)
// ========================================
function runFakeCommand(cmd) {
    const terminalBody = document.getElementById('terminalBody');
    const output = terminalBody.querySelector('.terminal-output');
    
    // Add command
    const cmdLine = document.createElement('p');
    cmdLine.innerHTML = `<span class="prompt">user@wsl:~$</span> <span class="command">${cmd}</span>`;
    output.appendChild(cmdLine);
    
    // Simulate output
    const outputDiv = document.createElement('div');
    outputDiv.className = 'output';
    
    let fakeOutput = '';
    
    if (cmd.includes('source firewall_utils.sh')) {
        fakeOutput = `\x1b[32mfirewall_utils.sh chargé. Tapez 'fw_help' pour l'aide.\x1b[0m`;
    } else if (cmd.includes('fw_status')) {
        fakeOutput = `=== État du pare-feu Windows ===
Name     Enabled
----     -------
Domain   True
Private  True
Public   True`;
    } else if (cmd.includes('fw_list_inbound')) {
        fakeOutput = `=== Règles entrantes actives ===
Name                          DisplayName                    Action
----                          -----------                    ------
{...}                         Autoriser SSH                  Allow
{...}                         Bloquer Telnet                 Block
{...}                         File and Printer Sharing       Allow
{...}                         Remote Desktop                 Allow
{...}                         Core Networking                Allow
{...}                         World Wide Web (HTTP)          Allow
{...}                         World Wide Web (HTTPS)         Allow
{...}                         WSL_Block_Port_23              Block
{...}                         WSL_Allow_Port_8080            Allow`;
    } else if (cmd.includes('ping')) {
        fakeOutput = `PING 172.25.64.1 (172.25.64.1) 56(84) bytes of data.
64 bytes from 172.25.64.1: icmp_seq=1 ttl=128 time=0.285 ms
64 bytes from 172.25.64.1: icmp_seq=2 ttl=128 time=0.364 ms
64 bytes from 172.25.64.1: icmp_seq=3 ttl=128 time=0.325 ms

--- 172.25.64.1 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2028ms
rtt min/avg/max/mdev = 0.285/0.324/0.364/0.032 ms`;
    } else if (cmd.includes('Get-NetFirewallProfile')) {
        fakeOutput = `Name     Enabled
----     -------
Domain   True
Private  True
Public   True`;
    } else if (cmd.includes('Get-NetFirewallRule')) {
        fakeOutput = `Name                          DisplayName                    Action
----                          -----------                    ------
{...}                         Autoriser SSH                  Allow
{...}                         Bloquer Telnet                 Block
{...}                         File and Printer Sharing       Allow
{...}                         Remote Desktop                 Allow
{...}                         Core Networking                Allow`;
    } else if (cmd.includes('Get-NetTCPConnection')) {
        fakeOutput = `LocalPort
---------
80
443
135
445
3389
5985`;
    }
    
    outputDiv.textContent = fakeOutput;
    output.appendChild(outputDiv);
    
    // Add new prompt
    const newPrompt = document.createElement('p');
    newPrompt.innerHTML = '<span class="prompt">user@wsl:~$</span> <span class="typed-text">_</span>';
    output.appendChild(newPrompt);
    
    // Scroll to bottom
    terminalBody.scrollTop = terminalBody.scrollHeight;
}

function clearTerminal() {
    const terminalBody = document.getElementById('terminalBody');
    terminalBody.querySelector('.terminal-output').innerHTML = 
        '<p class="prompt">user@wsl:~$ <span class="typed-text">_</span></p>';
}

// ========================================
// Handshake Simulator
// ========================================
function startHandshakeSimulation() {
    const scenario = document.getElementById('handshakeScenario').value;
    const packetsDiv = document.getElementById('simPackets');
    const logDiv = document.getElementById('simLog');
    
    // Clear previous
    packetsDiv.innerHTML = '<div style="position: absolute; width: 100%; height: 2px; background: var(--border-color);"></div>';
    logDiv.innerHTML = '';
    
    const addLog = (text, className) => {
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        const time = new Date().toLocaleTimeString();
        entry.innerHTML = `<span class="timestamp">[${time}]</span> <span class="${className}">${text}</span>`;
        logDiv.appendChild(entry);
        logDiv.scrollTop = logDiv.scrollHeight;
    };
    
    const createPacket = (text, direction, delay) => {
        return new Promise(resolve => {
            setTimeout(() => {
                const packet = document.createElement('div');
                packet.className = 'sim-packet';
                packet.textContent = text;
                packet.style.left = direction === 'right' ? '0' : 'calc(100% - 60px)';
                packetsDiv.appendChild(packet);
                
                // Animate
                requestAnimationFrame(() => {
                    packet.style.transition = 'left 0.8s ease-in-out';
                    packet.style.left = direction === 'right' ? 'calc(100% - 60px)' : '0';
                });
                
                setTimeout(() => {
                    packet.remove();
                    resolve();
                }, 1000);
            }, delay);
        });
    };
    
    if (scenario === 'open') {
        addLog('Début de la simulation - Port OUVERT', 'syn');
        setTimeout(() => addLog('Client → Serveur: SYN', 'syn'), 100);
        createPacket('SYN', 'right', 500).then(() => {
            addLog('Serveur → Client: SYN-ACK', 'synack');
            return createPacket('SYN-ACK', 'left', 200);
        }).then(() => {
            addLog('Client → Serveur: ACK', 'ack');
            return createPacket('ACK', 'right', 200);
        }).then(() => {
            addLog('✓ Connexion établie avec succès !', 'ack');
        });
    } else if (scenario === 'closed') {
        addLog('Début de la simulation - Port FERMÉ', 'syn');
        setTimeout(() => addLog('Client → Serveur: SYN', 'syn'), 100);
        createPacket('SYN', 'right', 500).then(() => {
            addLog('Serveur → Client: RST-ACK (Port fermé)', 'rst');
            return createPacket('RST', 'left', 200);
        }).then(() => {
            addLog('✗ Connexion refusée - Pas de service sur ce port', 'rst');
        });
    } else if (scenario === 'filtered') {
        addLog('Début de la simulation - Port FILTRÉ', 'syn');
        setTimeout(() => addLog('Client → Serveur: SYN', 'syn'), 100);
        createPacket('SYN', 'right', 500).then(() => {
            addLog('... Attente de réponse ...', 'timestamp');
            setTimeout(() => {
                addLog('... Pare-feu: DROP ...', 'rst');
            }, 1000);
            setTimeout(() => {
                addLog('✗ Timeout - Le paquet a été bloqué par le pare-feu', 'rst');
            }, 2000);
        });
    }
}

// ========================================
// TP Toggle
// ========================================
function toggleTP(tpId) {
    const tpCard = event.currentTarget;
    const isOpen = tpCard.classList.contains('open');
    
    // Close all TPs
    document.querySelectorAll('.tp-card').forEach(card => {
        card.classList.remove('open');
    });
    
    // Open clicked TP if it was closed
    if (!isOpen) {
        tpCard.classList.add('open');
    }
}

function toggleAnswer(answerId) {
    event.stopPropagation();
    const answer = document.getElementById(answerId);
    answer.classList.toggle('show');
    
    const btn = event.currentTarget;
    btn.textContent = answer.classList.contains('show') ? 'Masquer la réponse' : 'Voir la réponse';
}

// ========================================
// Final Quiz
// ========================================
function initQuiz() {
    renderQuizQuestions();
}

function renderQuizQuestions() {
    const container = document.getElementById('quizQuestions');
    container.innerHTML = '';
    
    quizQuestions.forEach((q, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = `quiz-question-container ${index === 0 ? 'active' : ''}`;
        questionDiv.dataset.index = index;
        
        questionDiv.innerHTML = `
            <p class="quiz-question-text">${index + 1}. ${q.question}</p>
            <div class="quiz-answers">
                ${q.answers.map((answer, aIndex) => `
                    <button class="quiz-answer" data-answer="${aIndex}" onclick="selectQuizAnswer(${index}, ${aIndex})">
                        ${answer}
                    </button>
                `).join('')}
            </div>
        `;
        
        container.appendChild(questionDiv);
    });
    
    updateQuizProgress();
}

function selectQuizAnswer(questionIndex, answerIndex) {
    state.quizAnswers[questionIndex] = answerIndex;
    
    // Update visual
    const questionDiv = document.querySelector(`.quiz-question-container[data-index="${questionIndex}"]`);
    questionDiv.querySelectorAll('.quiz-answer').forEach((btn, index) => {
        btn.classList.remove('selected');
        if (index === answerIndex) {
            btn.classList.add('selected');
        }
    });
}

function nextQuestion() {
    if (state.currentQuizQuestion < quizQuestions.length - 1) {
        state.currentQuizQuestion++;
        updateQuizDisplay();
    } else {
        showQuizResults();
    }
}

function prevQuestion() {
    if (state.currentQuizQuestion > 0) {
        state.currentQuizQuestion--;
        updateQuizDisplay();
    }
}

function updateQuizDisplay() {
    document.querySelectorAll('.quiz-question-container').forEach((div, index) => {
        div.classList.remove('active');
        if (index === state.currentQuizQuestion) {
            div.classList.add('active');
        }
    });
    
    updateQuizProgress();
    
    // Update buttons
    document.getElementById('quizPrevBtn').disabled = state.currentQuizQuestion === 0;
    
    const nextBtn = document.getElementById('quizNextBtn');
    if (state.currentQuizQuestion === quizQuestions.length - 1) {
        nextBtn.innerHTML = 'Terminer <i class="fas fa-check"></i>';
    } else {
        nextBtn.innerHTML = 'Suivant <i class="fas fa-arrow-right"></i>';
    }
}

function updateQuizProgress() {
    const progress = ((state.currentQuizQuestion + 1) / quizQuestions.length) * 100;
    document.getElementById('quizProgressBar').style.setProperty('--progress', `${progress}%`);
    document.getElementById('quizProgressText').textContent = `Question ${state.currentQuizQuestion + 1}/${quizQuestions.length}`;
}

function showQuizResults() {
    document.getElementById('quizContainer').style.display = 'none';
    document.getElementById('quizResults').style.display = 'block';
    
    let correct = 0;
    const detailsHtml = [];
    
    quizQuestions.forEach((q, index) => {
        const userAnswer = state.quizAnswers[index];
        const isCorrect = userAnswer === q.correct;
        if (isCorrect) correct++;
        
        detailsHtml.push(`
            <div class="result-item ${isCorrect ? 'correct' : 'incorrect'}">
                <i class="fas fa-${isCorrect ? 'check-circle' : 'times-circle'}"></i>
                <span>${index + 1}. ${q.question}</span>
            </div>
        `);
    });
    
    document.querySelector('.score-value').textContent = correct;
    document.getElementById('resultsDetails').innerHTML = detailsHtml.join('');
    
    let message = '';
    if (correct === quizQuestions.length) {
        message = '🎉 Parfait ! Vous maîtrisez le sujet !';
    } else if (correct >= quizQuestions.length * 0.8) {
        message = '👏 Excellent travail !';
    } else if (correct >= quizQuestions.length * 0.6) {
        message = '👍 Bon travail, continuez !';
    } else {
        message = '📚 Revoyez le cours et réessayez !';
    }
    document.getElementById('resultsMessage').textContent = message;
    
    // Mark quiz as completed
    if (!state.completedSections.includes('quiz')) {
        state.completedSections.push('quiz');
        updateProgress();
    }
}

function restartQuiz() {
    state.quizAnswers = {};
    state.currentQuizQuestion = 0;
    
    document.getElementById('quizContainer').style.display = 'block';
    document.getElementById('quizResults').style.display = 'none';
    
    renderQuizQuestions();
    updateQuizDisplay();
}

// ========================================
// Toast Notification
// ========================================
function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// ========================================
// Modal Functions
// ========================================
function showTypeDetails(type) {
    const details = {
        packet: {
            title: 'Pare-feu à filtrage de paquets',
            content: `
                <p>Le filtrage de paquets est la forme la plus basique de pare-feu. Il examine les en-têtes des paquets IP pour prendre des décisions.</p>
                <h4>Critères de filtrage :</h4>
                <ul>
                    <li>Adresse IP source et destination</li>
                    <li>Ports source et destination</li>
                    <li>Protocole (TCP, UDP, ICMP)</li>
                </ul>
                <h4>Avantages :</h4>
                <ul>
                    <li>Très rapide (traitement minimal)</li>
                    <li>Faible consommation de ressources</li>
                    <li>Simple à configurer</li>
                </ul>
                <h4>Inconvénients :</h4>
                <ul>
                    <li>Ne peut pas examiner le contenu des paquets</li>
                    <li>Vulnérable aux attaques de fragmentation</li>
                    <li>Pas de suivi des connexions</li>
                </ul>
            `
        },
        stateful: {
            title: 'Pare-feu à état (Stateful)',
            content: `
                <p>Le pare-feu à état maintient une table d'état des connexions actives, permettant un contrôle plus intelligent du trafic.</p>
                <h4>Fonctionnement :</h4>
                <ul>
                    <li>Suit chaque connexion du début à la fin</li>
                    <li>Autorise automatiquement les réponses légitimes</li>
                    <li>Détecte les paquets non sollicités</li>
                </ul>
                <h4>Avantages :</h4>
                <ul>
                    <li>Plus sécurisé que le filtrage de paquets</li>
                    <li>Gestion automatique des connexions établies</li>
                    <li>Détection des attaques TCP</li>
                </ul>
                <h4>Exemple :</h4>
                <p>Le pare-feu Windows Defender est un pare-feu à état.</p>
            `
        },
        application: {
            title: 'Pare-feu applicatif (Layer 7)',
            content: `
                <p>Le pare-feu applicatif inspecte le contenu réel des paquets au niveau de la couche application du modèle OSI.</p>
                <h4>Capacités :</h4>
                <ul>
                    <li>Inspection approfondie des paquets (DPI)</li>
                    <li>Détection des malwares dans le trafic</li>
                    <li>Filtrage par URL et contenu</li>
                    <li>Contrôle des applications</li>
                </ul>
                <h4>Exemples d'utilisation :</h4>
                <ul>
                    <li>Bloquer certaines requêtes HTTP spécifiques</li>
                    <li>Filtrer les commandes FTP dangereuses</li>
                    <li>Détecter les injections SQL</li>
                </ul>
            `
        },
        ngfw: {
            title: 'Pare-feu nouvelle génération (NGFW)',
            content: `
                <p>Les NGFW combinent toutes les fonctionnalités précédentes avec des capacités avancées de sécurité.</p>
                <h4>Fonctionnalités :</h4>
                <ul>
                    <li>Toutes les fonctions des pare-feux traditionnels</li>
                    <li>Système de détection d'intrusion (IDS)</li>
                    <li>Système de prévention d'intrusion (IPS)</li>
                    <li>Contrôle des applications</li>
                    <li>Inspection SSL/TLS</li>
                    <li>Intégration avec des bases de menaces</li>
                </ul>
                <h4>Exemples de solutions :</h4>
                <ul>
                    <li>Palo Alto Networks</li>
                    <li>Fortinet FortiGate</li>
                    <li>Cisco Firepower</li>
                    <li>Check Point</li>
                </ul>
            `
        }
    };
    
    const detail = details[type];
    modalBody.innerHTML = `<h2>${detail.title}</h2>${detail.content}`;
    modal.classList.add('show');
}

function closeModal() {
    modal.classList.remove('show');
}

// Close modal on outside click
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

// Close modal on escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// ========================================
// Keyboard Navigation
// ========================================
document.addEventListener('keydown', (e) => {
    // Arrow navigation for quiz
    if (state.currentSection === 'quiz') {
        if (e.key === 'ArrowRight') {
            nextQuestion();
        } else if (e.key === 'ArrowLeft') {
            prevQuestion();
        }
    }
});
