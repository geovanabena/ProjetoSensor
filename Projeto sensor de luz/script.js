// ------- estado da UI -------
let connected = false;
let lampOn = false;
let mode = 'auto';
let ip = '';

function updateThresholdLabel(v){
  document.getElementById('thresholdLabel').textContent = v + ' lux';
}

function setMode(m){
  mode = m;
  log('Modo: ' + m);
  updateLampUI();
}

function saveIp(){
  ip = document.getElementById('deviceIp').value.trim();
  document.getElementById('ipBadge').textContent = ip ? ('IP: '+ip) : 'IP: -';
  log('IP salvo: ' + (ip || 'vazio'));
}

function connect(){
  if(!ip){ alert('Informe o IP do dispositivo antes de conectar.'); return; }
  connected = true;
  document.getElementById('connectionLabel').textContent = 'Conectado';
  document.getElementById('connectionLabel').style.color = 'var(--success)';
  log('Conectado ao ' + ip);
  fetchInfo();
}

function fetchInfo(){
  if(!ip){ alert('Informe o IP do dispositivo antes.'); return; }
  log('Buscando informações em ' + ip + ' ...');
  setTimeout(()=>{
    document.getElementById('fwBadge').textContent = 'FW: 1.0.0';
    lampOn = false;
    updateLampUI();
    log('Informações recebidas');
  },700);
}

// Controle manual bloqueado quando modo não é manual
function toggleLamp(){
  if(mode !== 'manual'){
    alert('Para controlar manualmente, selecione o modo Manual.');
    return;
  }
  lampOn = !lampOn;
  sendCommand({cmd: lampOn ? 'lamp_on' : 'lamp_off'});
  updateLampUI();
}

function toggleKnob(){
  if(mode !== 'manual'){
    alert('Para controlar manualmente, selecione o modo Manual.');
    return;
  }
  lampOn = !lampOn;
  const sw = document.getElementById('lampSwitch');
  if(lampOn) sw.classList.add('on'); else sw.classList.remove('on');
  sendCommand({cmd: lampOn ? 'lamp_on' : 'lamp_off'});
  updateLampUI();
}

function updateLampUI(){
  document.getElementById('lampState').textContent = 'Lâmpada: ' + (lampOn ? 'Ligada' : 'Desligada');
  document.getElementById('lampSwitch').setAttribute('aria-checked', lampOn);
  document.getElementById('lampCheckbox').checked = lampOn;
  const btn = document.getElementById('toggleBtn');
  btn.textContent = lampOn ? 'Desligar' : 'Ligar';

  // Bloquear botão toggle e switch se modo não for manual
  btn.disabled = mode !== 'manual';
  document.getElementById('lampSwitch').style.pointerEvents = mode === 'manual' ? 'auto' : 'none';
  document.getElementById('lampSwitch').style.opacity = mode === 'manual' ? '1' : '0.5';
}

function sendCommand(payload){
  log('Enviando comando: ' + JSON.stringify(payload));
  setTimeout(()=>{
    log('Comando executado localmente (simulado)');
  },400);
}

// Simulação de leituras do sensor (só no modo auto)
function simulateNow(){
  if(mode !== 'auto'){
    alert('Simulação de leitura disponível apenas no modo Automático.');
    return;
  }
  const lux = Math.round(Math.random()*1000);
  onSensorRead({lux});
}

function onSensorRead(data){
  const v = data.lux;
  document.getElementById('luxValue').textContent = v;
  document.getElementById('infoText').textContent = 'Última atualização: ' + new Date().toLocaleString();
  log('Leitura: ' + v + ' lux');

  // comportamento automático só se modo for auto
  if(mode === 'auto'){
    const threshold = Number(document.getElementById('threshold').value);
    if(v < threshold && !lampOn){
      lampOn = true;
      sendCommand({cmd:'lamp_on', reason:'auto'});
      updateLampUI();
    }
    if(v >= threshold && lampOn){
      lampOn = false;
      sendCommand({cmd:'lamp_off', reason:'auto'});
      updateLampUI();
    }
  }
}

// mock loop de leituras a cada 2s (só no modo auto)
setInterval(()=>{
  if(connected && mode === 'auto'){
    const lux = Math.round(Math.random()*1000);
    onSensorRead({lux});
  }
},2000);

// função simples para log, pode retirar se preferir
function log(msg){
  const box = document.getElementById('logBox');
  if(!box) return;
  const time = new Date().toLocaleTimeString();
  box.innerHTML = `<div>[${time}] ${msg}</div>` + box.innerHTML;
}

// inicializações
updateThresholdLabel(document.getElementById('threshold').value);
updateLampUI();
log('App iniciado');
