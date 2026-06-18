const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const port = 3002;

const db = new sqlite3.Database('./database.db', (err) => {
    if (err) console.error('Erro ao conectar ao banco:', err.message);
    else console.log('Banco de dados SQLite3 conectado.');
});

db.run(`CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    preco REAL NOT NULL
)`);

// === ESTILOS GLOBAIS: TEMA ARCADE 8-BITS ===
const globalStyles = `
    <style>
        /* Importando fonte pixelada clássica de video game */
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');
        
        body {
            font-family: 'Press Start 2P', cursive;
            background-color: #000000; /* Fundo preto absoluto de terminal/arcade */
            color: #39ff14; /* Verde neon clássico */
            margin: 0;
            padding: 40px;
            min-height: 100vh;
            text-align: center;
            overflow-x: hidden;
            text-transform: uppercase; /* Textos em caixa alta ficam mais retrô */
        }
        h1, h2 {
            color: #ff00ff; /* Magenta neon */
            text-shadow: 4px 4px 0px #00ffff; /* Sombra ciano sólida (efeito 3D retrô) */
            margin-bottom: 30px;
            line-height: 1.5;
        }
        hr {
            border: 0;
            height: 4px;
            background-color: #39ff14;
            margin-bottom: 40px;
        }
        .btn-container {
            display: flex;
            justify-content: center;
            gap: 30px;
            margin-bottom: 40px;
            min-height: 80px;
            position: relative;
        }
        
        /* Botões em formato de blocos de 8-bits */
        button {
            font-family: 'Press Start 2P', cursive;
            background: #000000;
            color: #00ffff;
            border: 4px solid #00ffff;
            padding: 15px 20px;
            font-size: 12px;
            cursor: pointer;
            box-shadow: 6px 6px 0px #00ffff; /* Sombra sólida no estilo pixel */
            transition: all 0.1s;
        }
        button:active {
            box-shadow: 2px 2px 0px #00ffff; /* Efeito de ser pressionado */
            transform: translate(4px, 4px);
        }
        button:hover {
            background: #00ffff;
            color: #000000;
        }
        
        /* Botão de limpar com cores de "Game Over" / Perigo */
        .btn-limpar {
            color: #ff0000;
            border-color: #ff0000;
            box-shadow: 6px 6px 0px #ff0000;
        }
        .btn-limpar:active {
            box-shadow: 2px 2px 0px #ff0000;
        }
        .btn-limpar:hover {
            background: #ff0000;
            color: #000000;
        }
        
        /* Tabela Pixelada */
        table {
            width: 80%;
            margin: 0 auto;
            border-collapse: collapse;
            background: #000000;
            border: 4px solid #39ff14;
            font-size: 10px; /* Fonte menor para caber na tabela pixelada */
            line-height: 1.8;
        }
        th, td {
            padding: 15px;
            border-bottom: 2px dashed #39ff14; /* Linha tracejada */
            border-right: 2px dashed #39ff14;
        }
        th:last-child, td:last-child {
            border-right: none;
        }
        th {
            background: #111111;
            color: #ff00ff;
        }
        tr:hover {
            background: #1a1a1a;
        }
        
        .fujao {
            transition: left 0.1s linear, top 0.1s linear; /* Fuga mais "dura" e robótica */
        }
        
        /* Controles de Música */
        #controles-musica {
            position: fixed; top: 20px; right: 20px; 
            background: #000000;
            padding: 15px; 
            border: 4px solid #ff00ff;
            z-index: 1000; 
            display: flex; gap: 15px; align-items: center; 
            box-shadow: 4px 4px 0px #ff00ff;
        }
        #controles-musica span {
            font-size: 10px;
        }
        #controles-musica button { 
            padding: 8px 10px; font-size: 10px; 
            box-shadow: 3px 3px 0px #00ffff;
            border-width: 2px;
        }
        #controles-musica button:active {
            box-shadow: 1px 1px 0px #00ffff;
            transform: translate(2px, 2px);
        }
        #player-escondido { position: fixed; bottom: -1000px; }
    </style>
`;

function gerarHTML(modoPacifico) {
    return `
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <title>Express 8-Bits</title>
            ${globalStyles}
        </head>
        <body>
            <div id="controles-musica">
                <span style="color: #39ff14;">[BGM]</span>
                <button onclick="player.playVideo()">PLAY</button>
                <button onclick="player.pauseVideo()">STOP</button>
            </div>

            <h1>${modoPacifico ? 'MODO PACIFICO ON' : 'DESAFIO EXPRESS: SQLITE'}</h1>
            <hr>
            
            <div class="btn-container">
                <button class="${modoPacifico ? '' : 'fujao'}" onclick="fazerAcao('/popular-poucos')">INSERIR POUCOS</button>
                <button class="${modoPacifico ? '' : 'fujao'}" onclick="fazerAcao('/popular-muitos')">INSERIR MUITOS</button>
                <button class="btn-limpar ${modoPacifico ? '' : 'fujao'}" onclick="fazerAcao('/limpar-banco')">WIPE DATABASE</button>
            </div>
            
            <h2 style="font-size: 16px; text-shadow: 2px 2px 0px #00ffff;">DADOS INJETADOS:</h2>
            <div id="tabela-container">
                <p style="color: #ff00ff;">CARREGANDO BANCO DE DADOS...</p>
            </div>

            <div id="player-escondido"><div id="ytplayer"></div></div>

            <script>
                let player;
                function onYouTubeIframeAPIReady() {
                    player = new YT.Player('ytplayer', {
                        height: '200',
                        width: '200',
                        videoId: 'U7qhZAn1_VY', 
                        playerVars: { 
                            'autoplay': 1, 
                            'controls': 0, 
                            'loop': 1, 
                            'playlist': 'U7qhZAn1_VY' 
                        }
                    });
                }
                
                let tag = document.createElement('script');
                tag.src = "https://www.youtube.com/iframe_api";
                let firstScriptTag = document.getElementsByTagName('script')[0];
                firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

                async function carregarTabela() {
                    const res = await fetch('/api/produtos');
                    const rows = await res.json();
                    const container = document.getElementById('tabela-container');
                    
                    if (rows.length === 0) {
                        container.innerHTML = '<p style="color: #39ff14; animation: blink 1s infinite;">> BANCO VAZIO_ PRESSIONE UM BOTAO.</p>';
                    } else {
                        let html = '<table><tr><th>ID</th><th>PRODUTO</th><th>PRECO</th></tr>';
                        rows.forEach(item => {
                            html += \`<tr><td>\${item.id}</td><td>\${item.nome}</td><td>R$ \${item.preco.toFixed(2)}</td></tr>\`;
                        });
                        html += '</table>';
                        container.innerHTML = html;
                    }
                }

                async function fazerAcao(rota) {
                    await fetch(rota); 
                    carregarTabela();  
                }

                carregarTabela();

                ${modoPacifico ? '' : `
                const botoes = document.querySelectorAll('.fujao');
                botoes.forEach(btn => {
                    btn.addEventListener('mouseover', function() {
                        const maxX = window.innerWidth - this.offsetWidth - 20;
                        const maxY = window.innerHeight - this.offsetHeight - 20;
                        this.style.position = 'fixed';
                        this.style.left = Math.floor(Math.random() * maxX) + 'px';
                        this.style.top = Math.floor(Math.random() * maxY) + 'px';
                    });
                });
                `}
            </script>
            <style>
                @keyframes blink { 0% { opacity: 1; } 50% { opacity: 0; } 100% { opacity: 1; } }
            </style>
        </body>
        </html>
    `;
}

// === ROTAS ===
app.get('/', (req, res) => res.send(gerarHTML(false))); 
app.get('/Por_favor', (req, res) => res.send(gerarHTML(true))); 

// === ROTAS DE API ===
app.get('/api/produtos', (req, res) => {
    db.all("SELECT * FROM produtos", [], (err, rows) => {
        if (err) return res.status(500).json([]);
        res.json(rows);
    });
});

app.get('/popular-poucos', (req, res) => {
    const stmt = db.prepare("INSERT INTO produtos (nome, preco) VALUES (?, ?)");
    stmt.run("Caderno Universitario", 19.90);
    stmt.run("Caneta Esferografica", 2.50, () => {
        res.json({ success: true }); 
    });
    stmt.finalize();
});
app.get('/popular-muitos', (req, res) => {
    const stmt = db.prepare("INSERT INTO produtos (nome, preco) VALUES (?, ?)");
    for (let i = 1; i <= 15; i++) {
        stmt.run(`ITEM AUTOMATIZADO ${String.fromCharCode(64 + i)}`, 12.50 * i);
    }
    stmt.finalize();
    res.json({ success: true });
});

app.get('/limpar-banco', (req, res) => {
    db.run("DELETE FROM produtos", [], (err) => res.json({ success: true }));
});

app.listen(port, () => console.log(`Servidor rodando em http://localhost:${port}`));