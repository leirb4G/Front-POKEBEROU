// --- CONSTANTES E CONFIGURAÇÕES ---
const baseImgFront = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";
const baseImgBack = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/";

// Tabela Oficial de Tipos
const TYPE_CHART = {
    normal: { rock: 0.5, ghost: 0, steel: 0.5 },
    fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
    water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
    electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
    grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
    ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
    fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
    poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
    ground: { fire: 2, water: 1, electric: 2, grass: 0.5, ice: 1, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
    flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
    psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
    bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
    rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
    ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
    dragon: { dragon: 2, steel: 0.5, fairy: 0 },
    dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
    steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
    fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 }
};

// Variáveis de Estado
let todosPokemons = [];
let playerTeam = [];
let rivalTeam = [];
let pIndex = 0; 
let rIndex = 0; 
let trocaObrigatoria = false;

// Auxiliar de mensagens
function escreverMensagem(texto) {
    const box = document.getElementById('messageBox');
    if(box) box.innerText = texto;
}

function colorirBarra(percent) {
    if(percent > 50) return '#48f870';
    if(percent > 20) return '#f8d030';
    return '#f85838';
}

function fugir() {
    window.location.href = 'selecionar-time.html';
}

// --- PÁGINA 1: SELECIONAR TIME ---
async function carregarTelaSelecionarTime() {
    try {
        const response = await fetch('http://localhost:8080/team');
        const times = await response.json();
        
        const container = document.getElementById('teamContainer');
        container.innerHTML = '';

        if(times.length === 0) {
            escreverMensagem("Nenhum time encontrado. Crie um novo!");
            return;
        }

        times.forEach(time => {
            const btn = document.createElement('button');
            btn.className = 'action-btn';
            btn.innerText = `▶ ${time.team_name}`;
            btn.onclick = () => selecionarTime(time.id_team, time.team_name);
            container.appendChild(btn);
        });

        escreverMensagem("Selecione um time para batalhar!");
    } catch (error) {
        escreverMensagem("Erro ao conectar com o banco de dados.");
    }
}

function selecionarTime(id, nome) {
    localStorage.setItem('timeSelecionadoParaCombate', id);
    escreverMensagem(`Time ${nome} selecionado! Indo para a arena...`);
    setTimeout(() => { window.location.href = 'combate.html'; }, 1500);
}

function novoTime() {
    window.location.href = 'criar-time.html';
}

// --- PÁGINA 2: CRIAR TIME ---
async function carregarTelaCriarTime() {
    try {
        const res = await fetch('http://localhost:8080/pokemon');
        let data = await res.json();
        
        // Ordena em Ordem Alfabética
        todosPokemons = data.sort((a, b) => a.pokemon_name.localeCompare(b.pokemon_name));
        
        preencherSelects();
        escreverMensagem("Escolha os membros do seu novo time!");
    } catch (error) {
        escreverMensagem("Erro ao carregar os Pokémons do banco.");
    }
}

function preencherSelects() {
    const selects = ['poke1', 'poke2', 'poke3', 'poke4', 'poke5', 'poke6'];
    selects.forEach(id => {
        const sel = document.getElementById(id);
        if(sel) {
            todosPokemons.forEach(p => {
                const opt = document.createElement('option');
                opt.value = p.id_pokemon;
                opt.innerText = p.pokemon_name;
                sel.appendChild(opt);
            });
        }
    });
}

async function salvarTime() {
    const nome = document.getElementById('teamName').value.trim();
    if (!nome) return escreverMensagem("Você precisa dar um nome ao time!");

    const novoTime = {
        team_name: nome,
        pokemon1: parseInt(document.getElementById('poke1').value),
        pokemon2: parseInt(document.getElementById('poke2').value),
        pokemon3: parseInt(document.getElementById('poke3').value),
        pokemon4: parseInt(document.getElementById('poke4').value),
        pokemon5: parseInt(document.getElementById('poke5').value),
        pokemon6: parseInt(document.getElementById('poke6').value)
    };

    if (Object.values(novoTime).slice(1).every(id => id === 0)) {
        return escreverMensagem("Escolha pelo menos 1 Pokémon para o time!");
    }

    escreverMensagem("Salvando time no PC do Bill...");

    try {
        const response = await fetch('http://localhost:8080/team', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(novoTime)
        });

        if (response.ok) {
            escreverMensagem("Time salvo com sucesso!");
            setTimeout(() => { window.location.href = 'selecionar-time.html'; }, 1500);
        } else {
            escreverMensagem("Erro ao salvar o time.");
        }
    } catch (error) {
        escreverMensagem("Falha na comunicação com o servidor.");
    }
}

// --- PÁGINA 3: COMBATE ---
async function carregarTelaCombate() {
    const idTime = localStorage.getItem('timeSelecionadoParaCombate');
    if (!idTime) {
        alert("Nenhum time selecionado!");
        return fugir();
    }

    escreverMensagem("Preparando batalha...");

    try {
        const resPokes = await fetch('http://localhost:8080/pokemon');
        todosPokemons = await resPokes.json();

        const resTeams = await fetch('http://localhost:8080/team');
        const times = await resTeams.json();
        
        const timeJogador = times.find(t => t.id_team == idTime);
        let timesRestantes = times.filter(t => t.id_team != idTime);
        if(!timeJogador) return fugir();

        let timeRival = timesRestantes.length > 0 ? timesRestantes[Math.floor(Math.random() * timesRestantes.length)] : timeJogador;

        playerTeam = await montarTimeCompleto(timeJogador);
        rivalTeam = await montarTimeCompleto(timeRival);

        if(playerTeam.length === 0 || rivalTeam.length === 0) return fugir();

        iniciarBatalha(timeRival.team_name);
    } catch (error) {
        escreverMensagem("Erro ao conectar com o banco.");
    }
}

async function montarTimeCompleto(teamEntity) {
    let team = [];
    const ids = [teamEntity.pokemon1, teamEntity.pokemon2, teamEntity.pokemon3, teamEntity.pokemon4, teamEntity.pokemon5, teamEntity.pokemon6].filter(id => id > 0);
    
    for (let id of ids) {
        let pokeData = todosPokemons.find(p => p.id_pokemon === id);
        if (pokeData) {
            let pokeObj = { ...pokeData, maxHp: pokeData.hp, currentHp: pokeData.hp, loadedMoves: [] };
            const moveIds = [pokeObj.move1, pokeObj.move2, pokeObj.move3, pokeObj.move4].filter(m => m > 0);
            for(let mId of moveIds) {
                pokeObj.loadedMoves.push(await carregarGolpe(mId));
            }
            if(pokeObj.loadedMoves.length === 0) pokeObj.loadedMoves.push({ name: "STRUGGLE", power: 40, type: "normal" });
            team.push(pokeObj);
        }
    }
    return team;
}

async function carregarGolpe(moveId) {
    const cacheKey = 'move_v2_' + moveId;
    if (localStorage.getItem(cacheKey)) return JSON.parse(localStorage.getItem(cacheKey));
    try {
        const res = await fetch(`https://pokeapi.co/api/v2/move/${moveId}`);
        const data = await res.json();
        const moveData = { name: data.name.replace('-', ' '), power: data.power || 30, type: data.type.name };
        localStorage.setItem(cacheKey, JSON.stringify(moveData));
        return moveData;
    } catch (e) {
        return { name: "TACKLE", power: 40, type: "normal" };
    }
}

function iniciarBatalha(nomeRival) {
    escreverMensagem(`PKMN TRAINER ${nomeRival.toUpperCase()} quer batalhar! Vai, ${playerTeam[pIndex].pokemon_name.toUpperCase()}!`);
    atualizarTelaCombate();
    renderizarGolpesJogador();
}

function atualizarTelaCombate() {
    let activeRival = rivalTeam[rIndex];
    let activePlayer = playerTeam[pIndex];

    document.getElementById('enemyName').innerText = activeRival.pokemon_name;
    document.getElementById('enemyImg').src = `${baseImgFront}${activeRival.id_pokemon}.png`;
    let ePct = (activeRival.currentHp / activeRival.maxHp) * 100;
    document.getElementById('enemyHpBar').style.width = `${ePct}%`;
    document.getElementById('enemyHpBar').style.background = colorirBarra(ePct);

    document.getElementById('playerName').innerText = activePlayer.pokemon_name;
    document.getElementById('playerImg').src = `${baseImgBack}${activePlayer.id_pokemon}.png`;
    let pPct = (activePlayer.currentHp / activePlayer.maxHp) * 100;
    document.getElementById('playerHpBar').style.width = `${pPct}%`;
    document.getElementById('playerHpBar').style.background = colorirBarra(pPct);
    document.getElementById('playerHpText').innerText = `${activePlayer.currentHp}/${activePlayer.maxHp}`;
}

function renderizarGolpesJogador() {
    const container = document.getElementById('movesContainer');
    container.innerHTML = '';
    playerTeam[pIndex].loadedMoves.forEach(move => {
        const btn = document.createElement('button');
        btn.className = 'action-btn';
        btn.innerText = move.name;
        btn.onclick = () => processarTurno(move);
        container.appendChild(btn);
    });
}

function travarBotoes(estado) {
    document.querySelectorAll('.action-btn').forEach(b => b.disabled = estado);
}

function getEffectiveness(attackType, defenseType) {
    if (!attackType || !defenseType) return 1;
    let chart = TYPE_CHART[attackType.toLowerCase()];
    if (chart && chart[defenseType.toLowerCase()] !== undefined) {
        return chart[defenseType.toLowerCase()];
    }
    return 1;
}

function calcularDanoAvancado(atacante, defensor, golpe) {
    let danoBase = Math.floor((((22 * golpe.power * (atacante.atk / defensor.def)) / 50) + 2));
    let stab = (golpe.type === atacante.type1 || golpe.type === atacante.type2) ? 1.5 : 1;
    let typeMultiplier = getEffectiveness(golpe.type, defensor.type1) * getEffectiveness(golpe.type, defensor.type2);
    let random = (Math.floor(Math.random() * 16) + 85) / 100; 
    
    let danoFinal = Math.floor(danoBase * stab * typeMultiplier * random);
    if(danoFinal === 0 && typeMultiplier > 0) danoFinal = 1;
    return { dano: danoFinal, multiplier: typeMultiplier };
}

async function processarTurno(golpeEscolhido) {
    travarBotoes(true);
    let player = playerTeam[pIndex];
    let rival = rivalTeam[rIndex];

    let resultP = calcularDanoAvancado(player, rival, golpeEscolhido);
    rival.currentHp = Math.max(0, rival.currentHp - resultP.dano);
    
    let msgType = resultP.multiplier > 1 ? " É super efetivo!" : (resultP.multiplier < 1 && resultP.multiplier > 0 ? " Não é muito efetivo..." : (resultP.multiplier === 0 ? " Não teve efeito!" : ""));

    escreverMensagem(`${player.pokemon_name} usou ${golpeEscolhido.name}!${msgType}`);
    atualizarTelaCombate();

    if (rival.currentHp === 0) return setTimeout(verificarQuedaRival, 2500);

    setTimeout(() => {
        let golpeRival = rival.loadedMoves[Math.floor(Math.random() * rival.loadedMoves.length)];
        let resultR = calcularDanoAvancado(rival, player, golpeRival);
        player.currentHp = Math.max(0, player.currentHp - resultR.dano);

        let msgTypeR = resultR.multiplier > 1 ? " É super efetivo!" : (resultR.multiplier < 1 && resultR.multiplier > 0 ? " Não é muito efetivo..." : (resultR.multiplier === 0 ? " Não teve efeito!" : ""));

        escreverMensagem(`Inimigo ${rival.pokemon_name} usou ${golpeRival.name}!${msgTypeR}`);
        atualizarTelaCombate();

        if (player.currentHp === 0) setTimeout(verificarQuedaJogador, 2500);
        else setTimeout(() => { escreverMensagem("O que você vai fazer?"); travarBotoes(false); }, 1500);
    }, 2500);
}

function verificarQuedaRival() {
    escreverMensagem(`Inimigo ${rivalTeam[rIndex].pokemon_name} desmaiou!`);
    let proxInimigo = rivalTeam.findIndex(p => p.currentHp > 0);
    if (proxInimigo !== -1) {
        setTimeout(() => {
            rIndex = proxInimigo;
            escreverMensagem(`Rival enviou ${rivalTeam[rIndex].pokemon_name}!`);
            atualizarTelaCombate();
            setTimeout(() => { escreverMensagem("O que você vai fazer?"); travarBotoes(false); }, 1500);
        }, 2000);
    } else {
        setTimeout(() => { escreverMensagem(`Você derrotou o Treinador Rival!`); setTimeout(fugir, 3000); }, 2000);
    }
}

function verificarQuedaJogador() {
    escreverMensagem(`${playerTeam[pIndex].pokemon_name} desmaiou!`);
    if (playerTeam.some(p => p.currentHp > 0)) {
        trocaObrigatoria = true;
        document.getElementById('btnCancelSwitch').style.display = 'none';
        setTimeout(abrirMenuTroca, 2000);
    } else {
        setTimeout(() => { escreverMensagem(`Você ficou sem Pokémons. Você perdeu!`); setTimeout(fugir, 3000); }, 2000);
    }
}

function abrirMenuTroca() {
    const menu = document.getElementById('switchMenu');
    const lista = document.getElementById('switchList');
    lista.innerHTML = '';

    playerTeam.forEach((poke, index) => {
        const div = document.createElement('div');
        div.className = `switch-item ${poke.currentHp === 0 ? 'fainted' : ''}`;
        let hpBarW = (poke.currentHp / poke.maxHp) * 100;
        
        div.innerHTML = `
            <img src="${baseImgFront}${poke.id_pokemon}.png">
            <div class="switch-info">
                <strong>${poke.pokemon_name}</strong> ${index === pIndex ? '(Ativo)' : ''}
                <div style="width: 100%; height: 6px; background: #383838; margin-top: 5px; border-radius:3px; overflow:hidden;">
                    <div style="width: ${hpBarW}%; height: 100%; background: ${colorirBarra(hpBarW)};"></div>
                </div>
                <div style="font-size: 8px; margin-top: 4px;">HP: ${poke.currentHp}/${poke.maxHp}</div>
            </div>
        `;
        if (poke.currentHp > 0 && index !== pIndex) div.onclick = () => efetuarTroca(index);
        lista.appendChild(div);
    });

    document.getElementById('btnCancelSwitch').style.display = trocaObrigatoria ? 'none' : 'block';
    menu.style.display = 'flex';
}

function fecharMenuTroca() { 
    if (!trocaObrigatoria) document.getElementById('switchMenu').style.display = 'none'; 
}

function efetuarTroca(novoIndex) {
    document.getElementById('switchMenu').style.display = 'none';
    pIndex = novoIndex;
    
    escreverMensagem(`Vai, ${playerTeam[pIndex].pokemon_name}!`);
    atualizarTelaCombate();
    renderizarGolpesJogador();

    if (trocaObrigatoria) {
        trocaObrigatoria = false;
        setTimeout(() => { escreverMensagem("O que você vai fazer?"); travarBotoes(false); }, 1500);
    } else {
        travarBotoes(true);
        setTimeout(() => {
            let rival = rivalTeam[rIndex];
            let player = playerTeam[pIndex];
            let golpeRival = rival.loadedMoves[Math.floor(Math.random() * rival.loadedMoves.length)];
            let resultR = calcularDanoAvancado(rival, player, golpeRival);
            player.currentHp = Math.max(0, player.currentHp - resultR.dano);

            escreverMensagem(`Inimigo ${rival.pokemon_name} usou ${golpeRival.name}!`);
            atualizarTelaCombate();

            if (player.currentHp === 0) setTimeout(verificarQuedaJogador, 2000);
            else setTimeout(() => { escreverMensagem("O que você vai fazer?"); travarBotoes(false); }, 1500);
        }, 2000);
    }
}