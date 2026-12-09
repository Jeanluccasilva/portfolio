// Help Desk — demonstração funcional do projeto 1.
// Chamados salvos no navegador (localStorage), sem servidor.

const CHAVE = "portfolio-helpdesk-chamados";

const exemplos = [
  { id: 1, titulo: "Impressora do setor não imprime", solicitante: "Ana — Financeiro", prioridade: "Alta", status: "Aberto", criadoEm: Date.now() - 1000 * 60 * 62 },
  { id: 2, titulo: "Senha do e-mail expirou", solicitante: "Carlos — RH", prioridade: "Média", status: "Em atendimento", criadoEm: Date.now() - 1000 * 60 * 35 },
  { id: 3, titulo: "Instalar pacote Office no notebook novo", solicitante: "Beatriz — Comercial", prioridade: "Baixa", status: "Resolvido", criadoEm: Date.now() - 1000 * 60 * 60 * 5 }
];

function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (Array.isArray(salvo) && salvo.length) return salvo;
  } catch (e) { /* ignora e usa os exemplos */ }
  return exemplos;
}

let chamados = carregar();
let proximoId = Math.max(0, ...chamados.map(c => c.id)) + 1;

const form = document.getElementById("form-chamado");
const lista = document.getElementById("lista-chamados");
const busca = document.getElementById("busca");
const filtroStatus = document.getElementById("filtro-status");
const contador = document.getElementById("contador-sla");

function salvar() {
  localStorage.setItem(CHAVE, JSON.stringify(chamados));
}

function tempoAberto(criadoEm) {
  const minutos = Math.floor((Date.now() - criadoEm) / 60000);
  if (minutos < 60) return minutos + " min";
  return Math.floor(minutos / 60) + "h " + (minutos % 60) + "min";
}

function renderizar() {
  const termo = busca.value.trim().toLowerCase();
  const status = filtroStatus.value;

  const visiveis = chamados.filter(c =>
    (status === "todos" || c.status === status) &&
    (!termo || (c.titulo + " " + c.solicitante).toLowerCase().includes(termo))
  );

  lista.innerHTML = "";
  if (!visiveis.length) {
    lista.innerHTML = "<li>Nenhum chamado com esses filtros.</li>";
  }

  visiveis.forEach(c => {
    const li = document.createElement("li");
    const titulo = document.createElement("strong");
    titulo.textContent = "#" + c.id + " — " + c.titulo;
    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = c.solicitante + " · Prioridade " + c.prioridade +
      " · Aberto há " + tempoAberto(c.criadoEm);
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Status do chamado " + c.id);
    ["Aberto", "Em atendimento", "Resolvido"].forEach(s => {
      const op = document.createElement("option");
      op.value = s;
      op.textContent = s;
      if (c.status === s) op.selected = true;
      select.appendChild(op);
    });
    select.addEventListener("change", () => {
      c.status = select.value;
      salvar();
      renderizar();
    });
    li.append(titulo, meta, select);
    lista.appendChild(li);
  });

  const abertos = chamados.filter(c => c.status !== "Resolvido");
  if (!abertos.length) {
    contador.textContent = "Nenhum chamado aberto. SLA zerado — bom trabalho!";
  } else {
    const maisAntigo = Math.min(...abertos.map(c => c.criadoEm));
    contador.textContent = abertos.length + (abertos.length === 1 ? " chamado aberto" : " chamados abertos") +
      " · o mais antigo está aberto há " + tempoAberto(maisAntigo) + ".";
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const titulo = document.getElementById("titulo").value.trim();
  const solicitante = document.getElementById("solicitante").value.trim();
  const prioridade = document.getElementById("prioridade").value;
  if (!titulo || !solicitante) return;
  chamados.unshift({ id: proximoId++, titulo, solicitante, prioridade, status: "Aberto", criadoEm: Date.now() });
  salvar();
  form.reset();
  document.getElementById("prioridade").value = "Média";
  renderizar();
});

busca.addEventListener("input", renderizar);
filtroStatus.addEventListener("change", renderizar);

renderizar();
