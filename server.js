const WebSocket = require('ws');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const os = require('os');

// UN SOLO PUERTO PARA TODO (Más fácil para el Firewall)
const PORT = 8080;

process.title = "SERVIDOR_MOUSE_GAMER_PRO";

console.clear();
console.log("===========================================");
console.log("   MOUSE GAMER VIRTUAL - SERVIDOR v3.3");
console.log("===========================================");

// 1. SERVIDOR HTTP + WEBSOCKET INTEGRADO
const server = http.createServer((req, res) => {
    if (req.url === '/ping') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('pong');
        return;
    }
    let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
    
    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeTypes = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpg',
        '.ico': 'image/x-icon',
        '.manifest': 'application/manifest+json'
    };

    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if(error.code == 'ENOENT') {
                res.writeHead(404);
                res.end('No encontrado');
            } else {
                res.writeHead(500);
                res.end('Error: ' + error.code);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

const wss = new WebSocket.Server({ server });

// 2. MOTOR POWERSHELL
const ps = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', '-'], {
    stdio: ['pipe', 'inherit', 'inherit']
});

ps.on('error', (err) => console.log('⚠️ PS Error:', err.message));
ps.stdin.on('error', (err) => console.log('⚠️ PS Stdin Error:', err.message));

setTimeout(() => {
    ps.stdin.write(`
        Add-Type -AssemblyName System.Windows.Forms;
        Add-Type -TypeDefinition @'
        using System;
        using System.Runtime.InteropServices;
        public class Mouse {
            [DllImport("user32.dll")]
            public static extern void mouse_event(uint dwFlags, int dx, int dy, uint dwData, int dwExtraInfo);
            public const uint MOUSEEVENTF_MOVE = 0x0001;
            public const uint MOUSEEVENTF_LEFTDOWN = 0x0002;
            public const uint MOUSEEVENTF_LEFTUP = 0x0004;
            public const uint MOUSEEVENTF_RIGHTDOWN = 0x0008;
            public const uint MOUSEEVENTF_RIGHTUP = 0x0010;
        }
        public class Keyboard {
            [DllImport("user32.dll")]
            public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, int dwExtraInfo);
            public const uint KEYEVENTF_KEYUP = 0x0002;
        }
'@;
        function TypeKey($k) {
            try { [System.Windows.Forms.SendKeys]::SendWait($k); } catch {}
        };
        function PressKey($vk) {
            try {
                [Keyboard]::keybd_event([byte]$vk, 0, 0, 0);
                Start-Sleep -Milliseconds 40;
                [Keyboard]::keybd_event([byte]$vk, 0, 2, 0); # 2 is KEYUP
            } catch {}
        };
        function MoveMouse($dx, $dy) {
            [Mouse]::mouse_event([Mouse]::MOUSEEVENTF_MOVE, $dx, $dy, 0, 0);
        };
        function ClickMouse($btn) {
            if ($btn -eq "left") {
                [Mouse]::mouse_event([Mouse]::MOUSEEVENTF_LEFTDOWN, 0, 0, 0, 0);
                Start-Sleep -Milliseconds 30;
                [Mouse]::mouse_event([Mouse]::MOUSEEVENTF_LEFTUP, 0, 0, 0, 0);
            } elseif ($btn -eq "right") {
                [Mouse]::mouse_event([Mouse]::MOUSEEVENTF_RIGHTDOWN, 0, 0, 0, 0);
                Start-Sleep -Milliseconds 30;
                [Mouse]::mouse_event([Mouse]::MOUSEEVENTF_RIGHTUP, 0, 0, 0, 0);
            }
        };
        Write-Host ">>> Sistema de control listo.";
    \n`);
}, 500);

// 3. LOGICA WEBSOCKET CON HEARTBEAT
function heartbeat() {
    this.isAlive = true;
}

wss.on('connection', (ws, req) => {
    const ip = req.socket.remoteAddress;
    ws.isAlive = true;
    ws.on('pong', heartbeat);

    console.log(`✅ DISPOSITIVO CONECTADO desde: ${ip}`);
    
    ws.on('error', (err) => {
        console.log(`⚠️ Error en WebSocket (${ip}):`, err.message);
    });
    
    ws.on('close', () => {
        console.log(`❌ Dispositivo desconectado (${ip})`);
    });

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            if (data.type === 'ping') {
                ws.send(JSON.stringify({ type: 'pong' }));
                return;
            }
            if (data.type === 'key') {
                ps.stdin.write(`TypeKey "${data.value}"\n`);
            } else if (data.type === 'vkey') {
                ps.stdin.write(`PressKey ${data.value}\n`);
            } else if (data.type === 'mouse_move') {
                ps.stdin.write(`MoveMouse ${data.dx} ${data.dy}\n`);
            } else if (data.type === 'mouse_click') {
                ps.stdin.write(`ClickMouse "${data.button}"\n`);
            }
        } catch (e) {}
    });
});

const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
        if (ws.isAlive === false) return ws.terminate();
        ws.isAlive = false;
        ws.ping();
    });
}, 10000);

wss.on('close', () => {
    clearInterval(interval);
});

server.listen(PORT, '0.0.0.0', () => {
    const interfaces = os.networkInterfaces();
    console.log("Servidor iniciado con éxito.");
    console.log("\nENTRA DESDE TU CELULAR A:");
    for (let dev in interfaces) {
        interfaces[dev].forEach((details) => {
            if (details.family === 'IPv4' && !details.internal) {
                console.log(`👉 http://${details.address}:${PORT}`);
            }
        });
    }
    console.log("\n(Asegúrate de estar en el mismo WiFi)");
    console.log("-------------------------------------------");
});
