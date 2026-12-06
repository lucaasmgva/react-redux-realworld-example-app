# Conduit: de 2020 para hoje

## A ideia
Pegar um app React + Redux real de 2020 e levá-lo até hoje **sem quebrar nenhum comportamento**, provando cada passo com testes e números. O app é o pretexto; o método é o portfólio.

## O ponto de partida
Fork de `gothinkster/react-redux-realworld-example-app` (MIT: mantenha o LICENSE e o crédito). O repositório está arquivado desde 2021, usa create-react-app e npm, sobe na porta 4100 e fala com a API RealWorld através de `src/agent.js` (constante `API_ROOT`). O README original ainda aponta para um host público antigo (`conduit.productionready.io/api`) que talvez não exista mais.

## O princípio
**O comportamento é a especificação.** Os testes E2E nascem contra o app ANTIGO e rodam sem alteração depois de cada fase. Nunca altere um teste para fazê-lo passar: se o comportamento mudou de verdade, pare e me pergunte.

## Cada peça responde a um problema
| Problema do app de 2020 | Peça |
|---|---|
| create-react-app foi descontinuado e o build é lento | Vite. Primeiro com as versões originais de React, Router e Redux; o React sobe depois, em degraus |
| O store Redux é quase todo cache de dados do servidor | TanStack Query; o que sobrar de estado de cliente (o usuário logado) vive em contexto. Meta: nenhum store global |
| JavaScript sem rede de segurança | TypeScript gradual (`allowJs`), começando pela camada de API |
| Formulários com handlers manuais | `<form action>` + `useActionState`; erros 422 da API mapeados para os campos |
| Markdown do servidor renderizado sem proteção | DOMPurify, carregado sob demanda |
| "Funciona na minha máquina" | Playwright e GitHub Actions |

O CSS original do tema RealWorld fica **intocado** (o foco é migração, não redesign). Dependências permitidas: as que já existem, mais `vite`, `@vitejs/plugin-react`, `typescript`, `@tanstack/react-query`, `dompurify`, `@playwright/test` e o React Router atual. Mantenha o npm (trocar de gerenciador seria ruído).

## Estrutura ao final
```
e2e/                    testes Playwright
src/api.ts              fetch fino e tipado (token JWT anexado em um único ponto)
src/queries.ts          hooks do TanStack Query
src/routes/             home, article, editor, profile, settings, auth
docs/migration-log.md   tabela antes/depois + uma frase por fase
```

## MARCO 1 (faça só isto agora): a rede de segurança
1. Plan mode: leia o `package.json` e me diga as versões de React, Router, Redux e demais dependências. Teste se a API de `API_ROOT` responde.
2. **Backend para os testes.** Teste E2E contra uma API pública compartilhada é instável (dados alheios, limites, queda). Suba localmente um backend de referência do RealWorld (repositório `gothinkster/realworld`; escolha a implementação mais simples de rodar no Windows e documente os comandos). Se nenhuma subir com facilidade, PARE e me pergunte (alternativa: um mock fiel à spec).
3. Crie a tag `v0-original` no estado atual.
4. Torne a URL da API configurável por variável de ambiente (única mudança permitida no app antigo).
5. Escreva 6 testes E2E com Playwright contra o app antigo + backend local: cadastro/login, criar artigo, favoritar, comentar, seguir autor, paginação. Cada execução usa usuários únicos (sufixo com timestamp).
6. Meça e registre em `docs/migration-log.md` a linha "antes": tempo de build, tamanho do bundle (gzip), nº de dependências, linhas de código em `src/`, nº de reducers e de actions.
Critério de pronto: testes verdes contra o app antigo, medições registradas, commits feitos. PARE e espere minha aprovação.

## Roadmap (NÃO fazer agora)
Regra: **cada fase muda UM eixo** (ferramenta, linguagem, estado ou versão) e termina com os E2E intactos. As libs originais (`react-redux@5`, `react-router@4`, `react-router-redux`) são antigas e prendem a versão do React: por isso o React NÃO sobe junto com o Vite.
2. **CRA → Vite**, mantendo React, Router e Redux nas versões originais; medir de novo. (Só como medição, uma build experimental com Rspack numa branch descartável: uma coluna a mais na tabela.)
3. **TypeScript** gradual + `src/api.ts`, sem trocar nenhuma lib.
4. **Matriz de compatibilidade** (só documento, em `docs/compat-matrix.md`): para cada dependência, quais versões de React ela aceita (confira com `npm view <pkg> peerDependencies` e a documentação; nunca de memória) e o que muda de API. Dela sai a ordem exata dos degraus seguintes, que eu aprovo antes de executar.
5. **Redux → TanStack Query**, removendo também o `react-router-redux`: tirar o Redux primeiro elimina o maior bloqueio de versão. Conte reducers e actions removidos. Use a versão do TanStack Query compatível com o React do momento.
6. **Router e React em degraus**, na ordem que a matriz indicar (um por vez, E2E verde entre eles): Router 4 → atual; React 16 → 19.
7. Classes → funções; formulários com `<form action>` + `useActionState` (já com React 19).
8. Segurança e a11y: sanitização do markdown, revisão semântica e de teclado, axe dentro do Playwright.
9. CI + deploy; README com a tabela antes/depois e o link do PR de cada fase.
Registre em Decisions: o JWT no localStorage é decisão da spec (limitação conhecida) e por que a ordem das fases foi essa.

## Para a entrevista
A frase: "Peguei um app real de 2020, escrevi os testes que descrevem o comportamento, e migrei em fases pequenas, uma por vez; cada fase tem PR, medição e os testes não mudaram."