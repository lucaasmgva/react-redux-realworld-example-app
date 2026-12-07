# Arquitetura — Conduit Modernized

## Visão geral

Aplicação SPA client-side construída com Vite, React 19, TypeScript strict, TanStack Query 5, React Router 8 e Zod. Substitui a arquitetura original baseada em CRA + Redux por ferramentas modernas, mantendo o comportamento visível ao usuário e a compatibilidade com a API RealWorld.

```mermaid
graph TD
    Browser[Browser / Usuário] -->|HTTP| Router[React Router 8]
    Router -->|Rotas| Home[Home / Feed]
    Router -->|Rotas| Article[Artigo]
    Router -->|Rotas| Editor[Editor]
    Router -->|Rotas| Profile[Perfil]
    Router -->|Rotas| Settings[Configurações]
    Router -->|Rotas| Login[Login]
    Router -->|Rotas| Register[Cadastro]

    Home --> Query[useQuery @ TanStack Query]
    Article --> Query
    Editor --> Mutation[useMutation @ TanStack Query]
    Profile --> Query
    Settings --> Mutation
    Login --> Mutation
    Register --> Mutation

    Query --> Agent[agent.ts / api.ts]
    Mutation --> Agent

    Agent -->|Fetch nativo| API[(API RealWorld https://api.realworld.show/api)]
    Agent -->|Validação| Zod[Zod schemas]

    Session[SessionProvider Context] -->|JWT| LocalStorage[(localStorage)]
    Session -->|401 handler| Agent
    Session -->|Token| Query
    Session -->|Token| Mutation

    Query --> Cache[QueryClient Cache]
    Mutation --> Cache

    style API fill:#f9f,stroke:#333
    style LocalStorage fill:#bbf,stroke:#333
```

## Organização do projeto

```
src/
  components/      Componentes de UI reutilizáveis (sem lógica de rota)
  hooks/           Hooks customizados (ex: useSession)
  lib/             Camada de API, schemas Zod, queries, utilitários
  routes/          Páginas/rotas da aplicação (Home, Article, Editor, etc.)
  test/            Setup e utilitários de teste Vitest
```

## Responsabilidades por camada

| Camada | Responsabilidade | Arquivos-chave |
|--------|-----------------|----------------|
| `lib/api.ts` | Camada HTTP nativa `fetch`, validação Zod de resposta, `AbortSignal`, handler de 401 | `src/lib/api.ts` |
| `lib/agent.ts` | Facade tipada sobre `api.ts` (Articles, Comments, Tags, Profile, User) | `src/lib/agent.ts` |
| `lib/queries.ts` | Chaves de query do TanStack Query (articleKeys, commentKeys, tagKeys) | `src/lib/queries.ts` |
| `lib/errors.ts` | Mapeamento de erros de API para formulários | `src/lib/errors.ts` |
| `hooks/session.tsx` | Gerenciamento de sessão JWT via Context API + localStorage | `src/hooks/session.tsx` |
| `routes/*` | Páginas por rota, composição de componentes, queries/mutations locais | `src/routes/` |
| `components/*` | Componentes de UI puros, sem dependência de rota | `src/components/` |

## Fluxo de requisições

1. Componente chama `useQuery` ou `useMutation` com chave e função do `agent.ts`.
2. `agent.ts` delega para `api.ts`, que executa `fetch` com:
   - Header `Authorization: Token <jwt>` quando presente.
   - `AbortSignal` opcional para cancelamento.
   - Validação do corpo da resposta contra schema Zod via `safeParse`.
3. Em caso de 401, `api.ts` chama o handler registrado pelo `SessionProvider`, que invalida a sessão.
4. TanStack Query armazena o resultado no cache e notifica os componentes inscritos.

## Validação Zod

Todos os schemas de resposta estão em `src/lib/api-schemas.ts`. Endpoints com corpo vazio (ex: DELETE 204) validam contra `EmptyResponseSchema`. Nenhuma resposta é tratada como `undefined as T`.

## Tratamento de erros

- Erros de validação Zod lançam `ResponseValidationError`.
- Erros de rede são capturados e exibidos via `ListErrors` nos formulários.
- `ErrorBoundary` captura erros de renderização de componentes filhos.

## Autenticação

JWT armazenado em `localStorage` (contrato RealWorld). Token enviado no header `Authorization` de requisições autenticadas. HTTP 401 invalida a sessão globalmente.

## Cache

TanStack Query `QueryClient` com `staleTime` padrão. Invalidação seletiva após mutations (ex: publicar artigo invalida `articleKeys.all`). Logout limpa todo o cache (`queryClient.clear()`).

## Testes

- **Unitários (Vitest):** `src/lib/api.test.ts`, `src/lib/api-schemas.test.ts`, `src/lib/errors.test.ts`.
- **Componentes (Vitest + Testing Library):** `src/components/ListErrors.test.tsx`, `src/components/ErrorBoundary.test.tsx`.
- **E2E (Playwright):** 9 cenários comportamentais + 2 de acessibilidade (axe).

## CI/CD

GitHub Actions executa: `npm ci`, `typecheck`, `lint`, `test`, `test:coverage`, `build`, `audit` e E2E com Chromium. GitHub Actions e Dependabot estão configurados.

## Segurança

- CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy via `vercel.json`.
- DOMPurify sanitiza HTML gerado pelo Marked.
- Ações do GitHub pinadas por SHA.
- Nenhum segredo no bundle de produção.
- JWT em `localStorage` (limitação conhecida do contrato RealWorld).

## Performance

- Code splitting por rota via `React.lazy` + `Suspense`.
- Importações dinâmicas para `marked` e `dompurify` (somente em `ArticleBody`).
- React Compiler habilitado (`compiler: true`).
- Script de budget de bundle (`scripts/check-bundle-budget.mjs`).

## Acessibilidade

- Testes E2E com axe-core (WCAG 2.2 A/AA) em Home, Login, Register, Artigos, Perfil, Editor, Configurações.
- HTML semântico preferido sobre ARIA.
- Limitações de auditoria manual documentadas.

## Decisões arquiteturais

| Decisão | Justificativa |
|---------|--------------|
| Remoção do Redux | Estado de sessão pequeno não justificava store global; Context API + TanStack Query são suficientes |
| TanStack Query | Gerenciamento maduro de server state com cache, revalidação e devtools |
| Fetch nativo | Substitui SuperAgent; reduz dependências; integrada com `AbortSignal` |
| Validação Zod em runtime | Garante contratos de API mesmo com respostas inesperadas |
| Preservação da SPA | Mantém comportamento de navegador e URLs do RealWorld |
| JWT em `localStorage` | Preserva contrato RealWorld; trade-off documentado |
| Migração incremental | Cada marco foi revisável e gated por comportamento; sem reescrita de big bang |

## Limitações

- JWT visível via JavaScript (`localStorage`).
- Não há testes E2E em ambiente local sem Docker.
- Lighthouse não executado neste ambiente (limitação do terminal).
- Auditoria manual de acessibilidade não executada (requer leitores de tela/dispositivos físicos).
