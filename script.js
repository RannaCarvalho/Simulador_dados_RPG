document.getElementById('roll-button').addEventListener('click', rolarDados);

function rolarDados() {
    const qtd = parseInt(document.getElementById("qtdDados").value);
    const lados = parseInt(document.getElementById("lados").value);
    const modificador = parseInt(document.getElementById("modificador").value);
    const tipoRolagem = document.querySelector('input[name="tipoRolagem"]:checked').value;
    const sidebar = document.getElementById("sidebar");
    const diceContainer = document.getElementById("dice-container");
    let soma = 0;
    
    // Esconde a barra lateral ao começar a rolagem
    sidebar.classList.add('hide-sidebar');
    
    if (window.innerWidth > 768) {
        diceContainer.style.left = '0';
        diceContainer.style.width = '100%';
    } else {
        diceContainer.style.transform = 'translateY(0)';
    }


    document.body.classList.remove('advantage-theme', 'disadvantage-theme', 'dark', 'light');
    
    if (tipoRolagem === 'vantagem') {
        document.body.classList.add('advantage-theme');
    } else if (tipoRolagem === 'desvantagem') {
        document.body.classList.add('disadvantage-theme');
    } else {
        document.body.classList.add('dark');
    }


    diceContainer.innerHTML = "";
    document.getElementById("result-text").innerText = "";
    document.getElementById("total-text").innerText = "";

    const dados = [];
    
    // Calcula a área visível para os dados
    const containerWidth = diceContainer.offsetWidth;
    const containerHeight = diceContainer.offsetHeight;

    for (let i = 0; i < qtd; i++) {
        let valor;
        let rolagemFinal;
        
        if (tipoRolagem === 'normal') {
            rolagemFinal = Math.floor(Math.random() * lados) + 1;
            valor = rolagemFinal;
        } else {
            const dado1 = Math.floor(Math.random() * lados) + 1;
            const dado2 = Math.floor(Math.random() * lados) + 1;
            
            if (tipoRolagem === 'vantagem') {
                rolagemFinal = Math.max(dado1, dado2);
                document.getElementById("result-text").innerText += `(Vantagem: ${dado1}, ${dado2}) `;
            } else {
                rolagemFinal = Math.min(dado1, dado2);
                document.getElementById("result-text").innerText += `(Desvantagem: ${dado1}, ${dado2}) `;
            }
            valor = rolagemFinal;
        }

        soma += valor;
        
        const dadoElement = criarDadoElemento();
        diceContainer.appendChild(dadoElement);

        dados.push({
            element: dadoElement,
            valor: valor,
            lados: lados,
            // Posição inicial aleatória dentro do container
            x: (Math.random() - 0.5) * containerWidth * 0.8,
            y: (Math.random() - 0.5) * containerHeight * 0.8,
            z: 0,
            vx: (Math.random() - 0.5) * 10,
            vy: Math.random() * -10,
            vrx: Math.random() * 10,
            vry: Math.random() * 10,
            done: false
        });
    }

    animarDados(dados, modificador, soma);
}

function criarDadoElemento() {
    const diceCube = document.createElement("div");
    diceCube.classList.add("dice-cube");
    
    const faces = ['front', 'back', 'top', 'bottom', 'left', 'right'];
    for(let i=0; i < faces.length; i++) {
        const face = document.createElement('div');
        face.classList.add('face', faces[i]);
        face.textContent = '?';
        diceCube.appendChild(face);
    }
    
    return diceCube;
}

function animarDados(dados, modificador, somaTotal) {
    const gravity = 0.5;
    const bounceFactor = 0.6;
    const diceContainer = document.getElementById("dice-container");
    const sidebar = document.getElementById("sidebar");
    const containerWidth = diceContainer.offsetWidth;
    const containerHeight = diceContainer.offsetHeight;
    const diceSize = 100;

    const floorY = containerHeight / 3;

    let dadosFinalizados = 0;

    function animar() {
        if (dadosFinalizados === dados.length) {
            document.getElementById("total-text").innerText = "Total: " + (somaTotal + modificador);
            sidebar.classList.remove('hide-sidebar');
            if (window.innerWidth > 768) {
                diceContainer.style.left = '280px';
                diceContainer.style.width = 'calc(100% - 280px)';
            } else {
                diceContainer.style.transform = 'translateY(0)';
            }
            return;
        }

        for (let i = 0; i < dados.length; i++) {
            const dado = dados[i];
            if (dado.done) continue;

            dado.vy += gravity;
            dado.x += dado.vx;
            dado.y += dado.vy;

            dado.vrx += 5;
            dado.vry += 5;

            if (dado.y + diceSize > floorY) {
                dado.y = floorY - diceSize;
                dado.vy *= -bounceFactor;
                dado.vx *= bounceFactor;
                
                dado.vrx *= bounceFactor;
                dado.vry *= bounceFactor;

                if (Math.abs(dado.vy) < 0.5 && Math.abs(dado.vx) < 0.5) {
                    dado.done = true;
                    dadosFinalizados++;
                }
            }

            const minX = -containerWidth / 2 + diceSize / 2;
            const maxX = containerWidth / 2 - diceSize / 2;

            if (dado.x < minX) {
                dado.x = minX;
                dado.vx *= -bounceFactor;
            } else if (dado.x > maxX) {
                dado.x = maxX;
                dado.vx *= -bounceFactor;
            }

            const faces = dado.element.querySelectorAll('.face');
            if (dado.done) {
                faces.forEach(face => {
                    face.textContent = dado.valor;
                    face.classList.remove('crit-fail', 'crit-hit');
                    if (dado.valor === 1) {
                        face.classList.add('crit-fail');
                    } else if (dado.valor === dado.lados) {
                        face.classList.add('crit-hit');
                    }
                });
            }

            dado.element.style.transform = `translateX(${dado.x}px) translateY(${dado.y}px) rotateX(${dado.vrx}deg) rotateY(${dado.vry}deg)`;
        }

        requestAnimationFrame(animar);
    }

    animar();
}