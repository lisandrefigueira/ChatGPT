# Detetives da Família

Jogo de investigação cooperativo para jogar em família, **cada pessoa no seu celular**. Para 1 a 6 jogadores, uns 60 a 90 minutos.

O caso atual é **"O Broche da Vovó Celeste"**: na festa de 90 anos, a joia da família some da gaveta. É uma obra de ficção, com pessoas, lugares e fatos inventados. Uso familiar, sem fins comerciais. O primeiro caso ("O Último Almoço de Domingo") está no histórico do Git, commit 38348b9.

## Como se joga

1. Uma pessoa abre o site, digita o nome e toca em **Criar uma sala nova**. Aparece um código de 4 letras.
2. Os outros abrem o mesmo site, digitam o nome e o código (ou tocam no link de convite).
3. O anfitrião toca em **Começar a investigação**.
4. Na aba **Casa**, cada um entra num cômodo e vasculha os objetos. Na aba **Suspeitos**, interroga as pessoas e mostra provas. Quem acha uma pista lê em voz alta ou toca em "Enviar para o grupo".
Na aba **Grade**, o grupo cruza suspeitos, lugares e objetos para descobrir onde cada um estava na hora da troca e com o quê.
5. Na aba **Investigar** o grupo combina uma teoria e a apresenta ao **Delegado**. Ele diz quantas respostas estão certas, sem dizer quais. Quando acertam, libera coisas novas para achar e o próximo objetivo.
6. São 3 objetivos. No fim aparece o epílogo, com a pontuação (dicas usadas e teorias erradas).

Quem fecha o navegador ou perde o sinal volta sozinho para a mesma sala, com as mesmas pistas.

## Rodar no seu computador

```bash
cd jogo-detetive
npm install
npm start        # http://localhost:3000
npm test         # joga o caso inteiro com jogadores simulados
```

Para testar com os celulares na mesma rede Wi-Fi, abra `http://IP-DO-COMPUTADOR:3000` em cada aparelho.

## Colocar online (de graça)

O jogo é um único servidor Node (HTTP + WebSocket), sem banco de dados e sem etapa de build. As salas ficam na memória e somem se o servidor reiniciar.

**Render.com (mais simples):**

1. Crie uma conta e escolha **New → Web Service**, conectando este repositório do GitHub.
2. Preencha:
   - **Root Directory:** `jogo-detetive`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
3. Quando terminar, o Render dá um endereço `https://algo.onrender.com`. Mande esse link para a família.

No plano gratuito o servidor "dorme" depois de uns 15 minutos sem uso e demora cerca de 1 minuto para acordar na primeira visita. Abra o site alguns minutos antes de começar a jogar. Funciona igual em Railway, Fly.io e qualquer lugar que rode Node 18 ou mais novo (a porta vem da variável `PORT`).

Dica: no celular, "Adicionar à tela inicial" instala o jogo como se fosse um app.

## Como o jogo funciona por dentro

- `server/caso.js`: **todo o conteúdo do caso** (suspeitos, pistas, objetivos, dicas, epílogo). É o único arquivo que precisa mudar para criar um caso novo.
- `server/index.js`: salas, sincronização e validação das respostas. O gabarito, as dicas e as pistas ainda não liberadas **nunca saem do servidor**, então ninguém descobre a solução inspecionando o celular.
- `public/`: a interface (HTML, CSS e JavaScript puros, pensada para celular). `public/art.js` tem os retratos e os cômodos desenhados.
- `test/jogo.test.js`: teste automático do fluxo completo.

## Criar outros casos

Copie a estrutura de `server/caso.js`. Cada caso tem 3 ingredientes:

- **Pistas** em fases (1, 2, 3). Cada fase só aparece depois de o grupo resolver o objetivo anterior.
- **Objetivos** com perguntas de escolha única ou múltipla e 3 dicas em escada.
- **Um culpado dedutível**: confira se as pistas bastam para chegar nele, e se cada álibi tem uma prova.

Para fazer um caso novo a partir de padrões de casos reais, troque tudo: nomes, cidade, época, profissões, método e motivação. Não use pessoas reais nem acontecimentos que dê para reconhecer.
