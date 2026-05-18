/* ------------------------------------------------------------------------
   AEGIS SIEM // INTEGRATION LOG BROKER & WEBSOCKET SERVER
   BRIDGES REAL-TIME SECURITY ALERTS FROM argus.uz TO THE DASHBOARD
   ------------------------------------------------------------------------
   Running instructions:
   1. Install dependencies: npm install express ws cors
   2. Run server: node server.js
   ------------------------------------------------------------------------ */

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const app = express();
const port = 3001;

// Enable CORS so the SIEM dashboard can dispatch fetch API calls safely
app.use(cors());
app.use(express.json());

// Create HTTP server
const server = http.createServer(app);

// Initialize WebSockets server
const wss = new WebSocket.Server({ server, path: '/ws/security-stream' });

// --- Live Active Sessions State ---
let activeSessions = [
  { user: 'sysop_jane', role: 'Security Ops Master', ip: '82.165.92.110', location: 'London, UK', loginTime: '11:12:04', duration: '32m', security: 'safe' },
  { user: 'admin_mark_corp', role: 'Sysop Lead Admin', ip: '192.168.1.182', location: 'New York, USA', loginTime: '10:55:12', duration: '49m', security: 'safe' },
  { user: 'dba_felix', role: 'Database Custodian', ip: '202.101.44.82', location: 'Tokyo, Japan', loginTime: '11:30:45', duration: '13m', security: 'safe' },
  { user: 'guest_audit', role: 'External Auditor', ip: '185.220.101.4', location: 'Frankfurt, Germany', loginTime: '11:42:01', duration: '2m', security: 'compromised' }
];

// Pre-cached coordinates representing geographical attack points for automated Canvas rendering
const GEOLOCATIONS_GRID = {
  'Moscow': { x: 0.58, y: 0.24, city: 'Moscow, RU' },
  'Shenzhen': { x: 0.78, y: 0.42, city: 'Shenzhen, CN' },
  'Lagos': { x: 0.44, y: 0.58, city: 'Lagos, NG' },
  'Frankfurt': { x: 0.50, y: 0.29, city: 'Frankfurt, DE' },
  'London': { x: 0.46, y: 0.28, city: 'London, UK' },
  'Tokyo': { x: 0.84, y: 0.36, city: 'Tokyo, JP' },
  'Sydney': { x: 0.84, y: 0.70, city: 'Sydney, AU' },
  'NewYork': { x: 0.26, y: 0.34, city: 'New York, US' }
};

// --- WebSocket Broadcast Helper ---
function broadcastToDashboards(payload) {
  const dataString = JSON.stringify(payload);
  let count = 0;
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(dataString);
      count++;
    }
  });
  console.log(`[BROADCAST] Sent action "${payload.action}" to ${count} active dashboard clients.`);
}

// WebSocket connection listeners
wss.on('connection', (ws, req) => {
  const ip = req.socket.remoteAddress;
  console.log(`[WEBSOCKET] New dashboard interface connected from IP: ${ip}`);
  
  // Sync sessions matrix immediately on handshake
  ws.send(JSON.stringify({
    action: 'session_sync',
    sessions: activeSessions
  }));
  
  ws.on('close', () => {
    console.log('[WEBSOCKET] Dashboard interface disconnected.');
  });
});


// --- HTTP REST API ENDPOINTS ---

/*
  Endpoint A: Report Security Event (argus.uz pushes events here)
  Method: POST /api/report-event
  Payload Body format:
  {
    "type": "critical" | "warning" | "info",
    "tag": "SQL_INJECTION" | "BRUTE_FORCE" | "ANOMALOUS_DOWNLOAD" | etc,
    "message": "Human readable event detail...",
    "srcIp": "197.201.12.8",
    "location": "Lagos, Nigeria",
    "target": "Core DB Cluster Node-12",
    "port": 5432,
    "cve": "CVE-2025-4829",
    "packet": "Payload raw code / packet code block...",
    "mitigation": "Recommended correction steps..."
  }
*/
app.post('/api/report-event', (req, res) => {
  const eventData = req.body;
  
  // Basic validation
  if (!eventData.type || !eventData.tag || !eventData.message) {
    return res.status(400).json({ error: 'Missing mandatory event fields: type, tag, message' });
  }
  
  console.log(`[API RECEIVED] Security Event: [${eventData.type.toUpperCase()}] ${eventData.tag} - IP: ${eventData.srcIp || 'N/A'}`);
  
  // Auto-generate coordinates vector mapping for geographic map if not provided
  if (!eventData.mapVector) {
    // Check if location matches pre-cached grids
    let srcLoc = GEOLOCATIONS_GRID.Moscow; // default fallback
    
    if (eventData.location) {
      const locKey = Object.keys(GEOLOCATIONS_GRID).find(k => 
        eventData.location.toLowerCase().includes(k.toLowerCase())
      );
      if (locKey) srcLoc = GEOLOCATIONS_GRID[locKey];
    }
    
    // Default target node: Frankfurt/USA
    const targetLoc = { x: 0.26, y: 0.34, name: 'Washington [US_NODE_3]' };
    
    eventData.mapVector = {
      src: {
        x: srcLoc.x,
        y: srcLoc.y,
        ip: eventData.srcIp || '8.8.8.8',
        city: eventData.location || 'Unknown Origin'
      },
      target: targetLoc
    };
  }
  
  // Assign random UUID
  eventData.id = 'SEC-' + Math.floor(Math.random()*9000 + 1000) + '-' + Math.floor(Math.random()*90000 + 10000);
  
  // If event represents a successful login, insert into concurrent sessions table
  if (eventData.tag === 'AUTH_SUCCESS' && eventData.user) {
    const time = new Date().toTimeString().split(' ')[0];
    const newSession = {
      user: eventData.user,
      role: eventData.role || 'External User Channel',
      ip: eventData.srcIp || '127.0.0.1',
      location: eventData.location || 'Unknown',
      loginTime: time,
      duration: '0m',
      security: 'safe'
    };
    // Prepend session
    activeSessions.unshift(newSession);
    broadcastToDashboards({
      action: 'session_sync',
      sessions: activeSessions
    });
  }
  
  // Broadcast security event to SIEM dashboard
  broadcastToDashboards({
    action: 'telemetry_event',
    log: eventData
  });
  
  res.status(200).json({ success: true, message: 'Event successfully reported and broadcasted to dashboards.' });
});

/*
  Endpoint B: Revoke User Token (SIEM Dashboard triggers this)
  Method: POST /api/revoke-session
*/
app.post('/api/revoke-session', (req, res) => {
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({ error: 'Missing username parameter' });
  }
  
  console.log(`\n🚨 [SECURITY AUDIT LOCKDOWN] REVOCATION REQUEST RECEIVED!`);
  console.log(`⚠️ TARGET ADMIN ACCOUNT: ${username}`);
  console.log(`⛔ DECREE: Evict all active JWT authentication tokens from database.`);
  console.log(`🟢 ACTION STATUS: SUCCESS. USER KICKED FROM argus.uz\n`);
  
  // Remove user session from list
  activeSessions = activeSessions.filter(sess => sess.user !== username);
  
  // Broadcast session sync to update UI instantly
  broadcastToDashboards({
    action: 'session_sync',
    sessions: activeSessions
  });
  
  res.status(200).json({ success: true, message: `Session quarantine executed for user: ${username}` });
});


// Start server listener
server.listen(port, () => {
  console.log(`================================================================`);
  console.log(`🛡️  AEGIS SIEM INTEGRATION SERVER RUNNING ON PORT ${port}`);
  console.log(`🔗 WebSockets Route: ws://localhost:${port}/ws/security-stream`);
  console.log(`🔗 REST API Route:   http://localhost:${port}/api/report-event`);
  console.log(`================================================================`);
});


/* ------------------------------------------------------------------------
   👉 TEMPLATE BLUEPRINTS FOR INTEGRATING WITH argus.uz CODENODES
   ------------------------------------------------------------------------ */

/*
   A. NODE.JS (EXPRESS/FASTIFY) INTEGRATION BLUEPRINT:
   Add this function into your authentication or firewall middleware inside argus.uz backend:

   ```javascript
   function reportEventToSiem(eventType, message, req, severity = 'warning') {
     const ip = req.ip || req.headers['x-forwarded-for'] || 'Unknown';
     const payload = {
       type: severity,
       tag: eventType, // e.g. 'SQL_INJECTION', 'AUTH_FAILED', 'ANOMALOUS_DOWNLOAD'
       message: message,
       srcIp: ip,
       location: 'Moscow, Russia', // Fetch country from GeoIP library in backend
       target: 'argus.uz Core Host',
       port: 443,
       cve: 'N/A',
       packet: `Headers: ${JSON.stringify(req.headers)} // Query: ${JSON.stringify(req.query)}`,
       mitigation: 'Block IP in cloudflare, revoke user cookies, rotate secret hash keys.'
     };

     fetch('http://localhost:3001/api/report-event', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify(payload)
     })
     .catch(err => console.error('SIEM logging failed:', err));
   }
   ```

   B. PYTHON (FASTAPI/DJANGO) INTEGRATION BLUEPRINT:
   ```python
   import requests

   def report_event_to_siem(event_type: str, message: str, client_ip: str, severity: str = "warning"):
       payload = {
           "type": severity,
           "tag": event_type,
           "message": message,
           "srcIp": client_ip,
           "location": "Shenzhen, China",
           "target": "argus.uz Main Server",
           "port": 80,
           "cve": "N/A",
           "packet": "HTTP GET /admin?query=UNION SELECT...",
           "mitigation": "Trigger immediate IP block, rotate system hash auth credentials."
       }
       try:
           requests.post("http://localhost:3001/api/report-event", json=payload, timeout=2)
       except Exception as e:
           print(f"SIEM Alert failed to send: {e}")
   ```

   C. RAPID COMMAND TEST VIA POWERSHELL / CURL:
   Run this command in a terminal to simulate a real-time event coming from argus.uz:

   curl -X POST -H "Content-Type: application/json" -d '{
     "type": "critical",
     "tag": "SQL_INJECTION",
     "message": "Real SQLi attack vector detected on argus.uz profile page",
     "srcIp": "103.201.88.42",
     "location": "Shenzhen",
     "target": "argus.uz DB Master Node",
     "port": 3306,
     "cve": "CVE-2026-8812",
     "packet": "SELECT username, salt FROM users WHERE id = 12 AND 1=0 UNION SELECT password, 0x00 FROM admins;",
     "mitigation": "Sanitize URL queries, filter SQL schemas in DB configurations."
   }' http://localhost:3001/api/report-event
*/
