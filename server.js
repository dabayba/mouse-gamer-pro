/*
  Project: MouseGamerPRO
  Version: 4.1.0
  Endpoint_Target: ws://[PC_IP]:8080
  Last_Updated: 2026-09-02
  Author: Antigraviti
*/

const WebSocket = require('ws');
const http      = require('http');
const fs        = require('fs');
const path      = require('path');
const { spawn } = require('child_process');
const os        = require('os');
const QRCode    = require('qrcode');

let PORT = 8080;
process.title = 'MOUSE_GAMER_PRO_v4';

console.clear();
console.log('\x1b[32m');
console.log('████████████████████████████████████████');
console.log('█   MOUSE GAMER PRO  v4.1              █');
console.log('█   Antigraviti © 2026                 █');
console.log('████████████████████████████████████████');
console.log('\x1b[0m');

// ─── HELPER: IP LOCAL ─────────────────────────
function getLocalIP() {
    for (const ifaces of Object.values(os.networkInterfaces())) {
        for (const i of ifaces) {
            if (i.family === 'IPv4' && !i.internal) return i.address;
        }
    }
    return 'localhost';
}

// ─── MIME TYPES ───────────────────────────────
const MIME = {
    '.html':        'text/html',
    '.js':          'text/javascript',
    '.css':         'text/css',
    '.json':        'application/json',
    '.png':         'image/png',
    '.ico':         'image/x-icon',
    '.webmanifest': 'application/manifest+json',
    '.svg':         'image/svg+xml'
};

// ─── HTTP SERVER ─────────────────────────────
const server = http.createServer(async (req, res) => {
    const headers = { 'Access-Control-Allow-Origin': '*' };

    // Ping
    if (req.url === '/ping') {
        res.writeHead(200, { ...headers, 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ status: 'ok', time: Date.now() }));
    }

    // Status
    if (req.url === '/status') {
        res.writeHead(200, { ...headers, 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ clients: wss.clients.size, uptime: process.uptime(), version: '4.1.0' }));
    }

    // QR Code — devuelve imagen PNG con la URL para conectar
    if (req.url.startsWith('/qr')) {
        try {
            const ip  = getLocalIP();
            // Utiliza el puerto actual en lugar de PORT fijo
            const currentPort = server.address().port;
            const url = `http://${ip}:${currentPort}`;
            const buf = await QRCode.toBuffer(url, {
                type:          'png',
                width:         300,
                margin:        2,
                color: { dark: '#C8FF00', light: '#000000' }
            });
            res.writeHead(200, { ...headers, 'Content-Type': 'image/png' });
            return res.end(buf);
        } catch (e) {
            res.writeHead(500); return res.end('QR Error');
        }
    }

    // Archivos estáticos
    const filePath    = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
    const ext         = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(err.code === 'ENOENT' ? 404 : 500);
            res.end(err.code === 'ENOENT' ? '404 NOT FOUND' : 'SERVER ERROR');
        } else {
            res.writeHead(200, { ...headers, 'Content-Type': contentType });
            res.end(content);
        }
    });
});

// ─── WEBSOCKET ────────────────────────────────
const wss = new WebSocket.Server({ server });
wss.on('error', (err) => { /* Ignore wss error to prevent crash during port scanning */ });

// ─── POWERSHELL ENGINE ────────────────────────
const ps = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', '-'], {
    stdio: ['pipe', 'inherit', 'inherit']
});
ps.on('error', err => console.error('PS Error:', err.message));
ps.stdin.on('error', err => console.error('PS Stdin:', err.message));

setTimeout(() => {
    ps.stdin.write(`
Add-Type -AssemblyName System.Windows.Forms;
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public class WinAPI {
    [DllImport("user32.dll")] public static extern void mouse_event(uint f,int x,int y,uint d,int e);
    [DllImport("user32.dll")] public static extern void keybd_event(byte vk,byte sc,uint f,int e);
    public const uint MOVE=1,LDOWN=2,LUP=4,RDOWN=8,RUP=16,MDOWN=32,MUP=64,WHEEL=2048,KUP=2;
}
'@;
function TypeKey($k)  { try{[System.Windows.Forms.SendKeys]::SendWait($k)}catch{} };
function PressKey($v) { try{[WinAPI]::keybd_event([byte]$v,0,0,0);Start-Sleep -ms 40;[WinAPI]::keybd_event([byte]$v,0,[WinAPI]::KUP,0)}catch{} };
function ComboKey($m,$k) {
    try{
        [WinAPI]::keybd_event([byte]$m,0,0,0);Start-Sleep -ms 20;
        [WinAPI]::keybd_event([byte]$k,0,0,0);Start-Sleep -ms 40;
        [WinAPI]::keybd_event([byte]$k,0,[WinAPI]::KUP,0);Start-Sleep -ms 20;
        [WinAPI]::keybd_event([byte]$m,0,[WinAPI]::KUP,0)
    }catch{}
};
function MoveMouse($x,$y) { [WinAPI]::mouse_event([WinAPI]::MOVE,$x,$y,0,0) };
function ClickMouse($b) {
    switch($b){
        "left"   {[WinAPI]::mouse_event([WinAPI]::LDOWN,0,0,0,0);Start-Sleep -ms 30;[WinAPI]::mouse_event([WinAPI]::LUP,0,0,0,0)}
        "right"  {[WinAPI]::mouse_event([WinAPI]::RDOWN,0,0,0,0);Start-Sleep -ms 30;[WinAPI]::mouse_event([WinAPI]::RUP,0,0,0,0)}
        "middle" {[WinAPI]::mouse_event([WinAPI]::MDOWN,0,0,0,0);Start-Sleep -ms 30;[WinAPI]::mouse_event([WinAPI]::MUP,0,0,0,0)}
        "double" {
            [WinAPI]::mouse_event([WinAPI]::LDOWN,0,0,0,0);Start-Sleep -ms 30;[WinAPI]::mouse_event([WinAPI]::LUP,0,0,0,0)
            Start-Sleep -ms 80
            [WinAPI]::mouse_event([WinAPI]::LDOWN,0,0,0,0);Start-Sleep -ms 30;[WinAPI]::mouse_event([WinAPI]::LUP,0,0,0,0)
        }
    }
};
function ScrollMouse($a) { [WinAPI]::mouse_event([WinAPI]::WHEEL,0,0,[uint32]$a,0) };
Write-Host ">>> SISTEMA LISTO v4.1";
\n`);
}, 500);

// ─── WS LOGIC ────────────────────────────────
function heartbeat() { this.isAlive = true; }

wss.on('connection', (ws, req) => {
    const ip = req.socket.remoteAddress;
    ws.isAlive = true;
    ws.on('pong', heartbeat);
    console.log(`\x1b[32m[+] ${ip}\x1b[0m`);
    ws.send(JSON.stringify({ type: 'welcome', v: '4.1.0', host: os.hostname() }));

    ws.on('error', e  => console.log(`[!] WS ${ip}: ${e.message}`));
    ws.on('close', () => console.log(`\x1b[31m[-] ${ip}\x1b[0m`));

    ws.on('message', raw => {
        try {
            const d = JSON.parse(raw);
            if (d.type === 'ping')         { ws.send(JSON.stringify({ type: 'pong', ts: Date.now() })); return; }
            if (d.type === 'key')          ps.stdin.write(`TypeKey "${d.value}"\n`);
            else if (d.type === 'vkey')    ps.stdin.write(`PressKey ${d.value}\n`);
            else if (d.type === 'combo')   ps.stdin.write(`ComboKey ${d.mod} ${d.key}\n`);
            else if (d.type === 'mouse_move')  ps.stdin.write(`MoveMouse ${d.dx} ${d.dy}\n`);
            else if (d.type === 'mouse_click') ps.stdin.write(`ClickMouse "${d.button}"\n`);
            else if (d.type === 'scroll')      ps.stdin.write(`ScrollMouse ${d.amount}\n`);
        } catch {}
    });
});

const hbInt = setInterval(() => {
    wss.clients.forEach(ws => {
        if (!ws.isAlive) return ws.terminate();
        ws.isAlive = false; ws.ping();
    });
}, 10000);
wss.on('close', () => clearInterval(hbInt));

// ─── START ────────────────────────────────────
function startServer(port) {
    server.listen(port, '0.0.0.0', () => {
        const ip = getLocalIP();
        console.log(`\n\x1b[33m[QR]  http://${ip}:${port}/qr\x1b[0m`);
        console.log(`\x1b[36m[URL] http://${ip}:${port}\x1b[0m`);
        console.log('─'.repeat(42));
        fs.writeFileSync(path.join(__dirname, 'port.txt'), port.toString());
    }).on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.log(`\x1b[31m[!] Puerto ${port} ocupado, probando ${port + 1}...\x1b[0m`);
            startServer(port + 1);
        } else {
            console.error(err);
        }
    });
}
startServer(PORT);
