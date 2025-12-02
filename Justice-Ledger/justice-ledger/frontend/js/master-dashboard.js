/**
 * JUSTICELEDGER OS - Master Dashboard JavaScript
 * Complete real-time monitoring and control system
 */

// Global Variables
let socket;
let updateInterval;
let systemStats = {
    activeCases: 1834,
    blockchainTxs: 89456,
    evidenceTokens: 3247,
    avgProcessingTime: 2.4
};

// All 20 Modules Configuration
const modules = [
    {
        id: 1,
        name: "Tokenized Court Evidence System",
        shortName: "EviChain",
        icon: "fas fa-link",
        description: "Immutable evidence tracking with blockchain",
        department: "Evidence",
        status: "active",
        features: ["Timestamped evidence", "Chain-of-custody", "Hash-based proof", "Video/image locking", "Court admissibility", "Access control"],
        metrics: { active: 3247, pending: 23, completed: 892 }
    },
    {
        id: 2,
        name: "Police FIR & Case Tokenization",
        shortName: "FIR Token",
        icon: "fas fa-shield-alt",
        description: "Digital FIR creation and blockchain tokenization",
        department: "Police",
        status: "active",
        features: ["FIR → Blockchain Token", "Immutable edits tracking", "Digital signatures", "AI classification", "Case ID linking"],
        metrics: { active: 1834, pending: 45, completed: 1234 }
    },
    {
        id: 3,
        name: "Crime Scene Token Module",
        shortName: "CrimeScene",
        icon: "fas fa-map-marker-alt",
        description: "GPS and timestamp sealing of crime scenes",
        department: "Police",
        status: "active",
        features: ["GPS + timestamp sealing", "Photo/video tokenization", "Officer verification", "Immutable logs"],
        metrics: { active: 156, pending: 8, completed: 445 }
    },
    {
        id: 4,
        name: "Forensic Lab Token Module",
        shortName: "Forensic",
        icon: "fas fa-vial",
        description: "Scientific evidence analysis and tracking",
        department: "Forensics",
        status: "active",
        features: ["Sample tokenization", "Movement tracking", "Result linking", "Anti-tampering audit"],
        metrics: { active: 892, pending: 156, completed: 2341 }
    },
    {
        id: 5,
        name: "Police Investigation Ledger",
        shortName: "Investigation",
        icon: "fas fa-search",
        description: "Investigation activity and witness management",
        department: "Police",
        status: "active",
        features: ["IO activity logs", "Query call logs", "Evidence linking", "Digital statements", "AI timeline"],
        metrics: { active: 1456, pending: 89, completed: 987 }
    },
    {
        id: 6,
        name: "Court Proceedings Ledger",
        shortName: "Proceedings",
        icon: "fas fa-gavel",
        description: "Hearing logs and judicial proceedings",
        department: "Court",
        status: "active",
        features: ["Hearing logs", "Judge notes", "Lawyer submissions", "Auto-calendar", "Adjournment tracking"],
        metrics: { active: 2341, pending: 234, completed: 1567 }
    },
    {
        id: 7,
        name: "Lawyer Access Portal",
        shortName: "Lawyer",
        icon: "fas fa-briefcase",
        description: "Secure lawyer access and document exchange",
        department: "Legal",
        status: "active",
        features: ["Case file viewer", "Evidence requests", "Secure exchange", "e-Filing", "Blockchain proof"],
        metrics: { active: 892, pending: 67, completed: 445 }
    },
    {
        id: 8,
        name: "Judicial Order Tokenization",
        shortName: "Judicial",
        icon: "fas fa-certificate",
        description: "Digital court orders and judgements",
        department: "Court",
        status: "active",
        features: ["Judgement sealing", "Blockchain notarization", "Auto-delivery", "Appeal linkage"],
        metrics: { active: 567, pending: 34, completed: 892 }
    },
    {
        id: 9,
        name: "Digital Warrant System",
        shortName: "Warrants",
        icon: "fas fa-file-alt",
        description: "Digital warrants and compliance tracking",
        department: "Court",
        status: "active",
        features: ["Arrest warrants", "Search warrants", "Witness summons", "Digital signatures", "Auto-expiry"],
        metrics: { active: 234, pending: 12, completed: 156 }
    },
    {
        id: 10,
        name: "Prison Transfer Ledger",
        shortName: "Prison",
        icon: "fas fa-building",
        description: "Prisoner management and transfer tracking",
        department: "Prison",
        status: "active",
        features: ["Prisoner tokenization", "Transfer management", "Medical logs", "Release verification"],
        metrics: { active: 1234, pending: 45, completed: 567 }
    },
    {
        id: 11,
        name: "Citizen Crime Portal",
        shortName: "Citizen",
        icon: "fas fa-users",
        description: "Online complaint and citizen engagement",
        department: "Public",
        status: "active",
        features: ["Online FIR", "Complaint tracking", "Anonymous tips", "Evidence upload", "Chat system"],
        metrics: { active: 2891, pending: 234, completed: 1789 }
    },
    {
        id: 12,
        name: "Criminal Identity Ledger",
        shortName: "Identity",
        icon: "fas fa-fingerprint",
        description: "Criminal identity and biometric tracking",
        department: "Police",
        status: "active",
        features: ["Fingerprint scanning", "Facial profiles", "Criminal history", "Identity verification", "Duplicate prevention"],
        metrics: { active: 15678, pending: 123, completed: 8934 }
    },
    {
        id: 13,
        name: "Digital IPC/CrPC Engine",
        shortName: "Law Engine",
        icon: "fas fa-balance-scale",
        description: "AI-powered legal recommendations",
        department: "System",
        status: "active",
        features: ["AI recommendations", "Section mapping", "Bail eligibility", "Penalty prediction"],
        metrics: { active: 2341, pending: 156, completed: 1789 }
    },
    {
        id: 14,
        name: "Fraud & Quantum Fraud Detection",
        shortName: "FraudGuard",
        icon: "fas fa-shield-check",
        description: "Advanced fraud detection and prevention",
        department: "System",
        status: "active",
        features: ["Anomaly detection", "Pattern matching", "Risk scoring", "Cross-border intelligence"],
        metrics: { active: 45, pending: 8, completed: 123 }
    },
    {
        id: 15,
        name: "National Evidence Exchange (NEX)",
        shortName: "NEX",
        icon: "fas fa-exchange-alt",
        description: "Cross-state evidence sharing",
        department: "System",
        status: "active",
        features: ["State-to-state requests", "Cross-border cases", "Blockchain proof", "Agency APIs"],
        metrics: { active: 123, pending: 23, completed: 89 }
    },
    {
        id: 16,
        name: "Judicial AI Copilot",
        shortName: "AI Copilot",
        icon: "fas fa-brain",
        description: "AI assistance for judges and lawyers",
        department: "System",
        status: "active",
        features: ["FIR summaries", "Evidence synthesis", "Judge briefing", "Lawyer preparation"],
        metrics: { active: 1567, pending: 234, completed: 892 }
    },
    {
        id: 17,
        name: "Court Scheduling & AI Traffic",
        shortName: "Scheduler",
        icon: "fas fa-calendar-alt",
        description: "AI-powered court scheduling system",
        department: "Court",
        status: "active",
        features: ["Load balancing", "Case analysis", "Priority handling", "Delay prediction"],
        metrics: { active: 3421, pending: 456, completed: 2134 }
    },
    {
        id: 18,
        name: "E-Discovery & Document Intelligence",
        shortName: "E-Discovery",
        icon: "fas fa-robot",
        description: "AI-powered document processing",
        department: "System",
        status: "active",
        features: ["Auto-scan 1000+ pages", "AI classification", "Duplicate detection", "Relevance scoring"],
        metrics: { active: 5678, pending: 345, completed: 3456 }
    },
    {
        id: 19,
        name: "Integrity & Anti-Corruption Watch",
        shortName: "Integrity",
        icon: "fas fa-eye",
        description: "Corruption detection and monitoring",
        department: "System",
        status: "active",
        features: ["Delay patterns", "Behavior analysis", "Corruption alerts", "Complaint blockchain"],
        metrics: { active: 23, pending: 5, completed: 67 }
    },
    {
        id: 20,
        name: "National Justice Analytics Dashboard",
        shortName: "Analytics",
        icon: "fas fa-chart-line",
        description: "Comprehensive justice system analytics",
        department: "System",
        status: "active",
        features: ["Crime heatmaps", "Disposal rates", "Judge KPIs", "Predictive policing"],
        metrics: { active: 156, pending: 12, completed: 89 }
    }
];

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 JUSTICELEDGER Master Dashboard Initializing...');
    
    initializeSocketConnection();
    renderModules();
    initializeEventListeners();
    startRealTimeUpdates();
    loadSystemStatistics();
    
    console.log('✅ JUSTICELEDGER Master Dashboard Ready');
});

// Initialize WebSocket Connection
function initializeSocketConnection() {
    try {
        socket = io();
        
        socket.on('connect', function() {
            console.log('🔗 WebSocket connected');
            updateSystemStatus('blockchainStatus', true);
        });
        
        socket.on('disconnect', function() {
            console.log('🔌 WebSocket disconnected');
            updateSystemStatus('blockchainStatus', false);
        });
        
        socket.on('systemUpdate', function(data) {
            handleSystemUpdate(data);
        });
        
        socket.on('moduleUpdate', function(data) {
            handleModuleUpdate(data);
        });
        
        socket.on('blockchainTx', function(data) {
            updateBlockchainStats(data);
        });
        
    } catch (error) {
        console.error('❌ WebSocket initialization failed:', error);
    }
}

// Render All Modules
function renderModules() {
    const modulesGrid = document.getElementById('modulesGrid');
    
    if (!modulesGrid) return;
    
    modulesGrid.innerHTML = '';
    
    modules.forEach(module => {
        const moduleCard = createModuleCard(module);
        modulesGrid.appendChild(moduleCard);
    });
    
    // Add fade-in animation
    setTimeout(() => {
        modulesGrid.classList.add('fade-in');
    }, 100);
}

// Create Module Card
function createModuleCard(module) {
    const card = document.createElement('div');
    card.className = 'module-card';
    card.dataset.moduleId = module.id;
    
    card.innerHTML = `
        <div class="module-header">
            <div class="module-icon">
                <i class="${module.icon}"></i>
            </div>
            <div class="module-info">
                <h3>${module.name}</h3>
                <p>${module.description}</p>
            </div>
        </div>
        
        <div class="module-status">
            <div class="status-indicator ${module.status === 'active' ? 'active' : ''}"></div>
            <span>${module.status === 'active' ? 'Online' : 'Offline'}</span>
        </div>
        
        <div class="module-metrics">
            <div class="metric">
                <span class="metric-value">${module.metrics.active}</span>
                <span class="metric-label">Active</span>
            </div>
            <div class="metric">
                <span class="metric-value">${module.metrics.pending}</span>
                <span class="metric-label">Pending</span>
            </div>
        </div>
        
        <div class="module-features">
            ${module.features.slice(0, 3).map(feature => 
                `<span class="feature-tag">${feature}</span>`
            ).join('')}
            ${module.features.length > 3 ? `<span class="feature-tag">+${module.features.length - 3} more</span>` : ''}
        </div>
    `;
    
    // Add click event
    card.addEventListener('click', () => {
        openModuleDetails(module);
    });
    
    return card;
}

// Open Module Details
function openModuleDetails(module) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2><i class="${module.icon}"></i> ${module.name}</h2>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <p class="module-description">${module.description}</p>
                
                <div class="module-stats">
                    <div class="stat">
                        <span class="stat-label">Department:</span>
                        <span class="stat-value">${module.department}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Status:</span>
                        <span class="stat-value">${module.status === 'active' ? 'Online' : 'Offline'}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Active Cases:</span>
                        <span class="stat-value">${module.metrics.active}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Pending:</span>
                        <span class="stat-value">${module.metrics.pending}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Completed:</span>
                        <span class="stat-value">${module.metrics.completed}</span>
                    </div>
                </div>
                
                <div class="features-list">
                    <h4>Key Features:</h4>
                    <ul>
                        ${module.features.map(feature => `<li>${feature}</li>`).join('')}
                    </ul>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-primary" onclick="launchModule('${module.shortName}')">
                    Launch Module
                </button>
                <button class="btn btn-secondary" onclick="viewModuleAnalytics(${module.id})">
                    View Analytics
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Initialize Event Listeners
function initializeEventListeners() {
    // Module card interactions
    document.addEventListener('click', function(e) {
        if (e.target.closest('.module-card')) {
            const card = e.target.closest('.module-card');
            const moduleId = parseInt(card.dataset.moduleId);
            const module = modules.find(m => m.id === moduleId);
            if (module) {
                openModuleDetails(module);
            }
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // F1: Refresh data
        if (e.key === 'F1') {
            e.preventDefault();
            refreshDashboard();
        }
        
        // F2: Toggle auto-refresh
        if (e.key === 'F2') {
            e.preventDefault();
            toggleAutoRefresh();
        }
        
        // Escape: Close modals
        if (e.key === 'Escape') {
            const modals = document.querySelectorAll('.modal-overlay');
            modals.forEach(modal => modal.remove());
        }
    });
}

// Start Real-time Updates
function startRealTimeUpdates() {
    updateInterval = setInterval(() => {
        updateSystemStatistics();
        updateModuleMetrics();
        updateIntegrationStatus();
    }, 5000); // Update every 5 seconds
    
    console.log('⏰ Real-time updates started (5-second interval)');
}

// Load System Statistics
async function loadSystemStatistics() {
    try {
        // Simulate API call
        const response = await fetch('/api/v1/system/statistics');
        const data = await response.json();
        
        updateStatisticsDisplay(data);
        
    } catch (error) {
        console.error('Failed to load system statistics:', error);
        // Use simulated data
        updateStatisticsDisplay(systemStats);
    }
}

// Update System Statistics
function updateSystemStatistics() {
    // Simulate real-time updates
    systemStats.activeCases += Math.floor(Math.random() * 3);
    systemStats.blockchainTxs += Math.floor(Math.random() * 10) + 5;
    systemStats.evidenceTokens += Math.floor(Math.random() * 2);
    
    if (systemStats.avgProcessingTime > 0.1) {
        systemStats.avgProcessingTime -= Math.random() * 0.01;
    }
    
    updateStatisticsDisplay(systemStats);
}

// Update Statistics Display
function updateStatisticsDisplay(stats) {
    const activeCasesEl = document.getElementById('activeCases');
    const blockchainTxsEl = document.getElementById('blockchainTxs');
    const evidenceTokensEl = document.getElementById('evidenceTokens');
    const avgProcessingTimeEl = document.getElementById('avgProcessingTime');
    
    if (activeCasesEl) activeCasesEl.textContent = stats.activeCases.toLocaleString();
    if (blockchainTxsEl) blockchainTxsEl.textContent = stats.blockchainTxs.toLocaleString();
    if (evidenceTokensEl) evidenceTokensEl.textContent = stats.evidenceTokens.toLocaleString();
    if (avgProcessingTimeEl) avgProcessingTimeEl.textContent = stats.avgProcessingTime.toFixed(1);
    
    // Update change indicators
    const casesChangeEl = document.getElementById('casesChange');
    const txsChangeEl = document.getElementById('txsChange');
    const evidenceChangeEl = document.getElementById('evidenceChange');
    
    if (casesChangeEl) casesChangeEl.textContent = `+${Math.floor(Math.random() * 10)} today`;
    if (txsChangeEl) txsChangeEl.textContent = `+${Math.floor(Math.random() * 50)} today`;
    if (evidenceChangeEl) evidenceChangeEl.textContent = `+${Math.floor(Math.random() * 20)} today`;
}

// Update Module Metrics
function updateModuleMetrics() {
    modules.forEach(module => {
        // Simulate metric changes
        const change = Math.floor(Math.random() * 3) - 1; // -1, 0, or 1
        module.metrics.active += change;
        module.metrics.pending += Math.floor(Math.random() * 2);
        module.metrics.completed += Math.floor(Math.random() * 5);
        
        // Update display
        const moduleCard = document.querySelector(`[data-module-id="${module.id}"]`);
        if (moduleCard) {
            const activeValue = moduleCard.querySelector('.metric-value');
            if (activeValue) {
                activeValue.textContent = Math.max(0, module.metrics.active);
            }
        }
    });
}

// Update Integration Status
function updateIntegrationStatus() {
    const integrationNodes = document.querySelectorAll('.integration-node');
    
    integrationNodes.forEach(node => {
        const module = node.dataset.module;
        const metrics = generateModuleMetrics(module);
        
        // Update metrics display
        Object.keys(metrics).forEach(key => {
            const element = node.querySelector(`#${key}`);
            if (element) {
                element.textContent = metrics[key];
            }
        });
    });
}

// Generate Module Metrics
function generateModuleMetrics(moduleType) {
    const metrics = {
        // Police
        activeFIRs: Math.floor(Math.random() * 2000) + 1000,
        pendingCases: Math.floor(Math.random() * 100) + 50,
        
        // Court
        pendingHearings: Math.floor(Math.random() * 500) + 200,
        judgements: Math.floor(Math.random() * 100) + 50,
        
        // Forensic
        pendingTests: Math.floor(Math.random() * 300) + 100,
        completedTests: Math.floor(Math.random() * 1000) + 500,
        
        // Prison
        currentInmates: Math.floor(Math.random() * 2000) + 500,
        pendingTransfers: Math.floor(Math.random() * 50) + 10,
        
        // AI
        aiQueries: Math.floor(Math.random() * 10000) + 5000,
        aiAccuracy: `${(98 + Math.random() * 2).toFixed(1)}%`,
        
        // Blockchain
        networkPeers: 4,
        totalBlocks: Math.floor(Math.random() * 100000) + 50000
    };
    
    return metrics;
}

// Handle System Updates
function handleSystemUpdate(data) {
    console.log('📊 System update received:', data);
    
    switch (data.type) {
        case 'blockchain_status':
            updateSystemStatus('blockchainStatus', data.connected);
            break;
            
        case 'ai_status':
            updateSystemStatus('aiStatus', data.connected);
            break;
            
        case 'api_status':
            updateSystemStatus('apiStatus', data.connected);
            break;
            
        default:
            console.log('Unknown system update:', data.type);
    }
}

// Update System Status
function updateSystemStatus(elementId, isConnected) {
    const element = document.getElementById(elementId);
    if (element) {
        element.className = `status-indicator ${isConnected ? 'active' : ''}`;
    }
}

// Handle Module Updates
function handleModuleUpdate(data) {
    console.log('🔄 Module update received:', data);
    
    // Update specific module metrics
    const module = modules.find(m => m.id === data.moduleId);
    if (module) {
        module.metrics = { ...module.metrics, ...data.metrics };
        
        // Update UI if module card exists
        const moduleCard = document.querySelector(`[data-module-id="${module.id}"]`);
        if (moduleCard) {
            const activeValue = moduleCard.querySelector('.metric-value');
            if (activeValue) {
                activeValue.textContent = module.metrics.active;
            }
        }
    }
}

// Update Blockchain Stats
function updateBlockchainStats(data) {
    console.log('🔗 Blockchain transaction:', data);
    
    // Increment blockchain transaction count
    systemStats.blockchainTxs++;
    
    // Update display
    const blockchainTxsEl = document.getElementById('blockchainTxs');
    if (blockchainTxsEl) {
        blockchainTxsEl.textContent = systemStats.blockchainTxs.toLocaleString();
    }
    
    // Show notification
    showNotification(`Blockchain transaction recorded: ${data.txType}`, 'success');
}

// Show Notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 5000);
}

// Launch Module (placeholder)
function launchModule(moduleName) {
    showNotification(`Launching ${moduleName} module...`, 'success');
    
    // In production, this would redirect to specific module URL
    console.log(`🚀 Launching module: ${moduleName}`);
}

// View Module Analytics
function viewModuleAnalytics(moduleId) {
    const module = modules.find(m => m.id === moduleId);
    showNotification(`Analytics for ${module.name} - Coming soon!`, 'info');
}

// Refresh Dashboard
function refreshDashboard() {
    showNotification('Refreshing dashboard data...', 'info');
    
    // Reload system statistics
    loadSystemStatistics();
    
    // Update module metrics
    updateModuleMetrics();
    
    console.log('🔄 Dashboard refreshed');
}

// Toggle Auto-refresh
function toggleAutoRefresh() {
    if (updateInterval) {
        clearInterval(updateInterval);
        updateInterval = null;
        showNotification('Auto-refresh disabled', 'warning');
        console.log('⏸️ Auto-refresh disabled');
    } else {
        startRealTimeUpdates();
        showNotification('Auto-refresh enabled', 'success');
        console.log('▶️ Auto-refresh enabled');
    }
}

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (updateInterval) {
        clearInterval(updateInterval);
    }
    
    if (socket) {
        socket.disconnect();
    }
});

console.log('🎯 JUSTICELEDGER Master Dashboard Script Loaded');
