const fs = require('node:fs');
const path = require('node:path');
const data = require('../js/data.js');
const from = process.argv[2] || data.from, to = process.argv[3] || data.to;
const calls = data.generate(from, to);
if (!calls.length) throw new Error('Rango de fechas inválido. Use AAAA-MM-DD para inicio y fin.');
fs.writeFileSync(path.join(__dirname, 'escalas.json'), JSON.stringify({ mode: 'simulated', seed: data.seed, from, to, calls }, null, 2) + '\n');
console.log('Datos simulados generados: ' + calls.length + ' escalas, semilla ' + data.seed + '.');
