/**
 * ==========================================================================
 * LÓGICA DE PROGRAMAÇÃO E MATEMÁTICA - APLICATIVO CÍRCULO TRIGONOMÉTRICO
 * Desenvolvido de forma didática para estudantes de TI e Engenharia.
 * ==========================================================================
 */

// --- ESTADO GLOBAL DO APLICATIVO ---
let currentAngle = 45;       // Ângulo atual do círculo (em graus, de 0 a 360)
let isPlaying = false;       // Define se a rotação automática está ativa
let animationSpeed = 'slow'; // Velocidades: 'slow' (~12°/s), 'medium' (~36°/s), 'fast' (~72°/s)
let animationFrameId = null; // ID da animação para controle de frame rate
let lastFrameTime = 0;       // Controle de tempo para animação suave
let isDragging = false;      // Indica se o usuário está arrastando o ponto do círculo
let recentHistory = [];      // Armazena os últimos 5 ângulos visualizados
let streakCount = 0;         // Acertos seguidos no Quiz
let quadrantStreak = 0;      // Acertos seguidos especificamente sobre quadrantes
let totalCorrectAnswers = 0; // Total de acertos para conquistas
let currentQuizQuestion = null; // Pergunta atual ativa no quiz
let theme = 'dark';          // Tema padrão

// Mapeamento de ângulos notáveis para frações exatas (Exibição Pedagógica)
const NOTABLE_VALUES = {
    0:   { sin: "0",          cos: "1",          tan: "0",          rad: "0" },
    30:  { sin: "1/2",        cos: "√3/2",       tan: "√3/3",       rad: "π/6" },
    45:  { sin: "√2/2",       cos: "√2/2",       tan: "1",          rad: "π/4" },
    60:  { sin: "√3/2",       cos: "1/2",        tan: "√3",         rad: "π/3" },
    90:  { sin: "1",          cos: "0",          tan: "Indefinida", rad: "π/2" },
    120: { sin: "√3/2",       cos: "-1/2",       tan: "-√3",        rad: "2π/3" },
    135: { sin: "√2/2",       cos: "-√2/2",      tan: "-1",         rad: "3π/4" },
    150: { sin: "1/2",        cos: "-√3/2",      tan: "-√3/3",      rad: "5π/6" },
    180: { sin: "0",          cos: "-1",         tan: "0",          rad: "π" },
    210: { sin: "-1/2",       cos: "-√3/2",      tan: "√3/3",       rad: "7π/6" },
    225: { sin: "-√2/2",      cos: "-√2/2",      tan: "1",          rad: "5π/4" },
    240: { sin: "-√3/2",      cos: "-1/2",       tan: "√3",         rad: "4π/3" },
    270: { sin: "-1",         cos: "0",          tan: "Indefinida", rad: "3π/2" },
    300: { sin: "-√3/2",      cos: "1/2",        tan: "-√3",        rad: "5π/3" },
    315: { sin: "-√2/2",      cos: "-√2/2",      tan: "-1",         rad: "7π/4" },
    330: { sin: "-1/2",       cos: "-√3/2",      tan: "-√3/3",      rad: "11π/6" },
    360: { sin: "0",          cos: "1",          tan: "0",          rad: "2π" }
};

// --- ELEMENTOS DO DOM (DOCUMENT OBJECT MODEL) ---
const elements = {
    // Slider e Inputs
    slider: document.getElementById('angle-slider'),
    numberInput: document.getElementById('angle-number'),
    btnDegMinus: document.getElementById('btn-deg-minus'),
    btnDegPlus: document.getElementById('btn-deg-plus'),
    
    // Animação
    btnPlayPause: document.getElementById('btn-play-pause'),
    playBtnText: document.getElementById('play-btn-text'),
    speedButtons: document.querySelectorAll('.btn-speed'),
    
    // SVG do Círculo
    svg: document.getElementById('trig-circle'),
    movingPoint: document.getElementById('moving-point'),
    tangentPoint: document.getElementById('tangent-point'),
    radiusLine: document.getElementById('radius-line'),
    tangentExtension: document.getElementById('tangent-extension'),
    projSinLine: document.getElementById('proj-sin'),
    projCosLine: document.getElementById('proj-cos'),
    projCosAxis: document.getElementById('proj-cos-axis'),
    projTanLine: document.getElementById('proj-tan'),
    angleArc: document.getElementById('angle-arc'),
    angleLabelSvg: document.getElementById('angle-label-svg'),
    
    // Quadrantes no SVG
    quadBgs: [
        document.getElementById('quad-1-bg'),
        document.getElementById('quad-2-bg'),
        document.getElementById('quad-3-bg'),
        document.getElementById('quad-4-bg')
    ],
    
    // Painel de Estatísticas
    statDegrees: document.getElementById('stat-degrees'),
    statRadians: document.getElementById('stat-radians'),
    statRadiansDecimal: document.getElementById('stat-radians-decimal'),
    statSin: document.getElementById('stat-sin'),
    statCos: document.getElementById('stat-cos'),
    statTan: document.getElementById('stat-tan'),
    statQuadrant: document.getElementById('stat-quadrant'),
    statQuadrantCoords: document.getElementById('stat-quadrant-coords'),
    statQuadrantBox: document.getElementById('stat-quadrant-box'),
    mathSinRel: document.getElementById('math-sin-relation'),
    mathCosRel: document.getElementById('math-cos-relation'),
    mathTanRel: document.getElementById('math-tan-relation'),
    
    // Gráfico Canvas
    canvas: document.getElementById('wave-chart'),
    
    // Histórico e Notáveis
    notableAnglesContainer: document.getElementById('notable-angles-container'),
    historyContainer: document.getElementById('history-container'),
    btnClearHistory: document.getElementById('btn-clear-history'),
    
    // Módulo do Quiz
    quizQuestionText: document.getElementById('quiz-question-text'),
    quizQuestionContainer: document.getElementById('quiz-question-container'),
    quizOptionsContainer: document.getElementById('quiz-options-container'),
    btnStartQuiz: document.getElementById('btn-start-quiz'),
    btnNextQuestion: document.getElementById('btn-next-question'),
    quizFeedback: document.getElementById('quiz-feedback'),
    feedbackIcon: document.getElementById('feedback-icon'),
    feedbackMessage: document.getElementById('feedback-message'),
    quizScore: document.getElementById('quiz-score'),
    quizHighScore: document.getElementById('quiz-highscore'),
    achievementsContainer: document.getElementById('achievements-container'),
    
    // Tema
    themeToggle: document.getElementById('theme-toggle'),

    // Fórmulas passo a passo
    stepCalcRad: document.getElementById('step-calc-rad'),
    stepCalcCoords: document.getElementById('step-calc-coords'),
    stepCalcTan: document.getElementById('step-calc-tan')
};

// --- CONFIGURAÇÃO INICIAL (AO CARREGAR A PÁGINA) ---
window.addEventListener('DOMContentLoaded', () => {
    // Carrega configurações salvas no navegador
    loadSettings();
    
    // Desenha as ondas iniciais no Canvas
    initCanvas();
    
    // Registra todos os eventos de interação
    registerEventListeners();
    
    // Atualiza a tela com o estado inicial
    updateUI();
});

// --- SISTEMA DE TEMAS (CLARO / ESCURO) ---
function loadSettings() {
    // Recupera o tema e o histórico salvos do localStorage
    const savedTheme = localStorage.getItem('trig-theme');
    const savedHighScore = localStorage.getItem('trig-quiz-highscore');
    
    if (savedTheme) {
        theme = savedTheme;
        document.body.setAttribute('data-theme', theme);
    } else {
        // Verifica preferência do sistema operacional do usuário
        const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
        theme = prefersLight ? 'light' : 'dark';
        document.body.setAttribute('data-theme', theme);
    }
    
    if (savedHighScore) {
        elements.quizHighScore.textContent = savedHighScore;
    }
    
    // Carrega o histórico
    const savedHistory = localStorage.getItem('trig-history');
    if (savedHistory) {
        recentHistory = JSON.parse(savedHistory);
        renderHistory();
    }

    // Carrega conquistas salvas
    loadAchievements();
}

function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('trig-theme', theme);
    
    // Redesenha o gráfico canvas já que as cores dos eixos e textos mudam
    updateUI();
}

// --- LOGICA MATEMÁTICA E TRIGONOMÉTRICA ---
/**
 * Converte um ângulo em Graus para Radianos
 * Formula: rad = graus * (pi / 180)
 */
function degreesToRadians(degrees) {
    return degrees * (Math.PI / 180);
}

/**
 * Retorna as coordenadas SVG (X, Y) correspondentes a um ângulo.
 * O SVG possui dimensões de 440x440. O centro do círculo é (220, 220).
 * O raio é 160 pixels.
 * 
 * *ATENÇÃO:* Na tela do computador, o eixo Y aponta para BAIXO.
 * Por isso, para subir no círculo trigonométrico (ângulo positivo),
 * devemos SUBTRAIR a coordenada Y do centro: y = centroY - raio * sen(θ).
 */
function getCircleCoords(degrees) {
    const rad = degreesToRadians(degrees);
    const radius = 160;
    const centerX = 220;
    const centerY = 220;
    
    return {
        x: centerX + radius * Math.cos(rad),
        y: centerY - radius * Math.sin(rad)
    };
}

// --- ATUALIZADOR PRINCIPAL DA INTERFACE (UI) ---
function updateUI() {
    const rad = degreesToRadians(currentAngle);
    const coords = getCircleCoords(currentAngle);
    
    // Converte o ângulo float para inteiro para fins de exibição e verificação de quadrantes
    let displayAngle = Math.round(currentAngle);
    if (displayAngle > 360) displayAngle = 0;
    
    // 1. Atualizar Inputs
    elements.slider.value = displayAngle;
    elements.numberInput.value = displayAngle;
    
    // 2. Calcular valores exatos e aproximados
    const sinVal = Math.sin(rad);
    const cosVal = Math.cos(rad);
    
    // A tangente de 90° e 270° é indefinida pois cos(θ) = 0 (divisão por zero)
    const isTanDefined = Math.abs(cosVal) > 0.0001;
    const tanVal = isTanDefined ? Math.tan(rad) : NaN;
    
    // Determinar Quadrante
    let quadrantName = "";
    let quadrantCoords = "";
    let activeQuadIdx = -1; // Index de 0 a 3 correspondendo aos quadrantes I a IV
    
    // Lógica dos quadrantes e eixos limítrofes
    if (displayAngle === 0 || displayAngle === 360) {
        quadrantName = "Eixo X Positivo";
        quadrantCoords = "cos(θ) = 1, sen(θ) = 0";
    } else if (displayAngle === 90) {
        quadrantName = "Eixo Y Positivo";
        quadrantCoords = "cos(θ) = 0, sen(θ) = 1";
    } else if (displayAngle === 180) {
        quadrantName = "Eixo X Negativo";
        quadrantCoords = "cos(θ) = -1, sen(θ) = 0";
    } else if (displayAngle === 270) {
        quadrantName = "Eixo Y Negativo";
        quadrantCoords = "cos(θ) = 0, sen(θ) = -1";
    } else if (displayAngle > 0 && displayAngle < 90) {
        quadrantName = "1º Quadrante";
        quadrantCoords = "(X > 0, Y > 0) / (+, +)";
        activeQuadIdx = 0;
    } else if (displayAngle > 90 && displayAngle < 180) {
        quadrantName = "2º Quadrante";
        quadrantCoords = "(X < 0, Y > 0) / (-, +)";
        activeQuadIdx = 1;
    } else if (displayAngle > 180 && displayAngle < 270) {
        quadrantName = "3º Quadrante";
        quadrantCoords = "(X < 0, Y < 0) / (-, -)";
        activeQuadIdx = 2;
    } else if (displayAngle > 270 && displayAngle < 360) {
        quadrantName = "4º Quadrante";
        quadrantCoords = "(X > 0, Y < 0) / (+, -)";
        activeQuadIdx = 3;
    }
    
    // 3. Destacar graficamente o quadrante ativo no SVG
    elements.quadBgs.forEach((bg, index) => {
        if (index === activeQuadIdx) {
            bg.classList.add('active');
        } else {
            bg.classList.remove('active');
        }
    });
    
    // 4. Desenhar Elementos SVG Dinâmicos
    // Posicionar ponto móvel
    elements.movingPoint.setAttribute('cx', coords.x);
    elements.movingPoint.setAttribute('cy', coords.y);
    
    // Desenhar vetor raio (Linha cinza/azul que liga o centro ao ponto)
    elements.radiusLine.setAttribute('x2', coords.x);
    elements.radiusLine.setAttribute('y2', coords.y);
    
    // Desenhar Projeções no Círculo
    // Seno (Segmento Vertical ligando o ponto do círculo ao eixo X)
    elements.projSinLine.setAttribute('x1', coords.x);
    elements.projSinLine.setAttribute('y1', coords.y);
    elements.projSinLine.setAttribute('x2', coords.x);
    elements.projSinLine.setAttribute('y2', 220);
    
    // Cosseno visual (Segmento ligando o ponto do círculo ao eixo Y)
    elements.projCosLine.setAttribute('x1', coords.x);
    elements.projCosLine.setAttribute('y1', coords.y);
    elements.projCosLine.setAttribute('x2', 220);
    elements.projCosLine.setAttribute('y2', coords.y);
    
    // Destaque do cosseno sobre o próprio eixo X (muito importante didaticamente)
    elements.projCosAxis.setAttribute('x2', coords.x);
    
    // Desenhar Tangente
    if (isTanDefined) {
        elements.tangentPoint.style.display = 'block';
        elements.projTanLine.style.display = 'block';
        elements.tangentExtension.style.display = 'block';
        
        // Coordenada Y da Tangente = centroY - raio * tan(rad)
        const tanY = 220 - 160 * tanVal;
        
        // Ponto de interseção na linha vertical da tangente (x = 380)
        elements.tangentPoint.setAttribute('cy', tanY);
        
        // Segmento da tangente (do eixo X até o ponto de interseção)
        elements.projTanLine.setAttribute('y2', tanY);
        
        // Extensão do Raio (Linha tracejada que atravessa o círculo até atingir o eixo tangente)
        // Se cos < 0, a extensão vai na direção oposta ao ponto, passando pelo centro.
        // O SVG desenha da origem (220, 220) até o ponto tangente (380, tanY) para o quadrante 1 e 4.
        // Para o quadrante 2 e 3, a reta continua para o lado oposto. 
        // Para manter intuitivo, desenhamos a reta total de (380, tanY) até o ponto oposto ou apenas até a tangente.
        if (cosVal < 0) {
            // Desenha a linha passando pelo centro (220,220) até o ponto na tangente, mostrando que a extensão vai "para trás"
            elements.tangentExtension.setAttribute('x1', coords.x);
            elements.tangentExtension.setAttribute('y1', coords.y);
            elements.tangentExtension.setAttribute('x2', 380);
            elements.tangentExtension.setAttribute('y2', tanY);
        } else {
            elements.tangentExtension.setAttribute('x1', coords.x);
            elements.tangentExtension.setAttribute('y1', coords.y);
            elements.tangentExtension.setAttribute('x2', 380);
            elements.tangentExtension.setAttribute('y2', tanY);
        }
    } else {
        // Esconde se a tangente for infinita (90° ou 270°)
        elements.tangentPoint.style.display = 'none';
        elements.projTanLine.style.display = 'none';
        elements.tangentExtension.style.display = 'none';
    }
    
    // Desenhar Arco do Ângulo
    // Formula para arco SVG (A rx ry x-axis-rotation large-arc-flag sweep-flag x y)
    const arcRadius = 35;
    const largeArcFlag = currentAngle > 180 ? 1 : 0;
    
    // Para 360° ou 0°, o arco some no SVG se usarmos coordenadas idênticas de início e fim.
    // Usamos um truque limitando a 359.9° no desenho do arco.
    const drawAngle = currentAngle === 360 ? 359.9 : currentAngle;
    const drawRad = degreesToRadians(drawAngle);
    
    const arcX = 220 + arcRadius * Math.cos(drawRad);
    const arcY = 220 - arcRadius * Math.sin(drawRad);
    
    if (currentAngle === 0) {
        elements.angleArc.setAttribute('d', 'M 255 220'); // Ponto vazio
    } else {
        elements.angleArc.setAttribute('d', `M 255 220 A ${arcRadius} ${arcRadius} 0 ${largeArcFlag} 0 ${arcX} ${arcY}`);
    }
    
    // Posicionar o símbolo θ (theta) no meio do arco (ângulo médio / bissecriz)
    const bisectorRad = degreesToRadians(currentAngle / 2);
    const labelDistance = 50;
    elements.angleLabelSvg.setAttribute('x', 220 + labelDistance * Math.cos(bisectorRad));
    elements.angleLabelSvg.setAttribute('y', 220 - labelDistance * Math.sin(bisectorRad) + 5); // +5 para centralizar verticalmente
    
    // 5. Atualizar Informações de Texto
    elements.statDegrees.textContent = `${displayAngle}°`;
    
    // Radianos fracionários ou decimais
    const radDecimal = rad.toFixed(3);
    elements.statRadiansDecimal.textContent = `${radDecimal} rad`;
    
    // Valores numéricos decimais dos eixos
    elements.statSin.textContent = sinVal.toFixed(3);
    elements.statCos.textContent = cosVal.toFixed(3);
    
    if (isTanDefined) {
        elements.statTan.textContent = tanVal.toFixed(3);
    } else {
        elements.statTan.textContent = "Indefinida";
    }
    
    elements.statQuadrant.textContent = quadrantName;
    elements.statQuadrantCoords.textContent = quadrantCoords;
    
    // Atualizar fórmulas pedagógicas detalhadas no painel lateral
    updateMathFormulaDetails(displayAngle, sinVal, cosVal, tanVal, isTanDefined, radDecimal);
    
    // Atualizar passo a passo das fórmulas explicativas
    updateStepByStepCalculations(displayAngle, sinVal, cosVal, tanVal, isTanDefined, radDecimal);
    
    // 6. Atualizar Gráfico Canvas
    drawChart();
    
    // 7. Sincronizar botões de Ângulos Notáveis
    updateNotableAngleButtons(displayAngle);
}

/**
 * Formata as relações matemáticas detalhadas com frações exatas quando
 * o ângulo selecionado for um ângulo notável da trigonometria.
 */
function updateMathFormulaDetails(angle, sin, cos, tan, isTanDefined, radDec) {
    // Busca se o ângulo está cadastrado nos notáveis
    const notable = NOTABLE_VALUES[angle];
    
    if (notable) {
        elements.statRadians.textContent = `${notable.rad} rad`;
        elements.mathSinRel.textContent = `sen(${angle}°) = ${notable.sin}`;
        elements.mathCosRel.textContent = `cos(${angle}°) = ${notable.cos}`;
        
        if (notable.tan === "Indefinida") {
            elements.mathTanRel.textContent = `tan(${angle}°) = ∄ (Não existe)`;
        } else {
            elements.mathTanRel.textContent = `tan(${angle}°) = ${notable.tan}`;
        }
    } else {
        // Se for um ângulo qualquer, mostra a representação decimal genérica
        const radFrac = formatDecimalToPi(angle);
        elements.statRadians.textContent = radFrac;
        
        elements.mathSinRel.textContent = `sen(${angle}°) ≈ ${sin.toFixed(4)}`;
        elements.mathCosRel.textContent = `cos(${angle}°) ≈ ${cos.toFixed(4)}`;
        
        if (isTanDefined) {
            elements.mathTanRel.textContent = `tan(${angle}°) ≈ ${tan.toFixed(4)}`;
        } else {
            elements.mathTanRel.textContent = `tan(${angle}°) = Indefinida`;
        }
    }
}

/**
 * Atualiza o painel didático mostrando o passo a passo com os números atuais do ângulo
 */
function updateStepByStepCalculations(angle, sinVal, cosVal, tanVal, isTanDefined, radDecimal) {
    const notable = NOTABLE_VALUES[angle];
    
    // --- PASSO 1: Radianos ---
    let radCalcHtml = "";
    if (angle === 0) {
        radCalcHtml = `0&deg; &times; <div class="fraction"><span class="numerator">&pi;</span><span class="denominator">180&deg;</span></div> = 0 rad`;
    } else if (angle === 360) {
        radCalcHtml = `360&deg; &times; <div class="fraction"><span class="numerator">&pi;</span><span class="denominator">180&deg;</span></div> = 2&pi; &approx; 6.283 rad`;
    } else {
        const simplifiedPi = formatDecimalToPi(angle).replace(" rad", "");
        let fractionHtml = "";
        if (simplifiedPi === "π") {
            fractionHtml = "&pi;";
        } else if (simplifiedPi.includes("/")) {
            const parts = simplifiedPi.split("/");
            fractionHtml = `<div class="fraction"><span class="numerator">${parts[0]}</span><span class="denominator">${parts[1]}</span></div>`;
        } else {
            fractionHtml = simplifiedPi;
        }
        
        radCalcHtml = `${angle}&deg; &times; <div class="fraction"><span class="numerator">&pi;</span><span class="denominator">180&deg;</span></div> = ${fractionHtml} &approx; ${radDecimal} rad`;
    }
    elements.stepCalcRad.innerHTML = radCalcHtml;
    
    // --- PASSO 2: Seno e Cosseno ---
    let coordsCalcHtml = "";
    if (notable) {
        coordsCalcHtml = `cos(${angle}&deg;) = X = <span class="val-cos font-semibold">${notable.cos}</span> (${cosVal.toFixed(3)}) &nbsp;|&nbsp; sen(${angle}&deg;) = Y = <span class="val-sin font-semibold">${notable.sin}</span> (${sinVal.toFixed(3)})`;
    } else {
        coordsCalcHtml = `cos(${angle}&deg;) = X &approx; <span class="val-cos font-semibold">${cosVal.toFixed(3)}</span> &nbsp;|&nbsp; sen(${angle}&deg;) = Y &approx; <span class="val-sin font-semibold">${sinVal.toFixed(3)}</span>`;
    }
    elements.stepCalcCoords.innerHTML = coordsCalcHtml;
    
    // --- PASSO 3: Tangente ---
    let tanCalcHtml = "";
    if (isTanDefined) {
        if (notable) {
            tanCalcHtml = `tan(${angle}&deg;) = <div class="fraction"><span class="numerator">Y</span><span class="denominator">X</span></div> = <div class="fraction"><span class="numerator">${notable.sin}</span><span class="denominator">${notable.cos}</span></div> = <span class="val-tan font-semibold">${notable.tan}</span>`;
            if (notable.tan !== "0" && notable.tan !== "1" && notable.tan !== "-1") {
                tanCalcHtml += ` (&approx; ${tanVal.toFixed(3)})`;
            }
        } else {
            tanCalcHtml = `tan(${angle}&deg;) = <div class="fraction"><span class="numerator">Y</span><span class="denominator">X</span></div> = <div class="fraction"><span class="numerator">${sinVal.toFixed(3)}</span><span class="denominator">${cosVal.toFixed(3)}</span></div> &approx; <span class="val-tan font-semibold">${tanVal.toFixed(3)}</span>`;
        }
    } else {
        tanCalcHtml = `tan(${angle}&deg;) = <div class="fraction"><span class="numerator">Y</span><span class="denominator">X</span></div> = <div class="fraction"><span class="numerator">${sinVal.toFixed(0)}</span><span class="denominator">0.000</span></div> = <span class="val-tan font-semibold" style="color: var(--color-cos)">Indefinida (Divisão por zero!)</span>`;
    }
    elements.stepCalcTan.innerHTML = tanCalcHtml;
}

/**
 * Função didática para aproximar radianos decimais em frações de PI.
 */
function formatDecimalToPi(deg) {
    if (deg === 0) return "0 rad";
    
    // Simplifica a fração deg/180
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    const divisor = gcd(deg, 180);
    
    const num = deg / divisor;
    const den = 180 / divisor;
    
    const numStr = num === 1 ? "π" : `${num}π`;
    const denStr = den === 1 ? "" : `/${den}`;
    
    return `${numStr}${denStr} rad`;
}

/**
 * Adiciona a classe 'active' ao botão do ângulo correspondente
 */
function updateNotableAngleButtons(displayAngle) {
    const buttons = elements.notableAnglesContainer.querySelectorAll('.btn-notable');
    buttons.forEach(btn => {
        const btnAngle = parseInt(btn.getAttribute('data-angle'));
        if (btnAngle === displayAngle) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// --- DESENHO DO GRÁFICO (HTML5 CANVAS) ---
function initCanvas() {
    // Redimensionamento responsivo do Canvas de acordo com o tamanho do container
    const resizeCanvas = () => {
        const width = elements.canvas.parentElement.clientWidth;
        elements.canvas.width = width * window.devicePixelRatio;
        elements.canvas.height = 180 * window.devicePixelRatio;
        elements.canvas.style.width = `${width}px`;
        elements.canvas.style.height = `180px`;
        drawChart();
    };
    
    window.addEventListener('resize', resizeCanvas);
    // Pequeno atraso para garantir render correto do layout CSS
    setTimeout(resizeCanvas, 50);
}

function drawChart() {
    const canvas = elements.canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Ajuste de escala para telas retina (alta densidade de pixels)
    ctx.resetTransform();
    const pixelRatio = window.devicePixelRatio || 1;
    ctx.scale(pixelRatio, pixelRatio);
    
    const width = canvas.width / pixelRatio;
    const height = canvas.height / pixelRatio;
    
    // Limpar o canvas
    ctx.clearRect(0, 0, width, height);
    
    // Definir as cores com base no tema ativo (através das variáveis CSS)
    const isDark = document.body.getAttribute('data-theme') !== 'light';
    const axisColor = isDark ? '#475569' : '#cbd5e1';
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? 'rgba(71, 85, 105, 0.2)' : 'rgba(203, 213, 225, 0.4)';
    const sinColor = '#10b981';
    const cosColor = '#f43f5e';
    const primaryColor = '#6366f1';
    
    // Margens do gráfico
    const paddingLeft = 30;
    const paddingRight = 15;
    const paddingTop = 20;
    const paddingBottom = 20;
    
    const graphWidth = width - paddingLeft - paddingRight;
    const graphHeight = height - paddingTop - paddingBottom;
    const centerY = paddingTop + graphHeight / 2; // Linha do zero
    
    // Funções auxiliares de mapeamento (matemático -> pixel)
    // Converte o ângulo (0-360) para coordenadas de pixel X
    const getPixelX = (angle) => paddingLeft + (angle / 360) * graphWidth;
    // Converte o valor (-1.2 a 1.2) para coordenadas de pixel Y
    const getPixelY = (val) => centerY - val * (graphHeight / 2.4); // 2.4 garante margem de 1.2 para cima e para baixo
    
    // 1. Desenhar Linhas de Grade e Eixos de Referência (Y = 1, Y = -1)
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    
    // Grade horizontal em +1 e -1
    ctx.beginPath();
    ctx.moveTo(getPixelX(0), getPixelY(1));
    ctx.lineTo(getPixelX(360), getPixelY(1));
    ctx.moveTo(getPixelX(0), getPixelY(-1));
    ctx.lineTo(getPixelX(360), getPixelY(-1));
    ctx.stroke();
    
    // 2. Desenhar Eixos X (Central) e Y (Esquerdo)
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([]);
    
    ctx.beginPath();
    // Eixo X
    ctx.moveTo(paddingLeft, centerY);
    ctx.lineTo(width - paddingRight, centerY);
    // Eixo Y
    ctx.moveTo(paddingLeft, paddingTop);
    ctx.lineTo(paddingLeft, height - paddingBottom);
    ctx.stroke();
    
    // Setas dos Eixos
    ctx.fillStyle = axisColor;
    ctx.beginPath();
    // Seta Eixo X
    ctx.moveTo(width - paddingRight, centerY - 3);
    ctx.lineTo(width - paddingRight + 5, centerY);
    ctx.lineTo(width - paddingRight, centerY + 3);
    // Seta Eixo Y
    ctx.moveTo(paddingLeft - 3, paddingTop);
    ctx.lineTo(paddingLeft, paddingTop - 5);
    ctx.lineTo(paddingLeft + 3, paddingTop);
    ctx.fill();
    
    // 3. Adicionar Rótulos de Texto do Gráfico
    ctx.fillStyle = textColor;
    ctx.font = '10px Outfit, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    
    // Rótulos do eixo Y
    ctx.fillText('1', paddingLeft - 5, getPixelY(1));
    ctx.fillText('0', paddingLeft - 5, centerY);
    ctx.fillText('-1', paddingLeft - 5, getPixelY(-1));
    
    // Rótulos do eixo X (ângulos)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const xLabels = [90, 180, 270, 360];
    xLabels.forEach(lblAngle => {
        ctx.fillText(`${lblAngle}°`, getPixelX(lblAngle), centerY + 6);
    });
    
    // 4. Desenhar Curva do Seno (y = sen(x))
    ctx.beginPath();
    ctx.strokeStyle = sinColor;
    ctx.lineWidth = 2.5;
    for (let a = 0; a <= 360; a++) {
        const x = getPixelX(a);
        const y = getPixelY(Math.sin(degreesToRadians(a)));
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    // 5. Desenhar Curva do Cosseno (y = cos(x))
    ctx.beginPath();
    ctx.strokeStyle = cosColor;
    ctx.lineWidth = 2.5;
    for (let a = 0; a <= 360; a++) {
        const x = getPixelX(a);
        const y = getPixelY(Math.cos(degreesToRadians(a)));
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    // 6. Linha Vertical Indicadora do Ângulo Atual
    const cursorX = getPixelX(currentAngle);
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    
    ctx.beginPath();
    ctx.moveTo(cursorX, paddingTop - 5);
    ctx.lineTo(cursorX, height - paddingBottom);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // 7. Pontos Marcadores no Gráfico (Interseção com as curvas)
    const currentSin = Math.sin(degreesToRadians(currentAngle));
    const currentCos = Math.cos(degreesToRadians(currentAngle));
    
    // Marcador Seno
    ctx.fillStyle = sinColor;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cursorX, getPixelY(currentSin), 5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    
    // Marcador Cosseno
    ctx.fillStyle = cosColor;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cursorX, getPixelY(currentCos), 5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
}

// --- CONTROLES DE ROTAÇÃO E ANIMAÇÃO ---
function startAnimation() {
    isPlaying = true;
    elements.playBtnText.textContent = "Pausar Rotação";
    elements.btnPlayPause.classList.remove('btn-primary');
    elements.btnPlayPause.classList.add('btn-accent');
    
    // Alterna os ícones play/pause
    elements.btnPlayPause.querySelector('.play-icon').classList.add('hidden');
    elements.btnPlayPause.querySelector('.pause-icon').classList.remove('hidden');
    
    lastFrameTime = performance.now();
    animationFrameId = requestAnimationFrame(animationLoop);
}

function stopAnimation() {
    isPlaying = false;
    elements.playBtnText.textContent = "Girar Automaticamente";
    elements.btnPlayPause.classList.remove('btn-accent');
    elements.btnPlayPause.classList.add('btn-primary');
    
    // Alterna os ícones play/pause
    elements.btnPlayPause.querySelector('.play-icon').classList.remove('hidden');
    elements.btnPlayPause.querySelector('.pause-icon').classList.add('hidden');
    
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

function animationLoop(timestamp) {
    if (!isPlaying) return;
    
    // Calcula o tempo decorrido desde o último frame (delta-time)
    // Isso garante que a animação rode na mesma velocidade em telas de 60Hz, 120Hz ou superior
    const delta = timestamp - lastFrameTime;
    lastFrameTime = timestamp;
    
    // Determina a taxa de incremento de ângulo por milissegundo baseado na velocidade selecionada
    let degPerMs = 0.012; // Lenta (~12 graus por segundo)
    if (animationSpeed === 'medium') degPerMs = 0.036; // Média (~36 graus por segundo)
    if (animationSpeed === 'fast') degPerMs = 0.075;   // Rápida (~75 graus por segundo)
    
    // Incrementa o ângulo suavemente
    currentAngle += degPerMs * delta;
    
    // Mantém o ângulo no intervalo [0, 360)
    if (currentAngle >= 360) {
        currentAngle -= 360;
    }
    
    // Atualiza a interface diretamente (mantendo o valor float em currentAngle para evitar travamentos)
    updateUI();
    
    animationFrameId = requestAnimationFrame(animationLoop);
}

/**
 * Função intermediária para atualizar o ângulo garantindo limites
 */
function updateUIWithAngle(angle) {
    // Tratar limites numéricos
    let processedAngle = angle;
    if (processedAngle < 0) processedAngle = 360 + (processedAngle % 360);
    processedAngle = Math.round(processedAngle) % 361; // aceita até 360
    
    if (processedAngle > 360) processedAngle = 0;
    
    currentAngle = processedAngle;
    updateUI();
}

// --- DRAG AND DROP (ARRASTE DIRETO NO CÍRCULO SVG) ---
/**
 * Lógica matemática para capturar o clique ou toque no SVG e traduzir 
 * em um ângulo em relação ao centro (220, 220).
 * Usamos a função arcotangente (Math.atan2) para encontrar o ângulo.
 */
function handleSvgInteraction(e) {
    // Obtém as coordenadas da caixa delimitadora do SVG
    const rect = elements.svg.getBoundingClientRect();
    
    // Captura a coordenada do mouse ou do toque mobile
    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    const clientY = e.clientY || (e.touches && e.touches[0].clientY);
    
    if (clientX === undefined || clientY === undefined) return;
    
    // Transforma a posição física do clique do mouse para a escala interna do SVG (440x440)
    const relativeX = (clientX - rect.left) * (440 / rect.width);
    const relativeY = (clientY - rect.top) * (440 / rect.height);
    
    // Distância do ponto clicado em relação ao centro do círculo (220, 220)
    const dx = relativeX - 220;
    const dy = 220 - relativeY; // Inverte Y pois o Y do SVG cresce para baixo
    
    // Calcula o ângulo em radianos usando atan2(y, x)
    let angleRad = Math.atan2(dy, dx);
    
    // Garante que o ângulo seja positivo (de 0 a 2PI)
    if (angleRad < 0) {
        angleRad += 2 * Math.PI;
    }
    
    // Converte de Radianos para Graus
    let angleDeg = Math.round(angleRad * (180 / Math.PI));
    
    // Trata limite de 360 graus
    if (angleDeg === 360) angleDeg = 0;
    
    // Se a animação estava tocando, pausa para priorizar o arraste manual do usuário
    if (isPlaying) stopAnimation();
    
    // Atualiza a tela com o novo ângulo gerado
    updateUIWithAngle(angleDeg);
}

// --- HISTÓRICO DE ÂNGULOS VISUALIZADOS ---
function addToHistory(angle) {
    // Impede duplicações consecutivas
    if (recentHistory.length > 0 && recentHistory[0] === angle) return;
    
    // Remove o ângulo se ele já existir em outra posição para trazê-lo para o topo
    recentHistory = recentHistory.filter(item => item !== angle);
    
    // Insere no início do array
    recentHistory.unshift(angle);
    
    // Mantém no máximo 5 elementos
    if (recentHistory.length > 5) {
        recentHistory.pop();
    }
    
    // Salva e renderiza
    localStorage.setItem('trig-history', JSON.stringify(recentHistory));
    renderHistory();
}

function renderHistory() {
    const container = elements.historyContainer;
    container.innerHTML = '';
    
    if (recentHistory.length === 0) {
        container.innerHTML = '<li class="history-empty">Nenhum ângulo visualizado ainda</li>';
        return;
    }
    
    recentHistory.forEach(angle => {
        const li = document.createElement('li');
        li.className = 'history-item';
        li.textContent = `${angle}°`;
        li.title = `Clique para definir o círculo em ${angle}°`;
        li.addEventListener('click', () => {
            if (isPlaying) stopAnimation();
            updateUIWithAngle(angle);
        });
        container.appendChild(li);
    });
}

function clearHistory() {
    recentHistory = [];
    localStorage.removeItem('trig-history');
    renderHistory();
}

// --- MÓDULO DE QUIZ: TESTAR CONHECIMENTO E CONQUISTAS ---
const quizData = {
    // Perguntas baseadas nos ângulos notáveis
    trigQuestions: [
        { angle: 30, func: "seno", ans: "1/2", dist: ["√3/2", "√2/2", "-1/2"], cat: "value" },
        { angle: 45, func: "seno", ans: "√2/2", dist: ["1/2", "√3/2", "1"], cat: "value" },
        { angle: 60, func: "seno", ans: "√3/2", dist: ["1/2", "√2/2", "-√3/2"], cat: "value" },
        { angle: 90, func: "seno", ans: "1", dist: ["0", "-1", "Indefinida"], cat: "value" },
        { angle: 180, func: "seno", ans: "0", dist: ["1", "-1", "1/2"], cat: "value" },
        { angle: 270, func: "seno", ans: "-1", dist: ["0", "1", "Indefinida"], cat: "value" },
        
        { angle: 30, func: "cosseno", ans: "√3/2", dist: ["1/2", "√2/2", "-√3/2"], cat: "value" },
        { angle: 45, func: "cosseno", ans: "√2/2", dist: ["1/2", "√3/2", "1"], cat: "value" },
        { angle: 60, func: "cosseno", ans: "1/2", dist: ["√3/2", "√2/2", "-1/2"], cat: "value" },
        { angle: 90, func: "cosseno", ans: "0", dist: ["1", "-1", "Indefinida"], cat: "value" },
        { angle: 180, func: "cosseno", ans: "-1", dist: ["0", "1", "√3/2"], cat: "value" },
        { angle: 270, func: "cosseno", ans: "0", dist: ["-1", "1", "Indefinida"], cat: "value" },
        
        { angle: 30, func: "tangente", ans: "√3/3", dist: ["√3", "1", "0"], cat: "value" },
        { angle: 45, func: "tangente", ans: "1", dist: ["√2/2", "√3", "Indefinida"], cat: "value" },
        { angle: 60, func: "tangente", ans: "√3", dist: ["√3/3", "1", "-√3"], cat: "value" },
        { angle: 90, func: "tangente", ans: "Indefinida", dist: ["1", "0", "-1"], cat: "value" },
        { angle: 180, func: "tangente", ans: "0", dist: ["-1", "1", "Indefinida"], cat: "value" },
        { angle: 270, func: "tangente", ans: "Indefinida", dist: ["0", "-1", "1"], cat: "value" },
    ],
    // Perguntas de Quadrantes
    quadrantQuestions: [
        { angle: 45, ans: "1º Quadrante", dist: ["2º Quadrante", "3º Quadrante", "4º Quadrante"], cat: "quad" },
        { angle: 120, ans: "2º Quadrante", dist: ["1º Quadrante", "3º Quadrante", "4º Quadrante"], cat: "quad" },
        { angle: 150, ans: "2º Quadrante", dist: ["1º Quadrante", "3º Quadrante", "4º Quadrante"], cat: "quad" },
        { angle: 225, ans: "3º Quadrante", dist: ["1º Quadrante", "2º Quadrante", "4º Quadrante"], cat: "quad" },
        { angle: 240, ans: "3º Quadrante", dist: ["2º Quadrante", "4º Quadrante", "Eixo Y Negativo"], cat: "quad" },
        { angle: 315, ans: "4º Quadrante", dist: ["1º Quadrante", "2º Quadrante", "3º Quadrante"], cat: "quad" },
        { angle: 330, ans: "4º Quadrante", dist: ["1º Quadrante", "3º Quadrante", "Eixo X Positivo"], cat: "quad" },
        { angle: 90, ans: "Eixo Y Positivo", dist: ["1º Quadrante", "2º Quadrante", "Eixo X Positivo"], cat: "quad" },
        { angle: 180, ans: "Eixo X Negativo", dist: ["2º Quadrante", "3º Quadrante", "Eixo Y Positivo"], cat: "quad" }
    ],
    // Conversão para Radianos
    radianQuestions: [
        { angle: 30, ans: "π/6", dist: ["π/4", "π/3", "π/2"], cat: "rad" },
        { angle: 45, ans: "π/4", dist: ["π/6", "π/3", "π/2"], cat: "rad" },
        { angle: 60, ans: "π/3", dist: ["π/6", "π/4", "π/2"], cat: "rad" },
        { angle: 90, ans: "π/2", dist: ["π/3", "π", "2π"], cat: "rad" },
        { angle: 180, ans: "π", dist: ["π/2", "3π/2", "2π"], cat: "rad" },
        { angle: 270, ans: "3π/2", dist: ["π/2", "π", "2π"], cat: "rad" },
        { angle: 360, ans: "2π", dist: ["π", "3π/2", "4π"], cat: "rad" }
    ]
};

function generateQuizQuestion() {
    // Escolhe aleatoriamente uma categoria de perguntas: 50% trig, 30% quadrante, 20% radianos
    const rand = Math.random();
    let questionPool = [];
    let questionText = "";
    let correctAns = "";
    let options = [];
    let currentItem = null;
    
    if (rand < 0.5) {
        // Categoria: Valor de Seno, Cosseno ou Tangente
        questionPool = quizData.trigQuestions;
        currentItem = questionPool[Math.floor(Math.random() * questionPool.length)];
        questionText = `Qual é o valor do ${currentItem.func} de ${currentItem.angle}°?`;
        correctAns = currentItem.ans;
        options = [correctAns, ...currentItem.dist];
    } else if (rand < 0.8) {
        // Categoria: Identificação de Quadrante
        questionPool = quizData.quadrantQuestions;
        currentItem = questionPool[Math.floor(Math.random() * questionPool.length)];
        questionText = `Em qual quadrante (ou eixo) está localizado o ângulo de ${currentItem.angle}°?`;
        correctAns = currentItem.ans;
        options = [correctAns, ...currentItem.dist];
    } else {
        // Categoria: Conversão de Graus para Radianos
        questionPool = quizData.radianQuestions;
        currentItem = questionPool[Math.floor(Math.random() * questionPool.length)];
        questionText = `O ângulo de ${currentItem.angle}° equivale a qual medida em radianos?`;
        correctAns = currentItem.ans;
        options = [correctAns, ...currentItem.dist];
    }
    
    // Embaralha as alternativas (Algoritmo Fisher-Yates)
    for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
    }
    
    currentQuizQuestion = {
        question: questionText,
        options: options,
        correctAnswer: correctAns,
        category: currentItem.cat,
        angle: currentItem.angle
    };
}

function startQuiz() {
    elements.btnStartQuiz.classList.add('hidden');
    elements.quizOptionsContainer.classList.remove('hidden');
    
    // Zera pontos da rodada
    streakCount = 0;
    quadrantStreak = 0;
    
    loadNextQuestion();
}

function loadNextQuestion() {
    // Esconde feedback anterior
    elements.quizFeedback.classList.add('hidden');
    elements.btnNextQuestion.classList.add('hidden');
    
    // Gera nova pergunta
    generateQuizQuestion();
    
    // Atualiza texto na tela
    elements.quizQuestionContainer.querySelector('.question-instruction').textContent = "Pergunta:";
    elements.quizQuestionText.textContent = currentQuizQuestion.question;
    
    // Renderiza botões de alternativas
    elements.quizOptionsContainer.innerHTML = '';
    currentQuizQuestion.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'btn-option';
        btn.innerHTML = opt;
        btn.addEventListener('click', () => selectAnswer(btn, opt));
        elements.quizOptionsContainer.appendChild(btn);
    });
}

function selectAnswer(selectedButton, selectedValue) {
    // Desativa cliques nas outras alternativas para evitar respostas múltiplas
    const buttons = elements.quizOptionsContainer.querySelectorAll('.btn-option');
    buttons.forEach(btn => btn.disabled = true);
    
    const isCorrect = selectedValue === currentQuizQuestion.correctAnswer;
    
    // Destaque visual
    if (isCorrect) {
        selectedButton.classList.add('correct');
        showQuizFeedback(true, `Correto! Muito bem.`);
        
        // Atualiza pontuação e recordes
        let score = parseInt(elements.quizScore.textContent) + 10;
        elements.quizScore.textContent = score;
        
        const highscore = parseInt(elements.quizHighScore.textContent);
        if (score > highscore) {
            elements.quizHighScore.textContent = score;
            localStorage.setItem('trig-quiz-highscore', score);
        }
        
        // Atualiza streaks para conquistas
        streakCount++;
        totalCorrectAnswers++;
        if (currentQuizQuestion.category === 'quad') {
            quadrantStreak++;
        }
        
        // Desbloqueia e verifica conquistas
        checkAchievements();
    } else {
        selectedButton.classList.add('incorrect');
        // Encontra o botão que tinha a resposta certa para mostrar ao usuário
        buttons.forEach(btn => {
            if (btn.innerHTML === currentQuizQuestion.correctAnswer) {
                btn.classList.add('correct');
            }
        });
        
        showQuizFeedback(false, `Incorreto. A resposta certa era ${currentQuizQuestion.correctAnswer}.`);
        
        // Reseta sequências de acertos (streak)
        streakCount = 0;
        quadrantStreak = 0;
    }
    
    // Mostra botão de próxima
    elements.btnNextQuestion.classList.remove('hidden');
    
    // Move o círculo trigonométrico para o ângulo da pergunta (Didática Integrada)
    // Isso faz o círculo "ensinar" visualmente o porquê da resposta!
    if (isPlaying) stopAnimation();
    updateUIWithAngle(currentQuizQuestion.angle);
}

function showQuizFeedback(isCorrect, message) {
    const box = elements.quizFeedback;
    box.classList.remove('hidden', 'correct-box', 'incorrect-box');
    
    if (isCorrect) {
        box.classList.add('correct-box');
        elements.feedbackIcon.textContent = "✅";
        elements.feedbackMessage.textContent = message;
    } else {
        box.classList.add('incorrect-box');
        elements.feedbackIcon.textContent = "❌";
        elements.feedbackMessage.textContent = message;
    }
}

// --- CONQUISTAS (ACHIEVEMENTS) ---
const achievementList = {
    'badge-first-correct': { id: 'badge-first-correct', unlocked: false },
    'badge-notable-master': { id: 'badge-notable-master', unlocked: false },
    'badge-streak-5': { id: 'badge-streak-5', unlocked: false },
    'badge-quadrant-expert': { id: 'badge-quadrant-expert', unlocked: false },
    'badge-perfect-10': { id: 'badge-perfect-10', unlocked: false }
};

function loadAchievements() {
    const saved = localStorage.getItem('trig-achievements');
    if (saved) {
        const data = JSON.parse(saved);
        Object.keys(data).forEach(key => {
            if (data[key].unlocked) {
                achievementList[key].unlocked = true;
                const element = document.getElementById(key);
                if (element) {
                    element.classList.remove('locked');
                }
            }
        });
    }
}

function checkAchievements() {
    let changed = false;
    
    // 1. Primeiro Passo (Acerte 1)
    if (!achievementList['badge-first-correct'].unlocked && totalCorrectAnswers >= 1) {
        unlockAchievement('badge-first-correct');
        changed = true;
    }
    
    // 2. Mestre Notável (Acerte 1 pergunta sobre valores trigonométricos de ângulos notáveis)
    if (!achievementList['badge-notable-master'].unlocked && currentQuizQuestion.category === 'value') {
        unlockAchievement('badge-notable-master');
        changed = true;
    }
    
    // 3. Sequência de 5 acertos seguidos
    if (!achievementList['badge-streak-5'].unlocked && streakCount >= 5) {
        unlockAchievement('badge-streak-5');
        changed = true;
    }
    
    // 4. Especialista em Quadrantes (3 seguidas sobre quadrantes)
    if (!achievementList['badge-quadrant-expert'].unlocked && quadrantStreak >= 3) {
        unlockAchievement('badge-quadrant-expert');
        changed = true;
    }
    
    // 5. Total de 10 acertos
    if (!achievementList['badge-perfect-10'].unlocked && totalCorrectAnswers >= 10) {
        unlockAchievement('badge-perfect-10');
        changed = true;
    }
    
    if (changed) {
        localStorage.setItem('trig-achievements', JSON.stringify(achievementList));
    }
}

function unlockAchievement(id) {
    achievementList[id].unlocked = true;
    const element = document.getElementById(id);
    if (element) {
        element.classList.remove('locked');
        element.classList.add('unlocked-pulse');
        
        // Remove animação de pulso após 3 segundos
        setTimeout(() => {
            element.classList.remove('unlocked-pulse');
        }, 4000);
    }
}

// --- CONFIGURAÇÃO DOS EVENTOS (EVENT LISTENERS) ---
function registerEventListeners() {
    // 1. Slider de Ângulo
    elements.slider.addEventListener('input', (e) => {
        if (isPlaying) stopAnimation();
        const angle = parseInt(e.target.value);
        updateUIWithAngle(angle);
    });
    
    // Adicionar ao histórico somente quando o usuário soltar o controle deslizante (fim do arraste)
    elements.slider.addEventListener('change', (e) => {
        const angle = parseInt(e.target.value);
        addToHistory(angle);
    });
    
    // 2. Campo Numérico de Ângulo
    elements.numberInput.addEventListener('change', (e) => {
        if (isPlaying) stopAnimation();
        let angle = parseInt(e.target.value);
        if (isNaN(angle)) angle = 0;
        updateUIWithAngle(angle);
        addToHistory(currentAngle); // Adiciona ao histórico o ângulo final computado
    });
    
    // 3. Botões de Ajuste Fino (+ e -)
    elements.btnDegMinus.addEventListener('click', () => {
        if (isPlaying) stopAnimation();
        updateUIWithAngle(currentAngle - 1);
        addToHistory(currentAngle);
    });
    
    elements.btnDegPlus.addEventListener('click', () => {
        if (isPlaying) stopAnimation();
        updateUIWithAngle(currentAngle + 1);
        addToHistory(currentAngle);
    });
    
    // 4. Controles de Animação
    elements.btnPlayPause.addEventListener('click', () => {
        if (isPlaying) {
            stopAnimation();
        } else {
            startAnimation();
        }
    });
    
    // Velocidades da Animação
    elements.speedButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove classe ativa dos outros botões
            elements.speedButtons.forEach(b => b.classList.remove('active'));
            
            // Ativa o botão clicado
            btn.classList.add('active');
            
            // Define a velocidade no estado global
            animationSpeed = btn.getAttribute('data-speed');
        });
    });
    
    // 5. Interações por Clique/Toque no Círculo SVG (Arraste do Ponto)
    const onStartDrag = (e) => {
        isDragging = true;
        handleSvgInteraction(e);
        e.preventDefault(); // Evita scroll do celular ao arrastar
    };
    
    const onDrag = (e) => {
        if (isDragging) {
            handleSvgInteraction(e);
        }
    };
    
    const onEndDrag = () => {
        if (isDragging) {
            isDragging = false;
            addToHistory(currentAngle); // Registra no histórico ao terminar o arraste
        }
    };
    
    // Eventos mouse no SVG
    elements.svg.addEventListener('mousedown', onStartDrag);
    document.addEventListener('mousemove', onDrag);
    document.addEventListener('mouseup', onEndDrag);
    
    // Eventos touch para dispositivos móveis
    elements.svg.addEventListener('touchstart', onStartDrag, { passive: false });
    document.addEventListener('touchmove', onDrag, { passive: false });
    document.addEventListener('touchend', onEndDrag);
    
    // 6. Cliques nos Ângulos Notáveis (Configurações Rápidas)
    const notableBtns = elements.notableAnglesContainer.querySelectorAll('.btn-notable');
    notableBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (isPlaying) stopAnimation();
            const angle = parseInt(btn.getAttribute('data-angle'));
            updateUIWithAngle(angle);
            addToHistory(angle);
        });
    });
    
    // Limpar Histórico
    elements.btnClearHistory.addEventListener('click', clearHistory);
    
    // 7. Controles de Quiz
    elements.btnStartQuiz.addEventListener('click', startQuiz);
    elements.btnNextQuestion.addEventListener('click', loadNextQuestion);
    
    // 8. Alternador de Tema
    elements.themeToggle.addEventListener('click', toggleTheme);
}
