# Progresso

## Fase 0: Fundação (em andamento)

- [x] Projeto Vite e TypeScript, contratos, configuração, agentes
- [x] Cena mínima: chão, dormentes, cubo que troca de pista por gesto, contador de fps
- [x] Modo de depuração e os comandos `dev`, `check`, `shot` e `bot`
- [x] Android: retrato, tela cheia, tela ligada na corrida, botão voltar
- [x] Workflow e script da chave
- [ ] Usuário roda `scripts/criar-keystore.sh` no próprio computador
- [ ] Tag `fase-0` e APK na Release
- [ ] Portão: o APK abre no celular, e uma segunda versão instala por cima

## Decisões tomadas no caminho

- **Repositório:** `Bernardo928/didactic-sniffle`, já existia e é público.
- **Dependência extra:** `@capacitor/app`, oficial, para o botão voltar.
- **Gesto de voltar do Android:** deslizar perto da borda é também o gesto de trocar de pista. Durante a corrida, o plugin nativo `Screen` desliga o gesto de voltar nos 75% de baixo da tela. No quarto de cima ele continua pausando.
- **`appCategory="game"`:** o Android 16 ou mais novo ignora a trava de retrato em telas grandes, exceto em jogos.
- **`scripts/criar-keystore.sh`:** se o envio dos secrets falhar, rodar de novo reenvia a mesma chave. A versão do PROMPT.md travava nesse caso.
- **Gesto longo:** vale uma troca de pista só. Uma direção nova no mesmo toque dispara outra ação.
- **Dois polegares:** o dedo mais recente assume o gesto, sem esperar o primeiro soltar.
- **Versão e aberturas na tela:** provam no celular que a atualização instalou por cima sem apagar os dados. Saem na Fase 1.
- **Playwright fixado em 1.63.0:** é a versão que combina com o Chromium do ambiente de nuvem.

## Limites conhecidos

- A simulação só corre e troca de pista. Pulo, rolamento, skate e colisão entram nas próximas fases.
- `npm audit` acusa `plist`, usado pelo `@capacitor/cli` só para iOS. Não vai no APK.
- O ícone e a tela de abertura são os padrões do Capacitor até a Fase 4.
