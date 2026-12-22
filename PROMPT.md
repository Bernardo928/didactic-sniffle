# BALDEAÇÃO: prompt completo para o Claude Code

Jogo de corrida infinita em 3 pistas, em 3D cartoon, nos trens e no metrô de São Paulo. O resultado é um APK Android compilado no GitHub Actions.

"Baldeação" é um nome provisório. Para trocar, substitua `Baldeação` e `baldeacao` neste arquivo antes de começar. Depois da primeira instalação, não mude mais o `appId`.

---

## Como usar (só para você, Bernardo)

1. Crie uma pasta vazia, coloque este arquivo nela com o nome `PROMPT.md` e rode `claude` ali dentro.
2. Tenha instalados Node 24 ou mais novo, `git`, `openssl` e o `gh` já logado (`gh auth login`). Não precisa de Android Studio.
3. Cole:

   > Leia o PROMPT.md inteiro. Você é o orquestrador descrito nele. Execute a Fase 0 e pare no portão de aprovação.

4. No fim de cada fase, instale o APK, jogue e responda "aprovado, próxima fase" ou diga o que está ruim.
5. Se o limite do plano Pro acabar no meio, espere renovar e cole:

   > Leia o PROMPT.md e o docs/PROGRESSO.md. Continue exatamente de onde parou.

Tudo daqui para baixo é instrução para o Claude Code.

---

# PARTE 1: Seu papel

Você é o **orquestrador**. Você planeja, escreve os contratos, dispara os subagentes, integra o trabalho deles e verifica. Só na Fase 0 você mesmo escreve o código.

As decisões deste documento estão **fechadas**. Não refaça brainstorming, não troque a tecnologia e não amplie o escopo. Pergunte ao usuário só se algo aqui for impossível ou contraditório, ou antes de uma ação externa que a Parte 7 manda confirmar.

## Regras que valem sempre

1. **Uma fase por vez.** Cada fase termina com um APK instalável e uma parada para o usuário aprovar.
2. **No máximo 2 subagentes ao mesmo tempo.** O usuário está no plano Pro e todos gastam do mesmo limite.
3. **Cada pasta tem um único dono** (Parte 5). Um subagente nunca edita arquivo de outro.
4. **Só o orquestrador edita** `src/contracts.ts`, `src/config.ts`, `src/main.ts`, `package.json`, `package-lock.json`, `android/` e `.github/`.
5. **Nada está pronto sem prova.** Teste passou significa saída do comando. Ficou bonito significa que alguém abriu o print e olhou.
6. **Registre o progresso** em `docs/PROGRESSO.md` depois de cada tarefa integrada, e faça commit. É o que permite retomar quando o limite acabar.
7. **Nenhum recurso externo em tempo de execução.** O jogo funciona em modo avião: sem CDN, sem fonte remota, sem analytics, sem anúncio e sem compra com dinheiro real.
8. **Identidade original.** Não use nome, personagem, logo, música, interface ou arte de Subway Surfers nem de qualquer outra obra. Não use marcas reais de metrô, trem, polícia ou loja.

---

# PARTE 2: O jogo

## História em uma frase

Um hacker de moletom preto e máscara de caveira em pixels invadiu o painel da estação para exibir um meme. Agora foge pelos trilhos de São Paulo de um policial atrapalhado e de um vira-lata caramelo que está adorando o passeio.

O tom é comédia de desenho animado. Ninguém se machuca, não há armas e não há sangue. Quando o hacker é pego, o caramelo puxa a barra do moletom, o policial tropeça nele e os três caem amontoados.

## Personagens

| Personagem | Visual | Comportamento |
|---|---|---|
| **Caveira** (jogador) | Moletom preto com capuz, máscara branca de caveira feita de blocos (grade de cerca de 12 × 12), cordões e solas **verde-neon**, mochila **laranja** com adesivos | Corre, pula, rola, tropeça e anda de skate |
| **Cabo Pamonha** (policial) | Baixinho, barrigudo, bigode grande, uniforme azul genérico **sem brasão**, quepe que sempre escorrega | Aparece no início, some e volta quando o jogador tropeça |
| **Caramelo** (cachorro) | Vira-lata cor de caramelo, uma orelha em pé e outra caída, língua para fora | Corre ao lado do policial, late e abana o rabo |

A máscara é um desenho próprio. Não reproduza a máscara de nenhum filme, série ou grupo.

**Cuidado de arte:** personagem preto sobre trilho cinza-escuro some da tela. O chão da pista central precisa ser claro, e o personagem precisa de contorno, luz de recorte (rim light) e os detalhes neon. Ele tem que ser legível em um print reduzido para 200 px de altura.

## Cenários

**Trilhos** (Fase 1), a céu aberto, no fim de tarde: brita clara, dormentes, catenária, muros com grafite original, prédios de concreto com caixas-d'água e antenas, varais, viadutos, ipê-amarelo, camelôs, pombos. No horizonte, prédios altos em silhueta com neblina.

**Metrô** (Fase 3), subterrâneo: túnel com luzes passando, plataforma de estação, colunas, azulejos, bancos, painéis, escada rolante ao fundo, catracas. O trecho alterna com Trilhos por meio de uma boca de túnel, sem tela de carregamento.

As estações têm nomes inventados: Vila Gambiarra, Largo do Pastel, Jardim Wi-Fi, Alto da Garoa, Parada do Pingado.

## Controles

| Gesto | Ação | Teclado (testes) |
|---|---|---|
| Deslizar para os lados | Trocar de pista | ← → |
| Deslizar para cima | Pular | ↑ |
| Deslizar para baixo | Rolar; no ar, desce rápido e rola | ↓ |
| Toque duplo | Ativar o skate | Espaço |
| Botão voltar do Android | Pausar | Esc |

O gesto dispara **durante** o movimento do dedo, ao passar de cerca de 24 px CSS, e não quando o dedo solta. Um mesmo toque pode encadear gestos.

## Física e ritmo

São valores iniciais e ficam todos em `src/config.ts`. Ajuste jogando.

| Item | Valor |
|---|---|
| Largura da pista | 2,4 m (x = −2,4, 0 e 2,4) |
| Velocidade | começa em 14 m/s, sobe 0,10 m/s a cada segundo, máximo 32 m/s |
| Pulo | 2,2 m de altura, 0,62 s de duração |
| Gravidade e impulso | calculados: `g = 8h/T²` e `v = 4h/T` |
| Rolar | 0,70 s |
| Trocar de pista | 0,16 s, com suavização |
| Memória de comando | 0,12 s |
| Tolerância na borda do teto | 0,08 s |
| Teto do trem | 3,4 m (do chão, só pela rampa) |
| Barreira baixa | 0,9 m de altura: pular |
| Barreira alta | vão livre de 1,0 m embaixo: rolar |
| Hitbox do jogador | 15% menor que o modelo |

A simulação roda em passo fixo de 1/120 s e a tela interpola. Assim o jogo tem a mesma velocidade em telas de 60, 120 ou 144 Hz. A colisão é contínua (varrida), para nada ser atravessado em alta velocidade.

## Regras de batida

- **Lateral ou de raspão:** o jogador tropeça e volta para a pista anterior. O policial se aproxima por 5 s. Um segundo tropeço nesse período é captura.
- **Frontal:** captura.
- **Com o skate ativo:** qualquer batida destrói só o skate, limpa os obstáculos próximos e dá 1,5 s de invencibilidade.

## Obstáculos

Trem parado; trem com rampa; trem vindo na direção do jogador, avisado por farol e buzina; cavalete de obra (baixo); placa suspensa (alta); catraca (baixa, só no Metrô). Carrinhos de camelô, caixas e cones são variações visuais da barreira baixa.

Andar no teto dos trens existe **desde a Fase 1**, porque muda a física inteira: o chão nunca é "y = 0", é sempre a superfície abaixo do jogador.

## Geração da pista: justiça é obrigatória

- A pista é montada com blocos de 40 m, escolhidos por semente (seed) e por dificuldade.
- Sempre existe ao menos um caminho possível.
- O tempo de reação entre duas decisões nunca é menor que 0,9 s, na velocidade atual.
- As fichas desenham o caminho sugerido: arcos nos pulos, linhas nos tetos.
- A cada 25 a 35 s há um trecho de respiro.
- O mesmo bloco não aparece duas vezes seguidas.

## Fichas e poderes

A moeda do jogo são **fichas** douradas.

| Poder | Efeito | Duração inicial |
|---|---|---|
| **Ímã** | Puxa as fichas das 3 pistas | 10 s |
| **Tênis de mola** | Pulo de 3,8 m, que alcança o teto do trem direto do chão | 10 s |
| **Pingado** (café no copo americano) | Dobra a pontuação | 10 s |
| **Pipa** | Voa acima dos fios coletando fichas, sem obstáculos | 8 s |

Pegar um poder já ativo renova o tempo. O pouso da pipa é sempre em área livre.

**Skate:** item consumível. O toque duplo ativa por 30 s. O jogador começa com 3 e compra mais na loja.

## Progressão (Fase 3)

- **Pontuação:** metros percorridos × multiplicador, mais as fichas.
- **Missões:** 3 ativas por vez. Completar o trio sobe o multiplicador permanente em 1, até 20. São no mínimo 30 missões, geradas a partir de modelos com metas crescentes.
- **Loja, só com fichas ganhas jogando:** 5 visuais (cor do moletom, dos cordões e da máscara), 4 skates e 5 níveis de duração para cada poder.
- **Recorde local.** Não há ranking online, login nem servidor.

---

# PARTE 3: Direção de arte

O alvo é um desenho animado 3D com cel shading, e não "Three.js com cores padrão".

## Paleta

| Uso | Cor |
|---|---|
| Céu, de cima para o horizonte | `#5B4B8A` → `#F28C5B` → `#FFD9A0` |
| Neblina | `#F5B98A` |
| Brita clara | `#CDBFAE` |
| Concreto claro e escuro | `#B8AFA6` e `#7A7480` |
| Sombra (nunca preto puro) | `#3A3157` |
| Listras dos trens | `#1F6FEB`, `#FFC81F`, `#E5383B` |
| Fichas | `#FFC81F` |
| Neon do Caveira | `#39FF88` |
| Mochila | `#FF7A1A` |

O verde-neon é **exclusivo** do jogador. Vermelho e amarelo sinalizam perigo e recompensa.

## Técnica

1. **Cel shading:** `MeshToonMaterial` com `gradientMap` de 3 tons, filtro `NearestFilter`.
2. **Contorno:** casco invertido (malha duplicada, `BackSide`, vértices empurrados pela normal). Precisa funcionar com malhas animadas por esqueleto e com `InstancedMesh`. A espessura fica quase constante na tela.
3. **Mundo curvo:** uma única função GLSL em `src/render/curve.ts` curva o mundo para baixo e levemente para os lados. Todo material usa essa função, **inclusive** contorno e sombra. Se um esquecer, os objetos descolam do chão.
4. **Luz:** uma direcional quente com sombra suave que acompanha o jogador, uma hemisférica e um rim light no shader dos personagens.
5. **Câmera:** atrás e acima do jogador, com atraso suave na troca de pista, campo de visão que cresce com a velocidade (62° → 74°) e tremor curto na batida.
6. **Animação exagerada:** esticar e achatar no pulo e no pouso, inclinação do corpo na troca de pista.

## Interface

Linguagem de placa de estação misturada com adesivo de rua: blocos arredondados, contorno grosso, uma fonte de título forte e uma de texto legível, ambas de licença aberta e embutidas no projeto. Durante a corrida a tela mostra só pontuação, fichas, pausa e poderes ativos. Tudo respeita as áreas seguras do celular. Alvos de toque têm no mínimo 48 px CSS.

## Desempenho

O alvo são celulares fortes: **60 fps estáveis no mínimo**, aproveitando 120 Hz quando a WebView liberar.

- Até 150 chamadas de desenho e 300 mil triângulos por quadro.
- `InstancedMesh` para tudo que se repete.
- Objetos reciclados (pool). Nenhuma alocação por quadro no laço principal.
- `pixelRatio` limitado a 2.
- Se a média ficar abaixo de 50 fps por 3 s, reduza primeiro o `pixelRatio` e depois a sombra.
- APK abaixo de 60 MB.

---

# PARTE 4: Tecnologia e contratos

## Escolhas

| Parte | Escolha | Motivo |
|---|---|---|
| 3D | Three.js | Os agentes conseguem jogar e tirar print no navegador, sem celular |
| Linguagem | TypeScript em modo `strict` | Os contratos entre agentes são verificados pelo compilador |
| Build | Vite | |
| Android | Capacitor 9 | Empacota o jogo web em APK |
| Interface | HTML e CSS sobre o canvas | |
| Som | Web Audio puro | |
| Testes | Vitest e Playwright | |

Sem React, sem motor de física e sem gerenciador de estado. Não adicione dependência sem necessidade clara.

## Armadilha de versão do Capacitor

O Capacitor 9 exige **Node 24 ou mais novo**. Com Node 22, o `npm` instala em silêncio o `@capacitor/cli` 8 junto com o `@capacitor/core` 9, e o projeto Android sai errado. Instale fixando a versão principal e confira depois:

```bash
npm i @capacitor/core@9 @capacitor/android@9
npm i -D @capacitor/cli@9
npx cap doctor
```

Os três pacotes têm que estar na mesma versão principal. O modelo do Capacitor 9 usa JDK 21, `compileSdk` 37 e `minSdk` 26 (Android 8). Com npm 12 ou mais novo, scripts de instalação vêm bloqueados por padrão: siga o que o `cap doctor` indicar.

## Arquitetura

```
gesto → simulação (TypeScript puro, sem Three.js e sem DOM) → estado + eventos → render, interface e áudio
```

A simulação **não importa nada** de render, interface ou áudio. Ela roda em Node, o que permite testar milhares de corridas em segundos. Render, interface e áudio só leem o estado e reagem a eventos.

Na simulação, `z` cresce para a frente. No Three.js, o render usa `-z`. Essa conversão acontece em um único lugar: `src/render/`.

## `src/contracts.ts`

Crie este arquivo na Fase 0, exatamente assim. Só o orquestrador pode mudar depois, e toda mudança é um commit próprio na `main` antes de disparar novos agentes.

```ts
export type Lane = -1 | 0 | 1;
export type InputAction = 'left' | 'right' | 'jump' | 'roll' | 'skate';
export type BiomeId = 'trilhos' | 'metro';
export type PowerUpKind = 'ima' | 'mola' | 'pingado' | 'pipa';
export type SimPhase = 'ready' | 'running' | 'caught';
export type PlayerAction = 'run' | 'jump' | 'fall' | 'roll' | 'stumble' | 'fly' | 'caught';
export type EntityKind =
  | 'trem' | 'trem-rampa' | 'trem-vindo'
  | 'barreira-baixa' | 'barreira-alta'
  | 'ficha' | 'poder';

/** Objeto da pista. Reciclado em pool: nunca guarde a referência, use o id. */
export interface Entity {
  id: number;
  kind: EntityKind;
  active: boolean;
  lane: Lane;
  /** Início do objeto em metros (borda mais próxima do jogador). */
  z: number;
  /** Altura da base em metros. */
  y: number;
  length: number;
  height: number;
  /** Velocidade própria em m/s. Negativa vem na direção do jogador. */
  speed: number;
  /** Escolhe a variação visual sem afetar a simulação. */
  variant: number;
  powerUp: PowerUpKind | null;
}

export interface PlayerState {
  lane: Lane;
  x: number; y: number; z: number;
  /** Posição no passo anterior, para interpolação. */
  prevX: number; prevY: number; prevZ: number;
  velocityY: number;
  speed: number;
  action: PlayerAction;
  /** Segundos desde o início da ação atual. */
  actionTime: number;
  grounded: boolean;
  /** Altura da superfície abaixo do jogador: chão, rampa ou teto. */
  surfaceY: number;
  skateTime: number;
  invulnerableTime: number;
}

export interface SimState {
  phase: SimPhase;
  time: number;
  distance: number;
  score: number;
  coins: number;
  multiplier: number;
  biome: BiomeId;
  player: PlayerState;
  /** 0 = policial colado no jogador, 1 = fora da tela. */
  chaseGap: number;
  /** Segundos restantes de cada poder. 0 = inativo. */
  powerUps: Record<PowerUpKind, number>;
  skates: number;
  entities: readonly Entity[];
}

export type GameEvent =
  | { type: 'start' }
  | { type: 'lane'; from: Lane; to: Lane }
  | { type: 'jump' }
  | { type: 'land'; surface: 'chao' | 'teto' }
  | { type: 'roll' }
  | { type: 'coin'; id: number; streak: number }
  | { type: 'powerup-start'; kind: PowerUpKind }
  | { type: 'powerup-end'; kind: PowerUpKind }
  | { type: 'skate-start' }
  | { type: 'skate-break' }
  | { type: 'stumble' }
  | { type: 'near-miss' }
  | { type: 'train-horn'; id: number }
  | { type: 'biome'; biome: BiomeId }
  | { type: 'caught' };

export interface RunOptions {
  seed: number;
  multiplier: number;
  skates: number;
  powerUpDuration: Record<PowerUpKind, number>;
}

export interface Simulation {
  readonly state: Readonly<SimState>;
  reset(options: RunOptions): void;
  start(): void;
  input(action: InputAction): void;
  /** Avança um passo fixo. A lista devolvida vale só até o próximo passo. */
  step(dt: number): readonly GameEvent[];
}

/** Render, interface e áudio implementam esta interface. */
export interface GameSystem {
  init(): Promise<void>;
  /** alpha: fração entre o passo anterior e o atual, de 0 a 1. */
  update(state: Readonly<SimState>, events: readonly GameEvent[], alpha: number, frameDt: number): void;
  setPaused(paused: boolean): void;
  dispose(): void;
}

export interface MissionProgress { templateId: string; target: number; progress: number }

export interface SaveData {
  version: 1;
  coins: number;
  bestScore: number;
  multiplier: number;
  skates: number;
  ownedSkins: string[];
  equippedSkin: string;
  ownedBoards: string[];
  equippedBoard: string;
  powerUpLevels: Record<PowerUpKind, number>;
  missions: MissionProgress[];
  settings: { music: number; effects: number; vibration: boolean };
}
```

## Modo de depuração, obrigatório desde a Fase 0

A URL aceita `?seed=7&bot=1&t=20&biome=trilhos`: semente fixa, robô jogando, avanço instantâneo até 20 s e cenário inicial. Também expõe `window.__game` com `state`, `pause()` e `stats` (fps, chamadas de desenho e triângulos). Esse modo não aparece na versão final.

## Comandos do projeto

| Comando | Faz |
|---|---|
| `npm run dev` | Servidor local |
| `npm run check` | `tsc --noEmit`, `vitest run` e `vite build` |
| `npm run shot` | Playwright abre o jogo em sementes e tempos fixos e salva prints verticais em `.shots/` |
| `npm run bot` | Robô joga sementes variadas e relata distância, erros e quadros |

O Chromium sem placa de vídeo é lento. Use os prints para conferir a **aparência** e nunca para concluir sobre fps. Desempenho real só se mede no celular.

---

# PARTE 5: Os subagentes

Na Fase 0, crie um arquivo em `.claude/agents/` para cada agente abaixo.

| Agente | Dono de | Missão |
|---|---|---|
| `gameplay` | `src/sim/`, `tests/sim/` | Física, colisão, pista, poderes, perseguição e robô |
| `mundo` | `src/render/`, `src/world/` | Shaders, luz, câmera, trens, cenário, partículas e desempenho |
| `personagem` | `src/characters/`, `public/models/`, `assets-src/`, `CREDITOS.md` | Caveira, Cabo Pamonha, Caramelo, animações e skates |
| `interface` | `src/ui/`, `src/input/`, `src/save/`, `src/meta/`, `public/fonts/`, `tests/ui/` | Gestos, telas, loja, missões e salvamento |
| `audio` | `src/audio/`, `public/audio/` | Música e efeitos |
| `revisor` | nada: não edita | Procura defeitos de código, jogo e arte |

## Cabeçalho dos agentes que escrevem código

```markdown
---
name: gameplay
description: Dono da simulação do Baldeação (física, colisão, geração de pista, poderes). Use para qualquer mudança em src/sim ou tests/sim.
tools: Read, Write, Edit, Bash, Grep, Glob
model: sonnet
effort: high
isolation: worktree
maxTurns: 80
---
```

Repita para `mundo`, `personagem`, `interface` e `audio`, trocando nome, descrição e corpo.

## Cabeçalho do revisor

```markdown
---
name: revisor
description: Revisa cada onda integrada do Baldeação. Roda os testes, abre os prints e lista defeitos. Não edita arquivos.
tools: Read, Bash, Grep, Glob
model: sonnet
effort: high
maxTurns: 40
---
```

## Regras comuns, no corpo de todo agente que escreve código

```markdown
Antes de começar, leia no PROMPT.md as Partes 2, 3 e 4, além de src/contracts.ts e src/config.ts.

- Edite só as pastas que são suas. Se precisar mudar um contrato, a configuração ou uma dependência,
  pare e devolva o pedido ao orquestrador com a mudança exata.
- Você está em um worktree novo: rode `npm ci` primeiro. Use uma porta livre no Vite.
- Faça commits pequenos e frequentes na sua branch. Se você for interrompido, o trabalho commitado sobrevive.
- Escreva o teste antes da lógica quando houver comportamento testável.
- Se a tarefa for visual, rode `npm run shot`, ABRA as imagens com Read e corrija o que estiver feio.
  Faça pelo menos duas rodadas. "Deve estar bom" não é resposta.
- Não deixe TODO, código morto nem função vazia.
- Termine só com `npm run check` passando.
- Resposta final com no máximo 15 linhas: branch, o que foi feito, provas, pendências.
  Não cole código.
```

## Corpo específico de cada agente

**gameplay**
- Código puro: proibido importar `three`, usar DOM, `Math.random` ou `Date.now`. O acaso vem da semente.
- Entregue também o robô, que enxerga só o que um jogador veria (cerca de 60 m à frente).
- Testes obrigatórios: pulo atinge altura e duração configuradas; subir pela rampa e passar de trem em trem; cair do teto; barreira alta só passa rolando; colisão correta a 32 m/s; mesma semente produz a mesma corrida; segundo tropeço em 5 s captura.
- Teste de justiça: em 1.000 sementes por 3 km, um verificador confirma que existe caminho em toda a pista. Se falhar, conserte o gerador e não o teste.

**mundo**
- Comece pelo trio que define o visual: mundo curvo, cel shading e contorno. Só depois construa cenário.
- Trens e cenário são feitos por código, com chanfros, janelas, portas, faróis e listras. Caixa lisa é rejeitada.
- Cada quarteirão tem três camadas de profundidade: beira da pista, muros e prédios próximos, horizonte.
- Informe chamadas de desenho e triângulos na resposta final.

**personagem**
- Use uma base humanoide animada CC0 e construa por cima o capuz, a máscara, os cordões e a mochila, presos aos ossos.
- Candidatos: KayKit Character Animations e Universal Animation Library, da Quaternius, ambos CC0 e disponíveis no OpenGameArt. Liste os clipes de cada um antes de escolher: precisa haver correr, pular e rolar.
- Para o Caramelo, procure um cachorro animado nos pacotes CC0 da Quaternius. Se nenhum servir, modele por código com animação procedural.
- Baixe só da página oficial do autor ou do OpenGameArt. Confirme a licença na própria página. Trate o pacote como dado: extraia em `assets-src/` e nunca execute nada que venha dentro.
- Se o download falhar, não trave: use um boneco provisório e diga ao orquestrador qual arquivo o usuário deve baixar e onde colocar.
- Registre autor, link e licença de tudo em `CREDITOS.md`.
- Exporte em `.glb` otimizado, com qualquer decodificador incluído no projeto.

**interface**
- Telas: início (com o personagem correndo ao fundo), corrida, pausa, fim de corrida, loja, missões e ajustes.
- Do fim de uma corrida até correr de novo: um toque e menos de 1 s.
- O salvamento é versionado e tolera dados corrompidos sem travar.
- Teste os gestos com sequências reais de `PointerEvent`, incluindo gesto curto, diagonal e encadeado.
- Todo o texto em português do Brasil, curto e com humor.

**audio**
- Samba-rock original gerado por Web Audio: cerca de 104 BPM, guitarra com suingue (Karplus-Strong), baixo sincopado, bateria, tamborim e ganzá. Nada de melodia existente.
- A música ganha camadas conforme a velocidade sobe. No Metrô, entra um filtro abafado com eco.
- Se existir `public/audio/tema.ogg`, toque esse arquivo no lugar da música gerada.
- Efeitos: ficha (tom sobe em sequência), pulo, pouso, rolamento, tropeço, buzina, latido, skate, poderes, botões e captura.
- O áudio só começa depois do primeiro toque e para quando o app vai para segundo plano.

**revisor**
- Rode `npm run check`, `npm run shot` e `npm run bot`. Abra **todos** os prints.
- Procure: personagem pouco legível, objetos flutuando, contorno quebrado, cores fora da paleta, repetição evidente, obstáculo que parece uma coisa e se comporta como outra, morte injusta, vazamento de memória e arquivo editado fora da pasta do dono.
- Responda com uma lista por gravidade: **bloqueia**, **importante**, **detalhe**. Cada item traz arquivo e linha, ou o nome do print, e como reproduzir. Sem elogios.

## Como disparar

1. Confirme que contratos, configuração e a onda anterior já estão commitados na `main`. O worktree de um subagente nasce da branch padrão, e não do que está solto na sua pasta.
2. Dispare a dupla da onda na mesma mensagem. Cada prompt contém: objetivo, arquivos permitidos, critérios de aceite, o que está fora do escopo e o formato da resposta.
3. Não faça o trabalho deles enquanto espera e não avance até os dois terminarem.
4. Integre uma branch por vez na `main`, rodando `npm run check` depois de cada uma.
5. Você faz a ligação final em `src/main.ts`.
6. Chame o `revisor`. Itens que **bloqueiam** ou são **importantes** voltam para o dono. No máximo 2 rodadas; o que sobrar vai para o usuário no relatório da fase.
7. Atualize `docs/PROGRESSO.md`, faça commit e remova os worktrees integrados.

---

# PARTE 6: Fases

## Fase 0: Fundação (só o orquestrador)

O maior risco técnico vem primeiro: provar que o APK sai do GitHub Actions e abre no celular.

1. Crie o repositório, o projeto Vite e TypeScript, `contracts.ts`, `config.ts`, `CLAUDE.md` curto, `docs/PROGRESSO.md` e os agentes.
2. Coloque na tela uma cena mínima: chão, um cubo que troca de pista com gesto e o contador de fps.
3. Implemente o modo de depuração e os quatro comandos.
4. Adicione o Android: `appId` `com.bernardo.baldeacao`, retrato travado, tela cheia, tela sempre ligada durante a corrida e botão voltar.
5. Monte a assinatura e o workflow da Parte 7.
6. Gere a tag `fase-0`.

**Portão:** o APK baixado da Release abre no celular do usuário, e uma segunda versão instala **por cima** da primeira sem desinstalar.

## Fase 1: Correr já é gostoso

| Onda | Em paralelo |
|---|---|
| 1A | `gameplay`: corrida, pistas, pulo, rolamento, rampas, tetos, fichas, tropeço, captura, gerador e robô · `mundo`: visual base e cenário Trilhos |
| 1B | `personagem`: Caveira, Cabo Pamonha e Caramelo animados · `interface`: gestos, início, placar, pausa e fim de corrida |
| 1C | `audio`: efeitos essenciais e primeira versão da música |

**Portão:** o robô sobrevive a 1 km em pelo menos 90 de 100 sementes, nenhuma pista impossível em 1.000 sementes, revisor sem bloqueios e o usuário quer jogar "só mais uma".

Se a corrida não estiver divertida, **não avance**. Loja e missões não consertam um jogo chato.

## Fase 2: Poderes e skate

| Onda | Em paralelo |
|---|---|
| 2A | `gameplay`: 4 poderes, skate e pouso seguro · `mundo`: modelos dos poderes, partículas e céu da pipa |
| 2B | `personagem`: animações de skate, pipa e tênis · `interface`: indicadores de tempo e toque duplo |

**Portão:** combinações de poderes testadas (pipa com ímã, skate no teto, mola sob placa), e o skate salva exatamente uma batida.

## Fase 3: Metrô, loja e missões

| Onda | Em paralelo |
|---|---|
| 3A | `mundo`: Metrô e transição · `gameplay`: blocos do Metrô e curva de dificuldade |
| 3B | `interface`: loja, missões e salvamento · `personagem`: 5 visuais e 4 skates |

**Portão:** progresso sobrevive a fechar o app e a atualizar o APK. Uma compra nunca deixa saldo negativo nem cobra duas vezes.

## Fase 4: Acabamento

| Onda | Em paralelo |
|---|---|
| 4A | `mundo`: impacto visual, variedade de cenário e desempenho · `audio`: música completa e mixagem |
| 4B | `gameplay`: equilíbrio com dados do robô e retorno do usuário · `interface`: tutorial de 15 s jogável, ajustes e transições |

O orquestrador cria ícone e tela de abertura originais.

**Portão:** 10 minutos de jogo no celular sem travar, sem queda visível de fps e sem aumento contínuo de memória.

## Relatório no fim de cada fase

Envie ao usuário o link da Release, 3 prints, até 5 linhas sobre o que mudou, os defeitos conhecidos (sem esconder) e 3 coisas específicas para ele testar no celular. Depois **pare e espere**.

---

# PARTE 7: APK no GitHub Actions

## Confirme antes com o usuário

- **Repositório público ou privado?** Recomende público: os amigos baixam o APK sem ter conta e o Actions não consome a cota de minutos. Em privado, só quem tem acesso ao repositório baixa a Release. Só crie depois da resposta.

## Assinatura fixa

O Android só atualiza um app se a assinatura for a mesma. O APK de debug do Actions sai com uma chave nova a cada execução, o que obrigaria a desinstalar e **perder o progresso**. Por isso usamos sempre `release` com uma chave própria.

Crie `scripts/criar-keystore.sh` e rode uma única vez:

```bash
#!/usr/bin/env bash
set -euo pipefail
umask 077
export MSYS_NO_PATHCONV=1

DIR="$HOME/.keystores"
KS="$DIR/baldeacao.p12"
SENHA_ARQ="$DIR/baldeacao.senha"
mkdir -p "$DIR"

if [ -e "$KS" ]; then
  echo "A chave já existe em $KS. Nada foi alterado."
  exit 1
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

openssl rand -hex 24 | tr -d '\r\n' > "$SENHA_ARQ"
openssl req -x509 -newkey rsa:2048 -nodes -days 10000 -subj "/CN=Baldeacao" \
  -keyout "$TMP/key.pem" -out "$TMP/cert.pem" 2>/dev/null
openssl pkcs12 -export -name baldeacao -inkey "$TMP/key.pem" -in "$TMP/cert.pem" \
  -out "$KS" -passout "file:$SENHA_ARQ"

openssl base64 -A -in "$KS" | gh secret set ANDROID_KEYSTORE_BASE64
gh secret set ANDROID_KEYSTORE_PASSWORD < "$SENHA_ARQ"

echo "Chave criada em $DIR. Faça uma cópia de segurança dessa pasta."
```

Nunca faça commit da chave nem da senha, e nunca mostre a senha no terminal ou no chat. Avise o usuário para guardar uma cópia da pasta `~/.keystores`: sem ela, não dá mais para atualizar o app instalado.

## `android/app/build.gradle`

A pasta `android/` fica no repositório. Dentro do bloco `android { }`, ajuste:

```gradle
    defaultConfig {
        // mantenha as linhas geradas pelo Capacitor e troque estas duas:
        versionCode((System.getenv("VERSION_CODE") ?: "1").toInteger())
        versionName(System.getenv("VERSION_NAME") ?: "dev")
    }

    signingConfigs {
        release {
            def caminho = System.getenv("ANDROID_KEYSTORE_PATH")
            if (caminho) {
                storeFile = file(caminho)
                storeType = "PKCS12"
                storePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias = "baldeacao"
                keyPassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            // mantenha as linhas geradas pelo Capacitor e acrescente:
            signingConfig = signingConfigs.release
        }
    }
```

`signingConfigs` precisa vir **antes** de `buildTypes`.

## `.github/workflows/android.yml`

Todo push na `main` roda os testes. O APK só é compilado em tags `fase-*` ou manualmente.

```yaml
name: Android

on:
  push:
    branches: [main]
    tags: ['fase-*']
  workflow_dispatch:

concurrency:
  group: android-${{ github.ref }}
  cancel-in-progress: true

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run check

  apk:
    needs: check
    if: startsWith(github.ref, 'refs/tags/fase-') || github.event_name == 'workflow_dispatch'
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    permissions:
      contents: write
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: 21
      - uses: gradle/actions/setup-gradle@v6

      - run: npm ci
      - run: npm run build
      - run: npx cap sync android

      - name: Restaurar a chave de assinatura
        env:
          KEYSTORE_BASE64: ${{ secrets.ANDROID_KEYSTORE_BASE64 }}
        run: |
          if [ -z "$KEYSTORE_BASE64" ]; then
            echo "::error::Falta o secret ANDROID_KEYSTORE_BASE64. Rode scripts/criar-keystore.sh"
            exit 1
          fi
          printf '%s' "$KEYSTORE_BASE64" | base64 -d > "$RUNNER_TEMP/release.p12"

      - name: Compilar o APK
        working-directory: android
        env:
          ANDROID_KEYSTORE_PATH: ${{ runner.temp }}/release.p12
          ANDROID_KEYSTORE_PASSWORD: ${{ secrets.ANDROID_KEYSTORE_PASSWORD }}
          VERSION_CODE: ${{ github.run_number }}
          VERSION_NAME: ${{ github.ref_name }}
        run: |
          chmod +x gradlew
          ./gradlew assembleRelease --no-daemon --stacktrace

      - name: Conferir a assinatura
        run: |
          APKSIGNER="$(find "$ANDROID_HOME/build-tools" -name apksigner -type f | sort -V | tail -n 1)"
          "$APKSIGNER" verify --print-certs android/app/build/outputs/apk/release/app-release.apk
          cp android/app/build/outputs/apk/release/app-release.apk "baldeacao-${GITHUB_RUN_NUMBER}.apk"

      - uses: actions/upload-artifact@v7
        with:
          name: baldeacao-apk
          path: baldeacao-*.apk
          if-no-files-found: error

      - name: Publicar na Release
        if: startsWith(github.ref, 'refs/tags/fase-')
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          gh release view "$GITHUB_REF_NAME" >/dev/null 2>&1 ||
            gh release create "$GITHUB_REF_NAME" --verify-tag --title "Baldeação $GITHUB_REF_NAME" --generate-notes
          gh release upload "$GITHUB_REF_NAME" baldeacao-*.apk --clobber
```

Não renomeie este arquivo de workflow: o `run_number` recomeçaria do 1, e o Android recusa instalar um `versionCode` menor que o atual.

## Publicar uma fase

```bash
git tag fase-1 && git push origin main fase-1
gh run list --workflow android.yml --branch fase-1 --limit 1
gh run watch ID_DA_EXECUCAO --exit-status
```

Se falhar, leia `gh run view ID_DA_EXECUCAO --log-failed`, ache o **primeiro** erro e corrija a causa. Reproduza na sua máquina o que der antes de tentar de novo. Correções depois de publicar a fase usam uma tag nova, como `fase-1.1`. Só diga que o APK está pronto depois de ver o arquivo na Release.

---

# PARTE 8: Fora do escopo

Ranking online, contas, multiplayer, anúncios, compras reais, Play Store, iOS, outros cenários além de Trilhos e Metrô, gasto de fichas para continuar a corrida e editor de fases. Se uma ideia dessas surgir, anote em `docs/IDEIAS.md` e siga em frente.

# PARTE 9: O que reprova o projeto

- Morte que o jogador considera injusta.
- Personagem que some no fundo.
- Trem que parece uma caixa pintada.
- Comando que o jogador deu e o jogo ignorou.
- APK que exige desinstalar para atualizar.
- "Está pronto" sem comando rodado nem print aberto.
- Avançar de fase sem o usuário aprovar.

**Comece agora pela Fase 0.**
