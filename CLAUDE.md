# Baldeação

Corrida infinita em 3 pistas, em 3D, nos trens de São Paulo. Three.js, TypeScript e Capacitor 9 (Android).

`PROMPT.md` é a especificação e as decisões dela estão fechadas. `docs/PROGRESSO.md` diz onde paramos. Leia os dois antes de trabalhar.

## Regras

- Uma fase por vez. No fim de cada fase, pare e espere o usuário aprovar.
- Cada pasta tem um dono (Parte 5 do PROMPT.md). Só o orquestrador edita `src/contracts.ts`, `src/config.ts`, `src/main.ts`, `src/loop.ts`, `src/platform.ts`, `src/debug.ts`, `scripts/`, `package.json`, `package-lock.json`, `android/` e `.github/`.
- `src/sim/` é código puro: não importa Three.js, não usa DOM, `Math.random` nem `Date.now`.
- Na simulação, `z` cresce para a frente. A conversão para o `-z` do Three.js fica só em `src/render/`.
- Todo número de ajuste fica em `src/config.ts`.
- Nada externo em tempo de execução: o jogo funciona em modo avião.
- Nunca faça commit de chave nem de senha.

## Ambiente

Exige Node 24 ou mais novo. Com Node 22, o `npm` instala o `@capacitor/cli` 8 e quebra o Android. Na nuvem, use `export PATH=/opt/node24/bin:$PATH`.

Os imports entre arquivos TypeScript levam a extensão `.ts`, porque o Node roda `scripts/` direto.

| Comando | Faz |
|---|---|
| `npm run dev` | Servidor local |
| `npm run check` | Tipos, testes e build |
| `npm run shot` | Prints em `.shots/` |
| `npm run bot` | 100 corridas na simulação e 3 no navegador |

Depuração, só no servidor de desenvolvimento: `?seed=7&bot=1&t=20&biome=trilhos`. Com `pause=1`, o jogo congela no instante `t`. `window.__game` expõe `state`, `stats` e `pause()`.
