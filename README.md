# 🎭 Verdade ou Mentira

Jogo de tabuleiro digital com IA. Escolha um tema, adicione os jogadores e, a cada
rodada, a IA gera **uma afirmação por vez** para o jogador da vez decidir se é
**Verdade** ou **Mentira**.

- ✅ **+100 pontos** por acerto
- ❌ **−150 pontos** por erro
- 🏆 Ganha quem chegar a **1000 pontos** primeiro

As afirmações são geradas em tempo real pelo **Claude** (via API da Anthropic),
com precisão factual e uma breve explicação revelada após cada resposta.

## Como rodar

**1. Instale as dependências**

```bash
npm install
```

**2. Configure sua chave da API da Anthropic**

```bash
export ANTHROPIC_API_KEY=sk-ant-...
```

> Ou copie `.env.example` para `.env` e preencha a chave lá.

**3. Inicie o servidor**

```bash
npm start
```

**4. Abra no navegador**

```
http://localhost:3000
```

## Como jogar

1. **Escolha o tema** — clique em um dos temas prontos ou digite o seu.
2. **Confira os jogadores** — já vêm `victor`, `alanna`, `julia` e `luiza`;
   adicione ou remova quem quiser (2 a 8 jogadores).
3. **Comece o jogo** — a cada turno, o jogador da vez lê a afirmação e escolhe
   **Verdade** ou **Mentira**.
4. O placar atualiza em tempo real. O primeiro a **1000 pontos** vence.

## Configuração opcional

| Variável            | Padrão          | Descrição                          |
| ------------------- | --------------- | ---------------------------------- |
| `PORT`              | `3000`          | Porta do servidor                  |
| `ANTHROPIC_MODEL`   | `claude-opus-5` | Modelo usado para gerar afirmações |
| `ANTHROPIC_API_KEY` | —               | Sua chave da API (obrigatória)     |

## Tecnologias

- **Node.js + Express** — servidor e API interna
- **Claude (Anthropic SDK)** — geração das afirmações com saída estruturada (JSON)
- **HTML/CSS/JS puro** — interface sem dependências de front-end
