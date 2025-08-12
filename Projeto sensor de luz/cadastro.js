document.getElementById('cadastroForm').addEventListener('submit', function(event) {
  event.preventDefault();
  const nome = this.nome.value.trim();
  const ip = this.ip.value.trim();
  if (!nome || !ip) {
    alert('Por favor, preencha todos os campos.');
    return;
  }
  alert(`Dispositivo cadastrado com sucesso!\nNome: ${nome}\nIP: ${ip}`);
  // Aqui você pode implementar a lógica para salvar o dispositivo (API/localStorage)
  this.reset();
});
