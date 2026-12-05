# Princípios (valem para o projeto inteiro)

## Como trabalhamos
- Plan mode primeiro: leia, verifique e proponha o plano em até 10 linhas. Só execute (Act mode) depois do meu "ok".
- Um marco por vez. Ao terminar: rode typecheck, lint, testes e build; resuma em até 12 linhas (o que fez, o que decidiu, o que vem a seguir); PARE e espere minha aprovação.
- No máximo 3 tentativas por problema. Passou disso, pare e explique o que tentou.
- Nunca deixe servidor de desenvolvimento em primeiro plano (trava o terminal): suba em segundo plano e encerre ao terminar, ou use testes com timeout. Em erro de build, trabalhe com o trecho relevante, não com o log inteiro.
- Segredos só em `.env.local`; nunca no prompt nem no repositório.

## Como escrevemos código
- Simplicidade acima de tudo: a menor estrutura que resolve. Sem abstração antes do segundo uso. Sem pasta, camada ou arquivo "para o futuro".
- Dependências: só as listadas no prompt (e as que o projeto já tem). Qualquer outra: pare e pergunte, com uma frase de justificativa.
- Seu conhecimento de bibliotecas pode estar desatualizado. Antes de usar uma API, leia a documentação oficial da versão atual e fixe a versão instalada. Recurso experimental ou instável: use a alternativa estável e registre em Decisions.
- TypeScript strict, sem `any`. Lógica de domínio em funções puras com testes (Vitest). Teste unitário só onde há lógica densa; fluxos ficam no E2E.
- Fatias verticais pequenas, sempre funcionando. Um commit por passo lógico (Conventional Commits, em inglês).
- Código, nomes, commits e README em inglês. Textos da interface em pt-BR (exceto no Conduit, que mantém o original).
- Nada de TODO, código morto, mock esquecido ou console.log no que for commitado.
- Acessibilidade básica sempre: HTML semântico, foco visível, tudo operável por teclado.

## Como registramos
- O README tem uma seção "Decisions": escolhi X, descartei Y porque Z. Cada entrada termina com "Em uma frase:" (como eu explicaria isso numa entrevista). Atualize ao fim de cada marco.
- Nunca declare algo pronto sem ter rodado os comandos. O que não puder ser verificado, diga.
