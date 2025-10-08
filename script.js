const xuxa = document.getElementById('xuxa');
const bgContainer = document.getElementById('bg-container');

let deslocamento = 0;
let andando = false;
let pulando = false;

const velocidadeWalk = 5;
const velocidadeRun = 10;
let velocidadeAtual = velocidadeWalk;

let idleInterval = null;
let usandoIdle2 = false;

let animInterval = null;
let frameAtual = 0;

const walkFrames = ['walk1.png', 'walk2.png', 'walk3.png', 'walk4.png', 'walk5.png'];
const runFrames = ['run1.png', 'run2.png', 'run3.png', 'run4.png', 'run5.png', 'run6.png'];
const jumpFrames = ['jump1.png', 'jump2.png'];
let spritesAtuais = walkFrames;

const larguraCenario = 800;
let totalCenarios = 3;
let larguraTotal = larguraCenario * totalCenarios;

// Permitir andar 200px além do fim do cenário 3
let maxDeslocamento = -(larguraCenario * (totalCenarios - 1)) - 200;

let noCenario5 = false;
let voltarPara = 3; // controla para qual cenário voltar (3, 2, 1)

function iniciarIdleAnimacao() {
    if (idleInterval) return;
    idleInterval = setInterval(() => {
        xuxa.style.backgroundImage = usandoIdle2 ? "url('idle.png')" : "url('idle-2.png')";
        usandoIdle2 = !usandoIdle2;
    }, 500);
}

function pararIdleAnimacao() {
    clearInterval(idleInterval);
    idleInterval = null;
    usandoIdle2 = false;
    xuxa.style.backgroundImage = "url('idle.png')";
}

function iniciarAnimacao(tipo) {
    pararIdleAnimacao();
    pararAnimacao();

    if (tipo === 'run') {
        spritesAtuais = runFrames;
        velocidadeAtual = velocidadeRun;
    } else if (tipo === 'jump') {
        spritesAtuais = jumpFrames;
    } else {
        spritesAtuais = walkFrames;
        velocidadeAtual = velocidadeWalk;
    }

    animInterval = setInterval(() => {
        xuxa.style.backgroundImage = `url('${spritesAtuais[frameAtual]}')`;
        frameAtual = (frameAtual + 1) % spritesAtuais.length;
    }, tipo === 'run' ? 70 : tipo === 'jump' ? 120 : 150);
}

function pararAnimacao() {
    clearInterval(animInterval);
    animInterval = null;
    frameAtual = 0;
    xuxa.style.backgroundImage = "url('idle.png')";
}

function irParaCenario5() {
    document.removeEventListener('keydown', controleTeclado);
    xuxa.style.opacity = '0';

    setTimeout(() => {
        bgContainer.innerHTML = `
            <div class="cenario-parte" style="background-image: url('cenario5.png');"></div>
            <div class="cenario-parte" style="background-image: url('cenario5.png');"></div>
            <div class="cenario-parte" style="background-image: url('cenario5.png');"></div>
        `;

        totalCenarios = 3;
        larguraTotal = larguraCenario * totalCenarios;
        maxDeslocamento = -(larguraCenario * (totalCenarios - 1));
        deslocamento = 0;
        bgContainer.style.transition = 'none';
        bgContainer.style.transform = `translateX(${deslocamento}px)`;

        setTimeout(() => {
            xuxa.style.opacity = '1';
            noCenario5 = true;
            voltarPara = 3;
            document.addEventListener('keydown', controleTeclado);
            pararAnimacao();
            iniciarIdleAnimacao();
        }, 500);
    }, 500);
}

function voltarCenario() {
    document.removeEventListener('keydown', controleTeclado);
    xuxa.style.opacity = '0';

    setTimeout(() => {
        if (voltarPara === 3) {
            bgContainer.innerHTML = `
                <div class="cenario-parte" style="background-image: url('cenario1.png');"></div>
                <div class="cenario-parte" style="background-image: url('cenario2.png');"></div>
                <div class="cenario-parte" style="background-image: url('cenario3.png');"></div>
            `;
            totalCenarios = 3;
            larguraTotal = larguraCenario * totalCenarios;
            maxDeslocamento = -(larguraCenario * (totalCenarios - 1)) - 200;
            deslocamento = -larguraCenario * 2; // posição no início do cenário 3
            bgContainer.style.transition = 'none';
            bgContainer.style.transform = `translateX(${deslocamento}px)`;
            voltarPara = 2;
        } else if (voltarPara === 2) {
            bgContainer.innerHTML = `
                <div class="cenario-parte" style="background-image: url('cenario3.png');"></div>
                <div class="cenario-parte" style="background-image: url('cenario2.png');"></div>
            `;
            totalCenarios = 2;
            larguraTotal = larguraCenario * totalCenarios;
            maxDeslocamento = -(larguraCenario * (totalCenarios - 1));
            deslocamento = -larguraCenario;
            bgContainer.style.transition = 'none';
            bgContainer.style.transform = `translateX(${deslocamento}px)`;
            voltarPara = 1;
        } else {
            bgContainer.innerHTML = `
                <div class="cenario-parte" style="background-image: url('cenario3.png');"></div>
            `;
            totalCenarios = 1;
            larguraTotal = larguraCenario * totalCenarios;
            maxDeslocamento = 0;
            deslocamento = 0;
            bgContainer.style.transition = 'none';
            bgContainer.style.transform = `translateX(${deslocamento}px)`;
            noCenario5 = false;
            voltarPara = 3;
        }

        setTimeout(() => {
            xuxa.style.opacity = '1';
            document.addEventListener('keydown', controleTeclado);
            pararAnimacao();
            iniciarIdleAnimacao();
        }, 500);
    }, 500);
}

function controleTeclado(e) {
    const tecla = e.key.toLowerCase();
    const shiftAtivado = e.shiftKey;
    const tipo = shiftAtivado ? 'run' : 'walk';

    if (['arrowup', 'w', ' '].includes(tecla) && !pulando) {
        pulando = true;
        iniciarAnimacao('jump');
        xuxa.style.transition = 'bottom 0.2s ease-out';
        xuxa.style.bottom = '220px';

        setTimeout(() => {
            xuxa.style.bottom = '60px';
            xuxa.style.transition = 'bottom 0.2s ease-in';

            setTimeout(() => {
                pulando = false;
                pararAnimacao();
                iniciarIdleAnimacao();

                if (!noCenario5 && deslocamento <= maxDeslocamento + 200) {
                    irParaCenario5();
                } else if (noCenario5) {
                    voltarCenario();
                }
            }, 200);
        }, 200);
        return;
    }

    if (!['arrowright', 'arrowleft', 'a', 'd'].includes(tecla) || pulando) return;

    if (!andando) {
        andando = true;
        iniciarAnimacao(tipo);
    }

    if (tecla === 'arrowright' || tecla === 'd') {
        deslocamento = Math.max(deslocamento - velocidadeAtual, maxDeslocamento);
        bgContainer.style.transform = `translateX(${deslocamento}px)`;
        xuxa.style.transform = 'scaleX(1)';
    }

    if (tecla === 'arrowleft' || tecla === 'a') {
        deslocamento = Math.min(deslocamento + velocidadeAtual, 0);
        bgContainer.style.transform = `translateX(${deslocamento}px)`;
        xuxa.style.transform = 'scaleX(-1)';
    }

    clearTimeout(xuxa._idleTimeout);
    xuxa._idleTimeout = setTimeout(() => {
        andando = false;
        pararAnimacao();
        iniciarIdleAnimacao();
    }, 200);
}

function atualizarVida(porcentagem) {
    const barra = document.getElementById('vida-barra');
    barra.style.width = `${porcentagem}%`;
}

// Inicialização
xuxa.style.opacity = '1';
document.addEventListener('keydown', controleTeclado);
iniciarIdleAnimacao();
atualizarVida(75);
