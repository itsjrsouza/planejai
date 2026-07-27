# PlanejAI

PlanejAI é uma aplicação web que ajuda pessoas sem conhecimento financeiro a planejar metas (uma viagem, uma reserva, a compra de um bem, etc.). O usuário responde a um formulário rápido sobre renda, gastos, dívidas e a meta desejada, e recebe um diagnóstico financeiro gerado por IA — com uma análise de viabilidade, sugestões práticas de economia, ideias de renda extra e de investimento, além de poder tirar dúvidas em um chat sobre o próprio resultado.

## Como funciona

1. **Simulação** (`/`) — um formulário em etapas (`Simulation/Form.tsx`, `FormStep.tsx`) coleta: renda mensal bruta, custos fixos, dívidas/parcelas, nome da meta, custo da meta e prazo desejado.
2. **Resultado** (`/resultado/:id`) — os dados são enviados para a IA, que devolve um diagnóstico estruturado (viabilidade, diagnóstico do orçamento, sugestões, renda extra, investimentos e uma mensagem motivacional). O usuário também pode conversar com a IA sobre o resultado (`Insights/Chat.tsx`).
3. **Histórico** (`/historico`) — todas as simulações ficam salvas no `localStorage` do navegador, permitindo revisitar resultados anteriores sem precisar de backend ou conta de usuário.

Não há backend próprio: o app roda inteiramente no cliente e chama a API do Gemini diretamente do browser.

## Tecnologias utilizadas

- **[React 19](https://react.dev/)** + **TypeScript** — biblioteca de UI e tipagem estática.
- **[Vite](https://vite.dev/)** — build tool e dev server.
- **[React Router](https://reactrouter.com/)** — roteamento entre simulação, resultado e histórico.
- **[Tailwind CSS 4](https://tailwindcss.com/)** — estilização utilitária, com suporte a tema claro/escuro (`context/theme`).
- **[Lucide React](https://lucide.dev/)** — ícones.
- **[React Loading Skeleton](https://www.npmjs.com/package/react-loading-skeleton)** — estados de carregamento enquanto a IA gera o diagnóstico.
- **ESLint + Prettier** — padronização e qualidade de código (import sorting, remoção de imports não usados, integração Prettier/Tailwind).
- **`localStorage`** — persistência das simulações e do histórico de conversas, sem necessidade de backend/banco de dados.

## Qual IA usamos e por quê

Optamos pela **API do Google Gemini** (modelo `gemini-flash-latest`, ver `src/services/aiService.ts`), acessada diretamente do frontend via `fetch`.

Motivos da escolha:

- **Custo/velocidade**: o modelo "flash" é otimizado para respostas rápidas e barato o suficiente para uma aplicação de uso frequente e sem monetização inicial, mantendo boa experiência mesmo com chamadas feitas direto do cliente.
- **Simplicidade de integração**: a API é consumida com uma chamada HTTP simples (`generateContent`), sem exigir um SDK pesado ou infraestrutura de backend própria — alinhado à natureza 100% client-side do projeto neste estágio.
- **Qualidade de texto em português**: o modelo lida bem com a geração de textos didáticos e motivacionais em português do Brasil, que é o público-alvo do produto.
- **Saída estruturada em JSON**: o prompt (`src/data/aiPrompt.ts`) força o modelo a responder em um schema JSON fixo (viabilidade, diagnóstico, sugestões, renda extra, investimentos, motivação), o que permite renderizar o resultado em componentes de UI previsíveis sem um parser complexo.

> ⚠️ Atenção: hoje a chave da API (`VITE_GEMINI_API_KEY`) é exposta no bundle do cliente, pois a chamada é feita direto do browser. Isso é aceitável apenas em protótipo/MVP — ver seção de pontos futuros abaixo.

## Rodando o projeto

```bash
pnpm install
pnpm dev
```

Crie um arquivo `.env.local` na raiz com a chave da API do Gemini:

```
VITE_GEMINI_API_KEY=sua_chave_aqui
```

Outros scripts disponíveis:

```bash
pnpm build         # build de produção (type-check + vite build)
pnpm lint          # roda o ESLint
pnpm lint:fix       # corrige problemas de lint automaticamente
pnpm format        # formata o código com Prettier
pnpm preview       # serve o build de produção localmente
```

## Estrutura do projeto

```
src/
├── components/
│   ├── features/
│   │   ├── Simulation/          # formulário de simulação (hero, steps, progresso)
│   │   ├── SimulationResults/   # cards de resultado exibidos ao usuário
│   │   └── Insights/            # diagnóstico da IA e chat de perguntas
│   ├── layout/                  # layout raiz (header, outlet do router)
│   └── shared/                  # componentes reutilizáveis (Button, Input, etc.)
├── context/theme/               # contexto de tema claro/escuro
├── data/                        # definição das etapas do formulário e dos prompts de IA
├── hooks/                       # useInsight, useConversation, useSimulationStorage, useTheme
├── pages/                       # páginas de rota (formulário, resultado, histórico)
├── services/aiService.ts        # integração com a API do Gemini
├── types/                       # tipos compartilhados (ex: mensagens de chat)
└── utils/                       # helpers de moeda e cálculo da simulação
```

## Pontos de desenvolvimento futuro

- **Mover a chamada à IA para um backend/proxy**: hoje a `VITE_GEMINI_API_KEY` fica exposta no bundle do cliente. O ideal é criar uma função serverless (ou pequeno backend) que guarde a chave em segredo e faça proxy das chamadas ao Gemini, adicionando também rate limiting para evitar abuso.
- **Persistência real de dados**: substituir o `localStorage` por uma conta de usuário com backend (ex: autenticação + banco de dados), permitindo acessar o histórico em qualquer dispositivo e não perder dados ao limpar o navegador.
- **Tratamento de erros e resiliência da IA**: hoje um erro de parsing do JSON retornado pela IA (`getInsight`) quebra o fluxo sem fallback; vale adicionar validação de schema (ex: Zod) e retry automático.
- **Testes automatizados**: o projeto ainda não tem testes unitários/integração (ex: Vitest + Testing Library) para os hooks (`useInsight`, `useConversation`, `useSimulationStorage`) e para os cálculos financeiros em `utils/simulation.ts`.
- **Acompanhamento de progresso da meta**: hoje a simulação é um retrato único; seria valioso permitir atualizar a simulação ao longo do tempo e visualizar evolução (gráficos de progresso em direção à meta).
- **Exportar/compartilhar resultado**: permitir exportar o diagnóstico em PDF ou compartilhar um link/resumo da simulação.
- **Internacionalização**: hoje os textos e os prompts de IA são fixos em português do Brasil; se o produto expandir, será necessário abstrair textos e adaptar os prompts por idioma/moeda.
- **Observabilidade**: adicionar logging/monitoramento das chamadas à IA (taxa de erro, latência, custo por simulação) para acompanhar saúde e custo do produto em produção.
