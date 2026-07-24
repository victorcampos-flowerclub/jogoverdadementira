// ======= Configuração =======
const WIN_SCORE = 1000;
const POINTS_CORRECT = 100;
const POINTS_WRONG = -150;
const REFILL_AT = 3; // busca mais afirmações quando a fila fica <= isto
const BATCH_SIZE = 8;

const PRESET_THEMES = [
  "Cultura Pop",
  "História do Brasil",
  "Geografia Mundial",
  "Ciência",
  "Cinema",
  "Futebol",
  "Música",
  "Animais",
  "Espaço",
  "Curiosidades Aleatórias",
];

const PLAYER_COLORS = [
  "#7c6cff",
  "#f5c451",
  "#34d399",
  "#fb7185",
  "#38bdf8",
  "#f97316",
  "#c084fc",
  "#4ade80",
];

// ======= Estado =======
const state = {
  theme: "",
  players: [], // { name, score, color }
  turn: 0,
  round: 1,
  queue: [], // afirmações pré-carregadas
  used: [], // textos já usados (evitar repetição)
  current: null,
  answered: false,
  fetching: false,
  source: null,
};

// ======= Elementos =======
const $ = (id) => document.getElementById(id);
const screens = {
  setup: $("setup"),
  game: $("game"),
  win: $("win"),
};

// ======= Utilitários =======
function show(name) {
  Object.values(screens).forEach((s) => s.classList.remove("is-active"));
  screens[name].classList.add("is-active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 3200);
}

// ======= Tela de configuração =======
function renderThemeChips() {
  const wrap = $("themeChips");
  wrap.innerHTML = "";
  PRESET_THEMES.forEach((theme) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = theme;
    b.addEventListener("click", () => {
      state.theme = theme;
      $("themeInput").value = "";
      document
        .querySelectorAll(".chip")
        .forEach((c) => c.classList.toggle("is-selected", c === b));
    });
    wrap.appendChild(b);
  });
}

$("themeInput").addEventListener("input", (e) => {
  state.theme = e.target.value.trim();
  document.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-selected"));
});

function renderPlayers() {
  const ul = $("playerList");
  ul.innerHTML = "";
  state.players.forEach((p, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="dot" style="background:${p.color}"></span>
      <span class="name"></span>
      <button class="remove" title="Remover" aria-label="Remover">×</button>`;
    li.querySelector(".name").textContent = p.name;
    li.querySelector(".remove").addEventListener("click", () => {
      state.players.splice(i, 1);
      renderPlayers();
    });
    ul.appendChild(li);
  });
}

function addPlayer(name) {
  const clean = name.trim();
  if (!clean) return;
  if (state.players.length >= 8) return toast("Máximo de 8 jogadores.");
  if (state.players.some((p) => p.name.toLowerCase() === clean.toLowerCase()))
    return toast("Esse jogador já foi adicionado.");
  state.players.push({
    name: clean,
    score: 0,
    color: PLAYER_COLORS[state.players.length % PLAYER_COLORS.length],
  });
  renderPlayers();
}

$("addPlayerBtn").addEventListener("click", () => {
  addPlayer($("playerInput").value);
  $("playerInput").value = "";
  $("playerInput").focus();
});
$("playerInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("addPlayerBtn").click();
});

// ======= Busca de afirmações =======
async function fetchStatements(count) {
  const res = await fetch("/api/statements", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      theme: state.theme,
      count,
      avoid: state.used.slice(-40),
    }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Falha ao gerar afirmações.");
  }
  const data = await res.json();
  if (data.source) {
    state.source = data.source;
    const badge = $("demoBadge");
    if (badge) badge.hidden = data.source !== "demo";
  }
  return data.statements || [];
}

async function refillQueue() {
  if (state.fetching) return;
  state.fetching = true;
  try {
    const fresh = await fetchStatements(BATCH_SIZE);
    let added = 0;
    for (const s of fresh) {
      const key = s.text.toLowerCase();
      if (!state.used.includes(key)) {
        state.queue.push(s);
        state.used.push(key);
        added++;
      }
    }
    // Banco pequeno esgotado (ex.: modo demo): permite repetir para não travar.
    if (added === 0 && state.queue.length === 0 && fresh.length) {
      state.queue.push(...fresh);
    }
  } catch (err) {
    toast(err.message);
  } finally {
    state.fetching = false;
  }
}

// ======= Fluxo do jogo =======
$("startBtn").addEventListener("click", async () => {
  if (!state.theme) return toast("Escolha ou digite um tema.");
  if (state.players.length < 2) return toast("Adicione pelo menos 2 jogadores.");

  state.players.forEach((p) => (p.score = 0));
  state.turn = 0;
  state.round = 1;
  state.queue = [];
  state.used = [];

  $("gameTheme").textContent = "🎯 " + state.theme;
  renderScoreboard();
  show("game");
  await nextStatement(true);
});

function renderScoreboard() {
  const board = $("scoreboard");
  board.innerHTML = "";
  state.players.forEach((p, i) => {
    const row = document.createElement("div");
    row.className = "score-row" + (i === state.turn ? " is-turn" : "");
    row.dataset.player = i;
    row.innerHTML = `
      <span class="dot" style="background:${p.color}"></span>
      <span class="sname"></span>
      <span class="sval">${p.score}</span>`;
    row.querySelector(".sname").textContent = p.name;
    board.appendChild(row);
  });
}

function updateScore(i, delta) {
  const row = document.querySelector(`.score-row[data-player="${i}"] .sval`);
  if (!row) return;
  row.textContent = state.players[i].score;
  row.classList.remove("bump");
  void row.offsetWidth;
  row.classList.add("bump");
}

async function nextStatement(first = false) {
  const card = $("card");
  card.classList.remove("flash-correct", "flash-wrong");
  $("reveal").hidden = true;
  $("statementText").textContent = "";
  $("answerActions").hidden = false;
  $("nextActions").hidden = true;
  setAnswerButtons(true);
  state.answered = false;

  // Atualiza jogador da vez / rodada
  const current = state.players[state.turn];
  $("turnName").textContent = current.name;
  $("turnName").style.color = current.color;
  $("roundInfo").textContent = "Rodada " + state.round;
  document.querySelectorAll(".score-row").forEach((r, i) => {
    r.classList.toggle("is-turn", i === state.turn);
  });

  // Garante que há afirmação disponível
  if (state.queue.length === 0) {
    $("cardLoading").hidden = false;
    await refillQueue();
    $("cardLoading").hidden = true;
    if (state.queue.length === 0) {
      $("statementText").textContent =
        "Não consegui gerar afirmações agora. Tente outro tema.";
      $("answerActions").hidden = true;
      return;
    }
  } else if (state.queue.length <= REFILL_AT) {
    refillQueue(); // pré-carrega em segundo plano
  }

  state.current = state.queue.shift();
  $("cardLoading").hidden = true;
  $("statementText").textContent = state.current.text;
}

function setAnswerButtons(enabled) {
  document
    .querySelectorAll("#answerActions .btn")
    .forEach((b) => (b.disabled = !enabled));
}

document.querySelectorAll("#answerActions .btn").forEach((btn) => {
  btn.addEventListener("click", () => handleAnswer(btn.dataset.answer === "true"));
});

function handleAnswer(guessTrue) {
  if (state.answered || !state.current) return;
  state.answered = true;
  setAnswerButtons(false);

  const correct = guessTrue === state.current.isTrue;
  const p = state.players[state.turn];
  const delta = correct ? POINTS_CORRECT : POINTS_WRONG;
  p.score += delta;
  updateScore(state.turn, delta);

  // Revelar
  const card = $("card");
  card.classList.add(correct ? "flash-correct" : "flash-wrong");
  const verdict = $("revealVerdict");
  verdict.className = "reveal__verdict " + (correct ? "correct" : "wrong");
  const realLabel = state.current.isTrue ? "VERDADE" : "MENTIRA";
  verdict.textContent = correct
    ? `✓ Acertou!  Era ${realLabel}  ·  +${POINTS_CORRECT}`
    : `✕ Errou.  Era ${realLabel}  ·  ${POINTS_WRONG}`;
  $("revealExplain").textContent = state.current.explanation || "";
  $("reveal").hidden = false;
  $("answerActions").hidden = true;
  $("nextActions").hidden = false;

  // Verifica vitória
  const winner = state.players.find((pl) => pl.score >= WIN_SCORE);
  if (winner) {
    $("nextBtn").textContent = "Ver resultado 🏆";
  } else {
    $("nextBtn").textContent = "Próxima afirmação →";
  }
}

$("nextBtn").addEventListener("click", async () => {
  const winner = state.players.find((p) => p.score >= WIN_SCORE);
  if (winner) return endGame();

  // Avança a vez; conta rodada ao voltar ao primeiro jogador
  state.turn = (state.turn + 1) % state.players.length;
  if (state.turn === 0) state.round += 1;
  await nextStatement();
});

$("quitBtn").addEventListener("click", () => {
  if (confirm("Encerrar o jogo e voltar ao início?")) show("setup");
});

// ======= Vitória =======
function endGame() {
  const ranked = [...state.players].sort((a, b) => b.score - a.score);
  const champ = ranked[0];
  $("winName").textContent = champ.name;
  $("winName").style.background = `linear-gradient(120deg, ${champ.color}, var(--gold))`;
  $("winName").style.webkitBackgroundClip = "text";
  $("winName").style.backgroundClip = "text";
  $("winScore").textContent = `${champ.score} pontos`;

  const ol = $("winRanking");
  ol.innerHTML = "";
  ranked.forEach((p, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="pos">${i + 1}º</span>
      <span class="dot" style="background:${p.color};width:11px;height:11px;border-radius:50%"></span>
      <span class="rname"></span>
      <span class="rval">${p.score}</span>`;
    li.querySelector(".rname").textContent = p.name;
    ol.appendChild(li);
  });

  show("win");
}

$("playAgainBtn").addEventListener("click", () => show("setup"));

// ======= Inicialização =======
function init() {
  renderThemeChips();
  ["victor", "alanna", "julia", "luiza"].forEach(addPlayer);
}
init();
