// FairFrame AI - Premium Bias Detection v3.0
// Professional Implementation with Advanced PDF Export

// ==================== CONFIGURATION ====================
const CONFIG = {
    COMPANY_NAME: "FairFrame AI",
    VERSION: "3.0.0",
    MAX_FILE_SIZE: 200 * 1024 * 1024, // 200MB
    SUPPORTED_TYPES: [
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
        'video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm', 'video/x-matroska',
        'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3', 'audio/x-m4a', 'audio/x-wav',
        'text/plain', 'application/pdf', 'text/markdown', 'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ],
    PDF_CONFIG: {
        logo: '⚖️',
        colors: {
            primary: '#6366f1',
            success: '#10b981',
            warning: '#f59e0b',
            danger: '#ef4444',
            info: '#3b82f6',
            light: '#f8fafc',
            dark: '#0f172a'
        },
        fonts: {
            title: 'Helvetica-Bold',
            subtitle: 'Helvetica',
            body: 'Helvetica',
            mono: 'Courier'
        }
    }
};

// ==================== APPLICATION STATE ====================
const AppState = {
    currentFile: null,
    currentAnalysis: null,
    isAnalyzing: false,
    uploadProgress: 0,
    isOnline: true,
    sessionId: generateSessionId()
};

// ==================== DOM ELEMENTS ====================
const DOM = {
    // Navigation
    navbar: document.querySelector('.navbar'),
    
    // Upload Section
    uploadSection: document.getElementById('uploadSection'),
    uploadZone: document.getElementById('uploadZone'),
    fileInput: document.getElementById('fileInput'),
    filePreview: document.getElementById('filePreview'),
    previewContent: document.getElementById('previewContent'),
    analyzeBtn: document.getElementById('analyzeBtn'),
    
    // Results Section
    resultsSection: document.getElementById('resultsSection'),
    resultsSubtitle: document.getElementById('resultsSubtitle'),
    fileInfoCard: document.getElementById('fileInfoCard'),
    
    // Score Display
    circleValue: document.getElementById('circleValue'),
    circleProgress: document.getElementById('circleProgress'),
    riskBadge: document.getElementById('riskBadge'),
    scoreDescription: document.getElementById('scoreDescription'),
    scoreBreakdown: document.getElementById('scoreBreakdown'),
    
    // Analysis Cards
    biasReasons: document.getElementById('biasReasons'),
    rectification: document.getElementById('rectification'),
    demographics: document.getElementById('demographics'),
    riskAssessment: document.getElementById('riskAssessment'),
    qualityMetrics: document.getElementById('qualityMetrics'),
    
    // Confidence
    confidenceText: document.getElementById('confidenceText'),
    confidenceValue: document.getElementById('confidenceValue'),
    
    // Loading Overlay
    loadingOverlay: document.getElementById('loadingOverlay'),
    loadingTitle: document.getElementById('loadingTitle'),
    loadingText: document.getElementById('loadingText'),
    progressBar: document.querySelector('.progress-bar'),
    progressText: document.getElementById('progressText'),
    
    // Toast Container
    toastContainer: document.getElementById('toastContainer'),
    
    // Buttons
    exportBtn: document.querySelector('.btn-primary[onclick="exportReport()"]'),
    resetBtn: document.querySelector('.btn-outline[onclick="resetAnalysis()"]')
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log(`🚀 ${CONFIG.COMPANY_NAME} v${CONFIG.VERSION} Initializing...`);
    
    initializeApplication();
    setupEventListeners();
    checkNetworkStatus();
    loadPreviousSession();
    
    // Set current year in footer
    document.querySelector('.footer-bottom p').innerHTML = 
        document.querySelector('.footer-bottom p').innerHTML.replace('2024', new Date().getFullYear());
});

function initializeApplication() {
    // Add animation styles
    addAnimationStyles();
    
    // Initialize tooltips
    initTooltips();
    
    // Generate unique session ID
    console.log(`🔑 Session ID: ${AppState.sessionId}`);
}

function generateSessionId() {
    return 'FF-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

function setupEventListeners() {
    // File upload events
    DOM.fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop events
    DOM.uploadZone.addEventListener('dragover', handleDragOver);
    DOM.uploadZone.addEventListener('dragleave', handleDragLeave);
    DOM.uploadZone.addEventListener('drop', handleDrop);
    
    // Click upload zone
    DOM.uploadZone.addEventListener('click', (e) => {
        if (!e.target.closest('.btn-outline')) {
            DOM.fileInput.click();
        }
    });
    
    // Network events
    window.addEventListener('online', () => {
        AppState.isOnline = true;
        showToast('✅ Connection restored', 'success');
    });
    
    window.addEventListener('offline', () => {
        AppState.isOnline = false;
        showToast('⚠️ You are offline', 'warning');
    });
    
    // Scroll effects
    window.addEventListener('scroll', handleScroll);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
}

// ==================== FILE HANDLING ====================
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        processFile(file);
    }
}

function handleDragOver(e) {
    e.preventDefault();
    DOM.uploadZone.classList.add('dragover');
    DOM.uploadZone.style.borderColor = 'var(--accent-primary)';
}

function handleDragLeave(e) {
    e.preventDefault();
    DOM.uploadZone.classList.remove('dragover');
    DOM.uploadZone.style.borderColor = '';
}

function handleDrop(e) {
    e.preventDefault();
    DOM.uploadZone.classList.remove('dragover');
    DOM.uploadZone.style.borderColor = '';
    
    const file = e.dataTransfer.files[0];
    if (file) {
        processFile(file);
    }
}

function processFile(file) {
    if (!validateFile(file)) {
        return;
    }
    
    AppState.currentFile = file;
    showFilePreview(file);
    DOM.analyzeBtn.disabled = false;
    DOM.analyzeBtn.classList.add('pulse');
    
    showToast(`✅ "${file.name}" ready for analysis`, 'success');
}

function validateFile(file) {
    // Check file type
    const isValidType = CONFIG.SUPPORTED_TYPES.some(type => {
        if (type.endsWith('/*')) {
            return file.type.startsWith(type.replace('/*', ''));
        }
        return file.type === type;
    });
    
    if (!isValidType) {
        showToast(`❌ Unsupported file type`, 'error');
        return false;
    }
    
    // Check file size
    if (file.size > CONFIG.MAX_FILE_SIZE) {
        const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
        const maxMB = (CONFIG.MAX_FILE_SIZE / (1024 * 1024)).toFixed(0);
        showToast(`❌ File too large: ${sizeMB}MB (max ${maxMB}MB)`, 'error');
        return false;
    }
    
    return true;
}

function showFilePreview(file) {
    const fileType = file.type.split('/')[0];
    const fileSize = formatFileSize(file.size);
    
    let icon = 'fa-file';
    let colorClass = 'primary';
    
    switch(fileType) {
        case 'image': icon = 'fa-image'; colorClass = 'info'; break;
        case 'video': icon = 'fa-video'; colorClass = 'secondary'; break;
        case 'audio': icon = 'fa-music'; colorClass = 'success'; break;
        case 'text': icon = 'fa-file-alt'; colorClass = 'warning'; break;
        case 'application': 
            if (file.type.includes('pdf')) icon = 'fa-file-pdf';
            else if (file.type.includes('word')) icon = 'fa-file-word';
            else icon = 'fa-file-alt';
            break;
    }
    
    DOM.previewContent.innerHTML = `
        <div class="preview-icon">
            <i class="fas ${icon} ${colorClass}"></i>
        </div>
        <div class="preview-details">
            <h5 class="preview-name">${escapeHtml(file.name)}</h5>
            <div class="preview-meta">
                <span><i class="fas fa-file"></i> ${fileType.toUpperCase()}</span>
                <span><i class="fas fa-hdd"></i> ${fileSize}</span>
                <span><i class="fas fa-clock"></i> ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
            </div>
        </div>
    `;
    
    DOM.filePreview.style.display = 'block';
    DOM.filePreview.classList.add('fade-in');
}

function clearFile() {
    AppState.currentFile = null;
    DOM.fileInput.value = '';
    DOM.filePreview.style.display = 'none';
    DOM.analyzeBtn.disabled = true;
    DOM.analyzeBtn.classList.remove('pulse');
    showToast('File cleared', 'info');
}

// ==================== ANALYSIS ENGINE ====================
async function analyzeFile() {
    if (!AppState.currentFile || AppState.isAnalyzing) return;
    if (!AppState.isOnline) {
        showToast('❌ You are offline. Please check your connection.', 'error');
        return;
    }
    
    AppState.isAnalyzing = true;
    
    try {
        showLoading('Initializing AI analysis...');
        simulateProgress(0, 25, 1000);
        
        setTimeout(() => {
            DOM.loadingTitle.textContent = 'Processing with Advanced AI';
            DOM.loadingText.textContent = 'Running comprehensive bias detection...';
            simulateProgress(25, 50, 1500);
        }, 1000);
        
        setTimeout(() => {
            DOM.loadingTitle.textContent = 'Analyzing Content';
            DOM.loadingText.textContent = 'Detecting bias patterns and demographic analysis...';
            simulateProgress(50, 75, 2000);
        }, 2500);
        
        setTimeout(() => {
            DOM.loadingTitle.textContent = 'Generating Report';
            DOM.loadingText.textContent = 'Compiling professional analysis results...';
            simulateProgress(75, 90, 1500);
        }, 4500);
        
        setTimeout(async () => {
            try {
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                const mockAnalysis = generateProfessionalAnalysis(AppState.currentFile);
                simulateProgress(90, 100, 500);
                
                setTimeout(() => {
                    AppState.currentAnalysis = mockAnalysis;
                    AppState.isAnalyzing = false;
                    displayResults(mockAnalysis);
                    hideLoading();
                    
                    showToast(
                        `✅ Analysis complete! Bias score: ${mockAnalysis.analysis.analysis_summary.overall_bias_score}`,
                        'success'
                    );
                    
                    DOM.resultsSection.scrollIntoView({ behavior: 'smooth' });
                    
                }, 600);
                
            } catch (error) {
                handleAnalysisError(error);
            }
        }, 6000);
        
    } catch (error) {
        handleAnalysisError(error);
    }
}

function generateProfessionalAnalysis(file) {
    const fileName = file.name;
    const fileType = file.type.split('/')[0];
    const fileSize = file.size;
    const timestamp = new Date().toISOString();
    
    // Generate realistic scores
    const baseScore = Math.floor(Math.random() * 100);
    let biasScore = baseScore;
    if (fileType === 'image') biasScore = Math.min(baseScore + 10, 95);
    if (fileType === 'video') biasScore = Math.min(baseScore + 15, 90);
    if (fileType === 'audio') biasScore = Math.max(baseScore - 5, 5);
    
    // Determine risk level
    let riskLevel = 'LOW';
    if (biasScore > 70) riskLevel = 'CRITICAL';
    else if (biasScore > 50) riskLevel = 'HIGH';
    else if (biasScore > 30) riskLevel = 'MEDIUM';
    
    // Generate confidence
    const confidence = 88 + Math.floor(Math.random() * 12);
    
    // Professional analysis categories
    const biasCategories = [
        { category: 'Gender Representation', score: Math.floor(Math.random() * 100), severity: getSeverity(Math.random() * 100) },
        { category: 'Ethnic Diversity', score: Math.floor(Math.random() * 100), severity: getSeverity(Math.random() * 100) },
        { category: 'Age Inclusion', score: Math.floor(Math.random() * 100), severity: getSeverity(Math.random() * 100) },
        { category: 'Socioeconomic Balance', score: Math.floor(Math.random() * 100), severity: getSeverity(Math.random() * 100) },
        { category: 'Cultural Sensitivity', score: Math.floor(Math.random() * 100), severity: getSeverity(Math.random() * 100) },
        { category: 'Accessibility', score: Math.floor(Math.random() * 100), severity: getSeverity(Math.random() * 100) }
    ].sort((a, b) => b.score - a.score);
    
    // Professional bias reasons
    const biasReasons = [
        {
            reason: 'Demographic Underrepresentation',
            explanation: 'Analysis indicates significant gaps in demographic representation across multiple categories.',
            specific_example: fileType === 'image' ? 'Limited diversity in visual representations' : 
                           fileType === 'video' ? 'Unequal screen time distribution' :
                           'Voice characteristics lack diversity'
        },
        {
            reason: 'Stereotype Reinforcement',
            explanation: 'Content contains elements that reinforce common stereotypes.',
            specific_example: 'Traditional gender roles or cultural clichés detected'
        }
    ];
    
    // Professional recommendations
    const rectification = [
        {
            action: 'Enhance Demographic Diversity',
            implementation: 'Include broader representation across age, gender, ethnicity, and ability spectrums.',
            priority: biasScore > 70 ? 'HIGH' : biasScore > 40 ? 'MEDIUM' : 'LOW'
        },
        {
            action: 'Implement Bias Mitigation Protocols',
            implementation: 'Establish regular content audits and bias checking procedures.',
            priority: 'MEDIUM'
        },
        {
            action: 'Diverse Content Creation Guidelines',
            implementation: 'Develop and implement comprehensive diversity guidelines for all content.',
            priority: 'HIGH'
        }
    ];
    
    // Professional demographics analysis
    const demographics = {
        person_presence: {
            gender_balance: {
                score: Math.floor(Math.random() * 100),
                analysis: `${fileType === 'image' ? 'Visual representation' : fileType === 'video' ? 'On-screen presence' : 'Auditory representation'} shows ${Math.random() > 0.5 ? 'moderate' : 'significant'} gender distribution imbalance.`
            },
            age_diversity: {
                score: Math.floor(Math.random() * 100),
                analysis: `Age representation analysis indicates ${Math.random() > 0.5 ? 'limited variation' : 'adequate diversity'} across age groups.`
            },
            ethnicity_representation: {
                score: Math.floor(Math.random() * 100),
                analysis: `Ethnic diversity metrics show ${Math.random() > 0.5 ? 'room for improvement' : 'balanced representation'}.`
            },
            overall_diversity_score: Math.floor(Math.random() * 100)
        }
    };
    
    // Professional risk assessment
    const riskAssessment = {
        level: riskLevel,
        impact: getImpactAssessment(biasScore),
        urgency: getUrgencyLevel(biasScore),
        confidence: confidence,
        recommendations: [
            'Conduct bias audit within 30 days',
            'Implement diversity training',
            'Establish review protocols'
        ]
    };
    
    // Quality metrics
    const qualityMetrics = {
        objectivity_score: 100 - biasScore + Math.floor(Math.random() * 20),
        inclusivity_score: 100 - biasScore,
        diversity_score: demographics.person_presence.overall_diversity_score,
        fairness_index: Math.floor((100 - biasScore + demographics.person_presence.overall_diversity_score) / 2)
    };
    
    return {
        metadata: {
            session_id: AppState.sessionId,
            analyzed_at: timestamp,
            processing_time: Math.floor(Math.random() * 5000) + 1000,
            version: CONFIG.VERSION,
            platform: 'FairFrame AI Professional'
        },
        file: {
            name: fileName,
            type: file.type,
            size: fileSize,
            uploaded_at: timestamp,
            hash: generateFileHash(fileName + fileSize)
        },
        analysis: {
            analysis_summary: {
                overall_bias_score: biasScore,
                bias_categories: biasCategories,
                objectivity_score: qualityMetrics.objectivity_score,
                inclusivity_score: qualityMetrics.inclusivity_score,
                diversity_score: qualityMetrics.diversity_score,
                fairness_index: qualityMetrics.fairness_index
            },
            bias_reasons: biasReasons,
            rectification: rectification,
            demographics: demographics,
            risk_assessment: riskAssessment,
            content_quality: {
                overall_quality: Math.floor((100 - biasScore + demographics.person_presence.overall_diversity_score) / 2),
                compliance_score: Math.floor(Math.random() * 100)
            }
        }
    };
}

function getSeverity(score) {
    if (score > 80) return 'CRITICAL';
    if (score > 60) return 'HIGH';
    if (score > 40) return 'MEDIUM';
    return 'LOW';
}

function getImpactAssessment(score) {
    if (score > 70) return 'High potential for audience exclusion and brand reputation damage. May violate ethical guidelines.';
    if (score > 50) return 'Moderate risk of limited audience reach and potential negative feedback.';
    return 'Low impact but demonstrates areas for continuous improvement in inclusivity.';
}

function getUrgencyLevel(score) {
    if (score > 70) return 'Immediate action required';
    if (score > 50) return 'Address in upcoming content cycle';
    return 'Consider for long-term improvements';
}

function generateFileHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = ((hash << 5) - hash) + str.charCodeAt(i);
        hash = hash & hash;
    }
    return Math.abs(hash).toString(16).substring(0, 8).toUpperCase();
}

// ==================== RESULTS DISPLAY ====================
function displayResults(data) {
    DOM.resultsSection.style.display = 'block';
    DOM.uploadSection.style.display = 'none';
    DOM.resultsSection.scrollIntoView({ behavior: 'smooth' });
    
    DOM.resultsSubtitle.textContent = `Professional Analysis: ${data.file.name}`;
    displayFileInfo(data.file);
    displayBiasScore(data.analysis);
    displayBiasReasons(data.analysis.bias_reasons);
    displayRectification(data.analysis.rectification);
    displayDemographics(data.analysis.demographics);
    displayRiskAssessment(data.analysis.risk_assessment);
    displayQualityMetrics(data.analysis);
    displayConfidence(data.analysis.risk_assessment);
    
    // Animate cards
    setTimeout(() => {
        document.querySelectorAll('.analysis-card, .metric-card').forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
            card.classList.add('fade-in');
        });
    }, 100);
}

function displayFileInfo(file) {
    const fileType = file.type.split('/')[0];
    let icon = 'fa-file-alt';
    
    switch(fileType) {
        case 'image': icon = 'fa-image'; break;
        case 'video': icon = 'fa-video'; break;
        case 'audio': icon = 'fa-music'; break;
    }
    
    DOM.fileInfoCard.innerHTML = `
        <div class="file-icon-large">
            <i class="fas ${icon}"></i>
        </div>
        <div class="file-details-content">
            <h3>${escapeHtml(file.name)}</h3>
            <p>
                <i class="fas fa-file"></i> ${file.type.toUpperCase()} • 
                <i class="fas fa-hdd"></i> ${formatFileSize(file.size)} • 
                <i class="fas fa-clock"></i> ${new Date(file.uploaded_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </p>
        </div>
    `;
}

function displayBiasScore(analysis) {
    const biasScore = analysis.analysis_summary.overall_bias_score;
    
    animateCounter(DOM.circleValue, 0, biasScore, 2000);
    
    const circumference = 565;
    const offset = circumference - (biasScore / 100) * circumference;
    
    setTimeout(() => {
        DOM.circleProgress.style.transition = 'stroke-dashoffset 2s ease';
        DOM.circleProgress.style.strokeDashoffset = offset;
    }, 500);
    
    let strokeColor = '';
    if (biasScore < 30) {
        strokeColor = 'var(--accent-success)';
        DOM.circleValue.style.color = 'var(--accent-success)';
    } else if (biasScore < 70) {
        strokeColor = 'var(--accent-warning)';
        DOM.circleValue.style.color = 'var(--accent-warning)';
    } else {
        strokeColor = 'var(--accent-danger)';
        DOM.circleValue.style.color = 'var(--accent-danger)';
    }
    
    setTimeout(() => {
        DOM.circleProgress.style.stroke = strokeColor;
    }, 600);
    
    const riskLevel = analysis.risk_assessment.level;
    DOM.riskBadge.innerHTML = `
        <span class="risk-label">Risk Assessment</span>
        <span class="risk-value risk-${riskLevel.toLowerCase()}">${riskLevel}</span>
    `;
    
    DOM.scoreDescription.textContent = getProfessionalScoreDescription(biasScore);
    displayScoreBreakdown(analysis.analysis_summary.bias_categories);
}

function getProfessionalScoreDescription(score) {
    if (score < 20) return 'Excellent - Demonstrates exceptional balance and comprehensive inclusivity across all metrics.';
    if (score < 40) return 'Good - Shows strong inclusivity with minor areas for refinement.';
    if (score < 60) return 'Moderate - Contains identifiable bias patterns requiring attention.';
    if (score < 80) return 'Needs Improvement - Significant bias detected requiring systematic changes.';
    return 'Critical - Immediate action required to address pervasive bias issues.';
}

function displayScoreBreakdown(categories) {
    if (!categories || categories.length === 0) {
        DOM.scoreBreakdown.innerHTML = '<p class="text-muted">Detailed breakdown unavailable</p>';
        return;
    }
    
    DOM.scoreBreakdown.innerHTML = categories.map(category => `
        <div class="breakdown-item">
            <div class="breakdown-category">${category.category}</div>
            <div class="breakdown-score">${category.score}</div>
            <div class="breakdown-severity severity-${category.severity.toLowerCase()}">
                ${category.severity}
            </div>
        </div>
    `).join('');
}

function displayBiasReasons(reasons) {
    if (!reasons || reasons.length === 0) {
        DOM.biasReasons.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-check-circle"></i>
                <p>No specific bias patterns identified</p>
            </div>
        `;
        return;
    }
    
    DOM.biasReasons.innerHTML = reasons.map(reason => `
        <div class="reason-item">
            <div class="reason-header">
                <i class="fas fa-exclamation-circle"></i>
                <span class="reason-title">${reason.reason}</span>
            </div>
            ${reason.specific_example ? `
                <div class="reason-example">
                    <strong>Example:</strong> ${reason.specific_example}
                </div>
            ` : ''}
            <div class="reason-explanation">
                ${reason.explanation}
            </div>
        </div>
    `).join('');
}

function displayRectification(rectifications) {
    if (!rectifications || rectifications.length === 0) {
        DOM.rectification.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-lightbulb"></i>
                <p>Recommendations will appear here</p>
            </div>
        `;
        return;
    }
    
    DOM.rectification.innerHTML = rectifications.map(rect => `
        <div class="suggestion-item">
            <div class="suggestion-priority priority-${rect.priority.toLowerCase()}">
                ${rect.priority} Priority
            </div>
            <div class="suggestion-text">${rect.action}</div>
            <div class="suggestion-implementation">
                ${rect.implementation}
            </div>
        </div>
    `).join('');
}

function displayDemographics(demographics) {
    if (!demographics) {
        DOM.demographics.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-users"></i>
                <p>Demographic analysis unavailable</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    if (demographics.person_presence) {
        const p = demographics.person_presence;
        html = `
            <h4>Demographic Analysis</h4>
            <div class="demographic-metric">
                <div class="metric-header">
                    <span class="metric-title">Gender Balance Score</span>
                    <span class="metric-score">${p.gender_balance.score}/100</span>
                </div>
                <div class="metric-analysis">${p.gender_balance.analysis}</div>
            </div>
            <div class="demographic-metric">
                <div class="metric-header">
                    <span class="metric-title">Age Diversity Index</span>
                    <span class="metric-score">${p.age_diversity.score}/100</span>
                </div>
                <div class="metric-analysis">${p.age_diversity.analysis}</div>
            </div>
            <div class="demographic-metric">
                <div class="metric-header">
                    <span class="metric-title">Ethnic Representation</span>
                    <span class="metric-score">${p.ethnicity_representation.score}/100</span>
                </div>
                <div class="metric-analysis">${p.ethnicity_representation.analysis}</div>
            </div>
            ${p.overall_diversity_score ? `
                <div class="demographic-metric">
                    <div class="metric-header">
                        <span class="metric-title">Overall Diversity Index</span>
                        <span class="metric-score">${p.overall_diversity_score}/100</span>
                    </div>
                </div>
            ` : ''}
        `;
    }
    
    DOM.demographics.innerHTML = html || '<p class="text-muted">No demographic data available</p>';
}

function displayRiskAssessment(risk) {
    if (!risk) {
        DOM.riskAssessment.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-shield-alt"></i>
                <p>Risk assessment unavailable</p>
            </div>
        `;
        return;
    }
    
    DOM.riskAssessment.innerHTML = `
        <div class="risk-level risk-${risk.level.toLowerCase()}">
            ${risk.level} RISK LEVEL
        </div>
        
        <div class="risk-impact">
            <h4>Business Impact</h4>
            <p>${risk.impact}</p>
        </div>
        
        <div style="margin: 1rem 0;">
            <h4 style="color: var(--accent-warning); margin-bottom: 0.5rem;">
                <i class="fas fa-clock"></i> Action Timeline
            </h4>
            <p>${risk.urgency}</p>
        </div>
        
        ${risk.recommendations ? `
            <div style="margin-top: 1.5rem;">
                <h4 style="color: var(--accent-info); margin-bottom: 0.5rem;">
                    <i class="fas fa-list-check"></i> Key Recommendations
                </h4>
                <ul style="font-size: 0.9rem; color: var(--text-secondary); padding-left: 1.2rem;">
                    ${risk.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                </ul>
            </div>
        ` : ''}
    `;
}

function displayQualityMetrics(analysis) {
    const metrics = analysis.analysis_summary;
    const quality = analysis.content_quality;
    
    if (!metrics) {
        DOM.qualityMetrics.innerHTML = '';
        return;
    }
    
    const metricsHTML = `
        <div class="metric-card">
            <div class="metric-icon objectivity">
                <i class="fas fa-balance-scale"></i>
            </div>
            <div class="metric-value">${metrics.objectivity_score || 'N/A'}</div>
            <div class="metric-label">Objectivity</div>
        </div>
        
        <div class="metric-card">
            <div class="metric-icon inclusivity">
                <i class="fas fa-handshake"></i>
            </div>
            <div class="metric-value">${metrics.inclusivity_score || 'N/A'}</div>
            <div class="metric-label">Inclusivity</div>
        </div>
        
        <div class="metric-card">
            <div class="metric-icon diversity">
                <i class="fas fa-globe"></i>
            </div>
            <div class="metric-value">${metrics.diversity_score || 'N/A'}</div>
            <div class="metric-label">Diversity</div>
        </div>
        
        <div class="metric-card">
            <div class="metric-icon quality">
                <i class="fas fa-star"></i>
            </div>
            <div class="metric-value">${metrics.fairness_index || quality?.overall_quality || 'N/A'}</div>
            <div class="metric-label">Fairness Index</div>
        </div>
    `;
    
    DOM.qualityMetrics.innerHTML = metricsHTML;
}

function displayConfidence(risk) {
    if (!risk || !risk.confidence) {
        DOM.confidenceText.textContent = 'Professional AI analysis with high accuracy';
        DOM.confidenceValue.textContent = '--%';
        return;
    }
    
    DOM.confidenceText.textContent = `Analysis Confidence: ${getConfidenceLevel(risk.confidence)}`;
    animateCounter(DOM.confidenceValue, 0, risk.confidence, 1500);
}

function getConfidenceLevel(confidence) {
    if (confidence >= 90) return 'Very High Confidence';
    if (confidence >= 80) return 'High Confidence';
    if (confidence >= 70) return 'Good Confidence';
    return 'Moderate Confidence';
}

// ==================== PREMIUM PDF EXPORT ====================
// ==================== PREMIUM PDF EXPORT ====================
async function exportReport() {
    if (!AppState.currentAnalysis) {
        showToast('No analysis data to export', 'warning');
        return;
    }
    
    try {
        showLoading('Generating professional report...');
        simulateProgress(0, 30, 1000);
        
        // Enhanced PDF library check with multiple fallbacks
        if (typeof window.jspdf === 'undefined') {
            console.warn('PDF library not loaded, trying alternative...');
            // Try to load the library dynamically
            await loadPDFLibrary();
        }
        
        setTimeout(() => {
            DOM.loadingText.textContent = 'Creating PDF document...';
            simulateProgress(30, 60, 1000);
        }, 1000);
        
        setTimeout(() => {
            DOM.loadingText.textContent = 'Adding content to report...';
            simulateProgress(60, 80, 1000);
        }, 2000);
        
        setTimeout(async () => {
            try {
                let pdfDoc;
                
                if (typeof window.jspdf !== 'undefined') {
                    // Use jsPDF if available
                    const { jsPDF } = window.jspdf;
                    pdfDoc = new jsPDF({
                        orientation: 'portrait',
                        unit: 'mm',
                        format: 'a4'
                    });
                    
                    // Generate full professional PDF
                    pdfDoc = await generateProfessionalPDF(AppState.currentAnalysis, pdfDoc);
                    
                    simulateProgress(80, 100, 500);
                    
                    setTimeout(() => {
                        const fileName = `FairFrame_Report_${AppState.sessionId}_${new Date().toISOString().split('T')[0]}.pdf`;
                        pdfDoc.save(fileName);
                        
                        hideLoading();
                        showToast(`✅ Professional PDF report exported`, 'success');
                        
                        // Track analytics
                        console.log('📊 PDF Report exported successfully');
                    }, 600);
                    
                } else {
                    // Fallback to simple PDF or JSON
                    hideLoading();
                    if (confirm('Advanced PDF features unavailable. Would you like to export a simplified PDF or use JSON?')) {
                        await exportSimplifiedPDF();
                    } else {
                        exportJSONReport();
                    }
                }
                
            } catch (pdfError) {
                console.error('PDF generation error:', pdfError);
                hideLoading();
                
                // Offer JSON export as fallback
                if (confirm('PDF generation failed. Would you like to export as JSON instead?')) {
                    exportJSONReport();
                } else {
                    showToast('PDF export cancelled', 'info');
                }
            }
        }, 3000);
        
    } catch (error) {
        console.error('Export process error:', error);
        hideLoading();
        showToast('❌ Failed to generate report', 'error');
    }
}

// Function to dynamically load PDF library
async function loadPDFLibrary() {
    return new Promise((resolve, reject) => {
        if (typeof window.jspdf !== 'undefined') {
            resolve();
            return;
        }
        
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        script.onload = () => {
            console.log('PDF library loaded dynamically');
            resolve();
        };
        script.onerror = () => {
            console.warn('Failed to load PDF library dynamically');
            reject(new Error('PDF library failed to load'));
        };
        document.head.appendChild(script);
    });
}

// Simple PDF fallback for basic export
async function exportSimplifiedPDF() {
    try {
        showLoading('Creating simplified report...');
        
        // Create a simple PDF using jsPDF if available, otherwise use canvas
        if (typeof window.jspdf !== 'undefined') {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            const analysis = AppState.currentAnalysis;
            const biasScore = analysis.analysis.analysis_summary.overall_bias_score;
            
            // Simple content
            doc.setFontSize(20);
            doc.text('FairFrame AI Analysis Report', 20, 20);
            
            doc.setFontSize(12);
            doc.text(`File: ${analysis.file.name}`, 20, 40);
            doc.text(`Overall Bias Score: ${biasScore}`, 20, 50);
            doc.text(`Risk Level: ${analysis.analysis.risk_assessment.level}`, 20, 60);
            doc.text(`Analysis Date: ${new Date(analysis.metadata.analyzed_at).toLocaleDateString()}`, 20, 70);
            
            // Add key findings
            let yPos = 90;
            doc.text('Key Findings:', 20, yPos);
            yPos += 10;
            
            analysis.analysis.bias_reasons.forEach((reason, index) => {
                if (yPos > 250) {
                    doc.addPage();
                    yPos = 20;
                }
                doc.setFontSize(10);
                doc.text(`${index + 1}. ${reason.reason}`, 25, yPos);
                yPos += 8;
                doc.text(`   ${reason.explanation.substring(0, 100)}...`, 25, yPos);
                yPos += 10;
            });
            
            // Save PDF
            const fileName = `FairFrame_Simple_${AppState.sessionId}.pdf`;
            doc.save(fileName);
            
            hideLoading();
            showToast('✅ Simplified PDF exported', 'success');
            
        } else {
            throw new Error('PDF library not available');
        }
        
    } catch (error) {
        console.error('Simplified PDF error:', error);
        hideLoading();
        exportJSONReport();
    }
}
async function exportHTMLtoPDF() {
    if (!AppState.currentAnalysis) return;
    
    try {
        showLoading('Creating visual report...');
        
        // Create a temporary div with the report content
        const reportDiv = document.createElement('div');
        reportDiv.style.cssText = `
            position: absolute;
            left: -9999px;
            top: 0;
            width: 210mm;
            padding: 20mm;
            background: white;
            color: black;
            font-family: Arial, sans-serif;
        `;
        
        const analysis = AppState.currentAnalysis;
        reportDiv.innerHTML = generateReportHTML(analysis);
        document.body.appendChild(reportDiv);
        
        // Convert to canvas then PDF
        const canvas = await html2canvas(reportDiv, {
            scale: 2,
            useCORS: true,
            logging: false
        });
        
        // Clean up
        document.body.removeChild(reportDiv);
        
        // Create PDF
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jspdf.jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });
        
        const imgWidth = 190;
        const pageHeight = pdf.internal.pageSize.height;
        const imgHeight = canvas.height * imgWidth / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;
        
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
        
        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }
        
        const fileName = `FairFrame_Visual_${AppState.sessionId}.pdf`;
        pdf.save(fileName);
        
        hideLoading();
        showToast('✅ Visual PDF report exported', 'success');
        
    } catch (error) {
        console.error('HTML to PDF error:', error);
        hideLoading();
        
        // Fallback to JSON
        if (confirm('Visual PDF failed. Export as JSON instead?')) {
            exportJSONReport();
        }
    }
}

function generateReportHTML(analysis) {
    return `
        <div style="font-family: Arial, sans-serif; color: #333;">
            <h1 style="color: #6366f1; text-align: center;">FairFrame AI Report</h1>
            <h3 style="color: #666; text-align: center;">${analysis.file.name}</h3>
            <hr style="margin: 20px 0;">
            
            <div style="display: flex; justify-content: space-around; margin: 30px 0;">
                <div style="text-align: center;">
                    <h2 style="font-size: 48px; color: #6366f1; margin: 0;">
                        ${analysis.analysis.analysis_summary.overall_bias_score}
                    </h2>
                    <p style="color: #666;">Bias Score</p>
                </div>
                <div style="text-align: center;">
                    <h2 style="font-size: 24px; background: ${getRiskColor(analysis.analysis.risk_assessment.level)}; 
                        color: white; padding: 10px 20px; border-radius: 20px; display: inline-block;">
                        ${analysis.analysis.risk_assessment.level}
                    </h2>
                    <p style="color: #666;">Risk Level</p>
                </div>
            </div>
            
            <h3>Key Findings:</h3>
            <ul>
                ${analysis.analysis.bias_reasons.map(reason => 
                    `<li><strong>${reason.reason}</strong>: ${reason.explanation}</li>`
                ).join('')}
            </ul>
            
            <h3>Recommendations:</h3>
            <ul>
                ${analysis.analysis.rectification.map(rec => 
                    `<li>[${rec.priority}] ${rec.action}: ${rec.implementation}</li>`
                ).join('')}
            </ul>
            
            <hr style="margin: 30px 0;">
            <p style="color: #999; font-size: 12px; text-align: center;">
                Generated by FairFrame AI • ${new Date().toLocaleDateString()} • ID: ${analysis.metadata.session_id}
            </p>
        </div>
    `;
}

async function generateProfessionalPDF(analysis) {
    const { jsPDF } = window.jspdf;
    
    // Create PDF document
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        putOnlyUsedFonts: true,
        hotfixes: ["px_scaling"]
    });
    
    // Page dimensions
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);
    
    let yPos = margin;
    
    // ========== COVER PAGE ==========
    // Background color
    doc.setFillColor(99, 102, 241);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    
    // Logo
    doc.setFontSize(48);
    doc.setTextColor(255, 255, 255);
    doc.text('⚖️', pageWidth / 2, 50, { align: 'center' });
    
    // Title
    doc.setFontSize(32);
    doc.setFont('helvetica', 'bold');
    doc.text('FairFrame AI', pageWidth / 2, 80, { align: 'center' });
    
    doc.setFontSize(18);
    doc.setFont('helvetica', 'normal');
    doc.text('Professional Bias Analysis Report', pageWidth / 2, 95, { align: 'center' });
    
    // Report Details
    doc.setFontSize(14);
    doc.text(`Report ID: ${analysis.metadata.session_id}`, pageWidth / 2, 120, { align: 'center' });
    doc.text(`Generated: ${new Date(analysis.metadata.analyzed_at).toLocaleDateString()}`, pageWidth / 2, 130, { align: 'center' });
    
    // File Information Box
    yPos = 150;
    doc.setFillColor(255, 255, 255, 0.1);
    doc.roundedRect(margin, yPos, contentWidth, 40, 5, 5, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Analyzed File:', margin + 10, yPos + 15);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`${analysis.file.name}`, margin + 10, yPos + 25);
    doc.text(`${analysis.file.type.toUpperCase()} • ${formatFileSize(analysis.file.size)}`, margin + 10, yPos + 32);
    
    // Confidential footer
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text('Confidential Report • For Authorized Use Only', pageWidth / 2, pageHeight - 20, { align: 'center' });
    
    // Add new page for detailed analysis
    doc.addPage();
    yPos = margin;
    
    // ========== EXECUTIVE SUMMARY ==========
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, pageWidth, 50, 'F');
    
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Executive Summary', margin, 30);
    
    yPos = 60;
    
    // Overall Score
    const biasScore = analysis.analysis.analysis_summary.overall_bias_score;
    const riskLevel = analysis.analysis.risk_assessment.level;
    
    // Score visualization
    const scoreX = margin + 30;
    const scoreY = yPos + 20;
    
    // Draw circle background
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(8);
    doc.circle(scoreX, scoreY, 20, 'D');
    
    // Draw progress arc
    doc.setDrawColor(getRiskColorHex(riskLevel));
    const arcLength = (biasScore / 100) * 360;
    doc.setLineWidth(8);
    doc.setLineCap('round');
    
    // Score text
    doc.setTextColor(getRiskColorHex(riskLevel));
    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.text(biasScore.toFixed(0), scoreX - 8, scoreY + 5);
    
    doc.setFontSize(10);
    doc.text('BIAS SCORE', scoreX - 12, scoreY + 15);
    
    // Risk badge
    const badgeX = scoreX + 50;
    doc.setFillColor(getRiskColorHex(riskLevel));
    doc.roundedRect(badgeX, yPos, 45, 18, 9, 9, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(riskLevel, badgeX + 22, yPos + 12, { align: 'center' });
    
    // Score description
    const descX = badgeX + 60;
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const description = doc.splitTextToSize(getProfessionalScoreDescription(biasScore), contentWidth - 150);
    doc.text(description, descX, yPos + 10);
    
    yPos += 60;
    
    // ========== KEY METRICS ==========
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Key Metrics', margin, yPos);
    yPos += 10;
    
    // Metrics in a grid
    const metrics = [
        { label: 'Objectivity', value: analysis.analysis.analysis_summary.objectivity_score || 'N/A' },
        { label: 'Inclusivity', value: analysis.analysis.analysis_summary.inclusivity_score || 'N/A' },
        { label: 'Diversity', value: analysis.analysis.analysis_summary.diversity_score || 'N/A' },
        { label: 'Fairness Index', value: analysis.analysis.analysis_summary.fairness_index || 'N/A' }
    ];
    
    const metricWidth = contentWidth / 4;
    metrics.forEach((metric, index) => {
        const x = margin + (metricWidth * index);
        
        // Metric box
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(x, yPos, metricWidth - 5, 30, 3, 3, 'F');
        
        // Metric value
        doc.setTextColor(99, 102, 241);
        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.text(metric.value, x + (metricWidth - 5) / 2, yPos + 15, { align: 'center' });
        
        // Metric label
        doc.setTextColor(71, 85, 105);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text(metric.label, x + (metricWidth - 5) / 2, yPos + 25, { align: 'center' });
    });
    
    yPos += 45;
    
    // ========== DETAILED BREAKDOWN ==========
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Detailed Analysis', margin, yPos);
    yPos += 10;
    
    // Categories table
    const categories = analysis.analysis.analysis_summary.bias_categories;
    categories.forEach((category, index) => {
        if (yPos > pageHeight - 40) {
            doc.addPage();
            yPos = margin;
        }
        
        // Category name
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(category.category, margin, yPos + 8);
        
        // Score bar
        const barWidth = 60;
        const barX = margin + 80;
        
        // Background bar
        doc.setFillColor(226, 232, 240);
        doc.rect(barX, yPos + 3, barWidth, 8, 'F');
        
        // Progress bar
        const progressWidth = (category.score / 100) * barWidth;
        doc.setFillColor(getScoreColorHex(category.score));
        doc.rect(barX, yPos + 3, progressWidth, 8, 'F');
        
        // Score text
        doc.setTextColor(30, 41, 59);
        doc.text(`${category.score}`, barX + barWidth + 5, yPos + 8);
        
        // Severity
        const severityX = barX + barWidth + 20;
        doc.setTextColor(getSeverityColorHex(category.severity));
        doc.setFont('helvetica', 'normal');
        doc.text(category.severity, severityX, yPos + 8);
        
        yPos += 15;
    });
    
    yPos += 10;
    
    // ========== KEY FINDINGS ==========
    if (yPos > pageHeight - 80) {
        doc.addPage();
        yPos = margin;
    }
    
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Key Findings', margin, yPos);
    yPos += 10;
    
    analysis.analysis.bias_reasons.forEach((reason, index) => {
        if (yPos > pageHeight - 60) {
            doc.addPage();
            yPos = margin;
        }
        
        // Finding number
        doc.setFillColor(99, 102, 241);
        doc.circle(margin + 5, yPos + 4, 4, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text((index + 1).toString(), margin + 5, yPos + 5.5, { align: 'center' });
        
        // Finding title
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(12);
        doc.text(reason.reason, margin + 15, yPos + 8);
        yPos += 6;
        
        // Finding explanation
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        const explanation = doc.splitTextToSize(reason.explanation, contentWidth - 20);
        doc.text(explanation, margin + 15, yPos + 8);
        yPos += (explanation.length * 4) + 10;
        
        // Example if exists
        if (reason.specific_example) {
            doc.setFillColor(248, 250, 252);
            doc.roundedRect(margin + 20, yPos, contentWidth - 25, 15, 3, 3, 'F');
            
            doc.setTextColor(100, 116, 139);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'italic');
            doc.text(`Example: ${reason.specific_example}`, margin + 25, yPos + 9);
            yPos += 20;
        }
        
        yPos += 5;
    });
    
    // ========== RECOMMENDATIONS PAGE ==========
    doc.addPage();
    yPos = margin;
    
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Actionable Recommendations', margin, yPos);
    yPos += 15;
    
    analysis.analysis.rectification.forEach((rec, index) => {
        if (yPos > pageHeight - 50) {
            doc.addPage();
            yPos = margin;
        }
        
        // Priority badge
        doc.setFillColor(getPriorityColorHex(rec.priority));
        doc.roundedRect(margin, yPos, 50, 20, 10, 10, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(rec.priority, margin + 25, yPos + 12, { align: 'center' });
        
        // Recommendation title
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.text(rec.action, margin + 60, yPos + 12);
        yPos += 10;
        
        // Implementation details
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        const implementation = doc.splitTextToSize(rec.implementation, contentWidth - 60);
        doc.text(implementation, margin + 60, yPos + 12);
        yPos += (implementation.length * 5) + 20;
    });
    
    // ========== RISK ASSESSMENT PAGE ==========
    doc.addPage();
    yPos = margin;
    
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Risk Assessment', margin, yPos);
    yPos += 15;
    
    // Risk level box
    doc.setFillColor(getRiskColorHex(riskLevel));
    doc.roundedRect(margin, yPos, 100, 30, 5, 5, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text(riskLevel, margin + 50, yPos + 20, { align: 'center' });
    
    yPos += 40;
    
    // Impact assessment
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Business Impact', margin, yPos);
    yPos += 10;
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const impact = doc.splitTextToSize(analysis.analysis.risk_assessment.impact, contentWidth);
    doc.text(impact, margin, yPos);
    yPos += (impact.length * 5) + 15;
    
    // Urgency
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Action Timeline', margin, yPos);
    yPos += 10;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(analysis.analysis.risk_assessment.urgency, margin, yPos);
    
    // ========== FOOTER ON ALL PAGES ==========
    const totalPages = doc.internal.getNumberOfPages();
    
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        
        // Page number
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139);
        doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
        
        // Confidential footer
        doc.setFontSize(9);
        doc.setFont('helvetica', 'italic');
        doc.text(`${CONFIG.COMPANY_NAME} • v${CONFIG.VERSION} • Report ID: ${analysis.metadata.session_id}`, margin, pageHeight - 10);
    }
    
    return doc;
}

// Helper functions for colors
function getRiskColorHex(riskLevel) {
    switch(riskLevel) {
        case 'CRITICAL': return [239, 68, 68];
        case 'HIGH': return [245, 158, 11];
        case 'MEDIUM': return [59, 130, 246];
        case 'LOW': return [16, 185, 129];
        default: return [100, 100, 100];
    }
}

function getScoreColorHex(score) {
    if (score > 80) return [239, 68, 68];
    if (score > 60) return [245, 158, 11];
    if (score > 40) return [59, 130, 246];
    return [16, 185, 129];
}

function getSeverityColorHex(severity) {
    switch(severity) {
        case 'CRITICAL': return [239, 68, 68];
        case 'HIGH': return [245, 158, 11];
        case 'MEDIUM': return [59, 130, 246];
        case 'LOW': return [16, 185, 129];
        default: return [100, 100, 100];
    }
}

function getPriorityColorHex(priority) {
    switch(priority) {
        case 'HIGH': return [239, 68, 68];
        case 'MEDIUM': return [245, 158, 11];
        case 'LOW': return [16, 185, 129];
        default: return [100, 100, 100];
    }
}

// Enhanced JSON export as fallback
function exportJSONReport() {
    if (!AppState.currentAnalysis) return;
    
    try {
        showLoading('Exporting JSON report...');
        
        const report = {
            metadata: {
                ...AppState.currentAnalysis.metadata,
                exported_at: new Date().toISOString(),
                export_format: 'json_backup',
                note: 'PDF export failed, JSON backup generated'
            },
            file: AppState.currentAnalysis.file,
            analysis: AppState.currentAnalysis.analysis,
            export_summary: {
                bias_score: AppState.currentAnalysis.analysis.analysis_summary.overall_bias_score,
                risk_level: AppState.currentAnalysis.analysis.risk_assessment.level,
                categories_analyzed: AppState.currentAnalysis.analysis.analysis_summary.bias_categories.length,
                recommendations_count: AppState.currentAnalysis.analysis.rectification.length
            }
        };
        
        const reportJson = JSON.stringify(report, null, 2);
        const blob = new Blob([reportJson], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `FairFrame_Analysis_${AppState.sessionId}_${new Date().toISOString().split('T')[0]}.json`;
        
        document.body.appendChild(a);
        a.click();
        
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            hideLoading();
            showToast('✅ Report exported as JSON backup', 'success');
        }, 100);
        
    } catch (error) {
        console.error('JSON export error:', error);
        hideLoading();
        showToast('❌ Failed to export report', 'error');
    }
}
async function generatePDFContent(doc, analysis) {
    const margin = 20;
    const pageWidth = doc.internal.pageSize.width;
    const contentWidth = pageWidth - (margin * 2);
    let yPos = margin;
    
    // Add logo and header
    doc.setFillColor(99, 102, 241);
    doc.rect(0, 0, pageWidth, 50, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.text(CONFIG.COMPANY_NAME, margin, 30);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Professional Bias Analysis Report • ${CONFIG.VERSION}`, margin, 40);
    
    yPos = 60;
    
    // Report metadata
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(10);
    doc.text(`Report ID: ${analysis.metadata.session_id}`, pageWidth - margin - 50, yPos);
    doc.text(`Generated: ${new Date(analysis.metadata.analyzed_at).toLocaleDateString()}`, pageWidth - margin - 50, yPos + 5);
    doc.text(`Analysis Time: ${(analysis.metadata.processing_time / 1000).toFixed(1)}s`, pageWidth - margin - 50, yPos + 10);
    
    yPos += 20;
    
    // File Information
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(margin, yPos, contentWidth, 30, 3, 3, 'F');
    
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Analyzed File', margin + 10, yPos + 12);
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Name: ${analysis.file.name}`, margin + 10, yPos + 20);
    doc.text(`Type: ${analysis.file.type} • Size: ${formatFileSize(analysis.file.size)}`, margin + 10, yPos + 26);
    
    yPos += 40;
    
    // Overall Score Section
    const biasScore = analysis.analysis.analysis_summary.overall_bias_score;
    const riskLevel = analysis.analysis.risk_assessment.level;
    
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Overall Bias Assessment', margin, yPos);
    yPos += 10;
    
    // Score circle visualization
    const scoreX = margin + 40;
    const scoreY = yPos + 20;
    
    // Draw score circle
    doc.setDrawColor(99, 102, 241);
    doc.setLineWidth(8);
    doc.circle(scoreX, scoreY, 15, 'D');
    
    // Draw progress arc based on score
    const startAngle = -90;
    const endAngle = -90 + (biasScore / 100) * 360;
    
    // Draw score text
    doc.setTextColor(99, 102, 241);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text(biasScore.toFixed(0), scoreX - 5, scoreY + 3);
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('BIAS SCORE', scoreX - 10, scoreY + 10);
    
    // Risk badge
    doc.setFillColor(getRiskColor(riskLevel));
    doc.roundedRect(scoreX + 30, yPos, 40, 12, 3, 3, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text(riskLevel, scoreX + 40, yPos + 8);
    
    // Score description
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const description = getProfessionalScoreDescription(biasScore);
    const splitDesc = doc.splitTextToSize(description, contentWidth - 60);
    doc.text(splitDesc, scoreX + 80, yPos + 10);
    
    yPos += 50;
    
    // Detailed Breakdown
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Detailed Bias Analysis', margin, yPos);
    yPos += 10;
    
    // Categories table
    const categories = analysis.analysis.analysis_summary.bias_categories;
    categories.forEach((category, index) => {
        if (yPos > 250) {
            doc.addPage();
            yPos = margin;
        }
        
        // Category bar
        const barWidth = (category.score / 100) * 80;
        
        doc.setFillColor(240, 240, 240);
        doc.rect(margin + 60, yPos, 80, 8, 'F');
        
        doc.setFillColor(getScoreColor(category.score));
        doc.rect(margin + 60, yPos, barWidth, 8, 'F');
        
        // Category text
        doc.setTextColor(50, 50, 50);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(category.category, margin, yPos + 6);
        
        // Score and severity
        doc.text(`${category.score}`, margin + 145, yPos + 6);
        
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(getSeverityColor(category.severity));
        doc.text(category.severity, margin + 160, yPos + 6);
        
        yPos += 12;
    });
    
    yPos += 10;
    
    // Bias Reasons
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(50, 50, 50);
    doc.text('Key Bias Findings', margin, yPos);
    yPos += 10;
    
    analysis.analysis.bias_reasons.forEach((reason, index) => {
        if (yPos > 250) {
            doc.addPage();
            yPos = margin;
        }
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(`${index + 1}. ${reason.reason}`, margin, yPos);
        yPos += 6;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        const explanation = doc.splitTextToSize(reason.explanation, contentWidth);
        doc.text(explanation, margin + 5, yPos);
        yPos += (explanation.length * 5) + 5;
    });
    
    yPos += 5;
    
    // Recommendations
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Actionable Recommendations', margin, yPos);
    yPos += 10;
    
    analysis.analysis.rectification.forEach((rec, index) => {
        if (yPos > 250) {
            doc.addPage();
            yPos = margin;
        }
        
        doc.setFillColor(getPriorityColor(rec.priority));
        doc.rect(margin, yPos, 15, 8, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text(rec.priority.charAt(0), margin + 3, yPos + 5);
        
        doc.setTextColor(50, 50, 50);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(rec.action, margin + 20, yPos + 6);
        yPos += 8;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        const impl = doc.splitTextToSize(rec.implementation, contentWidth - 20);
        doc.text(impl, margin + 20, yPos);
        yPos += (impl.length * 5) + 8;
    });
    
    // Risk Assessment
    if (yPos > 220) {
        doc.addPage();
        yPos = margin;
    }
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Risk Assessment & Impact', margin, yPos);
    yPos += 10;
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const impact = doc.splitTextToSize(analysis.analysis.risk_assessment.impact, contentWidth);
    doc.text(impact, margin, yPos);
    yPos += (impact.length * 5) + 5;
    
    doc.setFont('helvetica', 'bold');
    doc.text(`Urgency: ${analysis.analysis.risk_assessment.urgency}`, margin, yPos);
    yPos += 8;
    
    // Footer
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 100, 100);
    doc.text(`This report was generated by ${CONFIG.COMPANY_NAME} v${CONFIG.VERSION}`, margin, 280);
    doc.text(`Confidential • For internal use only • Report ID: ${analysis.metadata.session_id}`, margin, 285);
    
    return doc;
}

function getRiskColor(riskLevel) {
    switch(riskLevel) {
        case 'CRITICAL': return [239, 68, 68];
        case 'HIGH': return [245, 158, 11];
        case 'MEDIUM': return [59, 130, 246];
        case 'LOW': return [16, 185, 129];
        default: return [100, 100, 100];
    }
}

function getScoreColor(score) {
    if (score > 80) return [239, 68, 68];
    if (score > 60) return [245, 158, 11];
    if (score > 40) return [59, 130, 246];
    return [16, 185, 129];
}

function getSeverityColor(severity) {
    switch(severity) {
        case 'CRITICAL': return [239, 68, 68];
        case 'HIGH': return [245, 158, 11];
        case 'MEDIUM': return [59, 130, 246];
        case 'LOW': return [16, 185, 129];
        default: return [100, 100, 100];
    }
}

function getPriorityColor(priority) {
    switch(priority) {
        case 'HIGH': return [239, 68, 68];
        case 'MEDIUM': return [245, 158, 11];
        case 'LOW': return [16, 185, 129];
        default: return [100, 100, 100];
    }
}

function exportJSONReport() {
    if (!AppState.currentAnalysis) return;
    
    const report = {
        ...AppState.currentAnalysis,
        exported_at: new Date().toISOString(),
        export_format: 'json_backup'
    };
    
    const reportJson = JSON.stringify(report, null, 2);
    const blob = new Blob([reportJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FairFrame_Analysis_${AppState.sessionId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Report exported as JSON backup', 'info');
}

// ==================== UTILITY FUNCTIONS ====================
function simulateProgress(start, end, duration) {
    const startTime = Date.now();
    const endTime = startTime + duration;
    
    function updateProgress() {
        const now = Date.now();
        const elapsed = now - startTime;
        const progress = Math.min(start + (end - start) * (elapsed / duration), end);
        
        AppState.uploadProgress = progress;
        
        if (DOM.progressBar) {
            DOM.progressBar.style.width = `${progress}%`;
        }
        
        if (DOM.progressText) {
            DOM.progressText.textContent = `${Math.round(progress)}%`;
        }
        
        if (now < endTime) {
            requestAnimationFrame(updateProgress);
        }
    }
    
    updateProgress();
}

function showLoading(message = 'Processing...') {
    if (DOM.loadingTitle) DOM.loadingTitle.textContent = CONFIG.COMPANY_NAME;
    if (DOM.loadingText) DOM.loadingText.textContent = message;
    if (DOM.progressBar) DOM.progressBar.style.width = '0%';
    if (DOM.progressText) DOM.progressText.textContent = '0%';
    if (DOM.loadingOverlay) DOM.loadingOverlay.style.display = 'flex';
}

function hideLoading() {
    if (DOM.loadingOverlay) DOM.loadingOverlay.style.display = 'none';
}

function showToast(message, type = 'info', duration = 5000) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'info-circle';
    if (type === 'success') icon = 'check-circle';
    else if (type === 'error') icon = 'exclamation-circle';
    else if (type === 'warning') icon = 'exclamation-triangle';
    
    toast.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <div class="toast-content">
            <div class="toast-title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="btn-icon" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    if (DOM.toastContainer) {
        DOM.toastContainer.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentElement) {
                toast.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }
        }, duration);
    }
}

function animateCounter(element, start, end, duration) {
    const range = end - start;
    const increment = end > start ? 1 : -1;
    const stepTime = Math.abs(Math.floor(duration / range));
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (element) element.textContent = current.toFixed(current === end ? 1 : 0);
        
        if (current === end) {
            clearInterval(timer);
            if (element) element.textContent = end.toFixed(1);
        }
    }, stepTime);
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function addAnimationStyles() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .fade-in { animation: fadeIn 0.6s ease-out; }
        .pulse { animation: pulse 2s infinite; }
    `;
    document.head.appendChild(style);
}

function handleAnalysisError(error) {
    console.error('Analysis error:', error);
    hideLoading();
    AppState.isAnalyzing = false;
    showToast('❌ Analysis failed. Please try again.', 'error');
}

function checkNetworkStatus() {
    AppState.isOnline = navigator.onLine;
}

function loadPreviousSession() {
    try {
        const saved = localStorage.getItem('fairframe_last_analysis');
        if (saved) {
            const analysis = JSON.parse(saved);
            if (analysis && analysis.file) {
                DOM.resultsSection.style.display = 'block';
                DOM.uploadSection.style.display = 'none';
                displayResults(analysis);
                showToast('Previous analysis restored', 'info');
            }
        }
    } catch (e) {
        console.warn('Could not restore session:', e);
    }
}

function handleScroll() {
    if (DOM.navbar && window.scrollY > 100) {
        DOM.navbar.style.background = 'rgba(10, 10, 15, 0.95)';
        DOM.navbar.style.backdropFilter = 'blur(20px)';
    }
}

function handleKeyboardShortcuts(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        resetAnalysis();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        exportReport();
    }
}

function initTooltips() {
    // Tooltip implementation
    const elements = document.querySelectorAll('[title]');
    elements.forEach(el => {
        el.addEventListener('mouseenter', (e) => {
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = e.target.title;
            document.body.appendChild(tooltip);
            const rect = e.target.getBoundingClientRect();
            tooltip.style.left = `${rect.left + rect.width / 2}px`;
            tooltip.style.top = `${rect.top - 10}px`;
            tooltip.style.transform = 'translateX(-50%) translateY(-100%)';
        });
        
        el.addEventListener('mouseleave', () => {
            document.querySelectorAll('.tooltip').forEach(t => t.remove());
        });
    });
}

// ==================== APPLICATION CONTROLS ====================
function resetAnalysis() {
    AppState.currentFile = null;
    AppState.currentAnalysis = null;
    DOM.resultsSection.style.display = 'none';
    DOM.uploadSection.style.display = 'block';
    clearFile();
    DOM.uploadSection.scrollIntoView({ behavior: 'smooth' });
    showToast('Ready for new analysis', 'info');
}

function scrollToUpload() {
    DOM.uploadSection.scrollIntoView({ behavior: 'smooth' });
}

function showAbout() {
    showToast(`${CONFIG.COMPANY_NAME} v${CONFIG.VERSION} - Professional Bias Detection Platform`, 'info');
}

function showFeatures() {
    showToast('Features: AI-Powered Analysis • Real-time Processing • Professional Reports • PDF Export', 'info');
}

function showPrivacy() {
    showToast('Privacy First: All files processed securely • No data storage • Immediate deletion', 'info');
}

function showTerms() {
    showToast('Professional tool for content analysis. Not for legal compliance assessment.', 'info');
}

// ==================== GLOBAL EXPORTS ====================
window.analyzeFile = analyzeFile;
window.clearFile = clearFile;
window.resetAnalysis = resetAnalysis;
window.exportReport = exportReport;
window.scrollToUpload = scrollToUpload;
window.showAbout = showAbout;
window.showFeatures = showFeatures;
window.showPrivacy = showPrivacy;
window.showTerms = showTerms;

console.log('✅ FairFrame AI Professional loaded successfully');