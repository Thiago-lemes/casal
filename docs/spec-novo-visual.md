# Spec — Novo visual (frontend)

12 de novembro de 2026

Define como trocar o visual do Zoog pelo tema **Noite tinta** (escuro) e **Dia claro** (claro), fiel ao protótipo. Cobre tokens, tipografia, movimento, componentes do `design-system`, estrutura do app (menu, topo com sino e avatar), as 12 telas, o que o protótipo não desenhou e a ordem das entregas. Não muda regra de negócio nem API, salvo o sino de avisos, que tem a sua própria seção.

Parte do [PRODUCT.md](../PRODUCT.md) (princípios, acessibilidade, marca), do [frontend-implementacao.md](frontend-implementacao.md) e do código atual em `frontend/src`.

## Fonte de verdade

O protótipo é o canvas **Zoog: novo visual**: <https://claude.ai/artifact/FF6oVUfbS7bD5dRm7jxs8t>

| Página do canvas | O que tem |
| --- | --- |
| Tema B: todas as telas | 12 telas de celular (390×844) em escuro e em claro; 11 telas de desktop (1360×900) em escuro e em claro; a prancha "Animações"; a prancha "Topo e avisos" |
| Exploração inicial | As direções A, B e C que antecederam a escolha. Só histórico: nada daqui entra |

Regras de fidelidade:

1. **Valores do protótipo vencem.** Cor, tamanho, raio, espaço, duração e curva desta spec foram copiados do protótipo (`project/zoog.css` e os arquivos de cada tela). Se o código divergir da tabela, o código está errado.
2. **O que o protótipo não desenhou segue os tokens**, nunca inventa um estilo novo. A seção [Estados não desenhados](#estados-não-desenhados) diz como.
3. **Nomes, horários e valores do protótipo são de exemplo** (Ana, Leo, R$ 84,20). Nenhum vira texto fixo: tudo passa por dados reais e por chaves de tradução.
4. **Onde o protótipo mostra dado que a API não entrega**, a tela entrega o visual com o dado real e a diferença está listada em [Diferenças entre protótipo e dados](#diferenças-entre-protótipo-e-dados). Não se inventa endpoint por causa de uma tela.

## Escopo

**Dentro:**

- Tokens de cor, tipografia, forma, espaço e movimento, nos dois temas.
- Componentes do `design-system` (Button, Card, Avatar, TextField, ChoiceGroup, Tabs, Dialog, Logo e os novos Chip, Check, Switch, Tag, Track, Ring).
- `Shell` (menu inferior no celular, menu lateral no desktop) e o topo com **sino e avatar**.
- As telas: Entrar, Hoje, Novo lembrete, Lembretes, Semana, Tarefas, Casa, Compras, Notas, Finanças, Metas e Perfil, no celular e no desktop.
- Troca de tema com transição, preferência "menos movimento" e remoção da paleta laranja.
- Sino de avisos, em duas fases (cliente primeiro).

**Fora:**

| Fora | Motivo |
| --- | --- |
| Painel de suporte `/admin` | Não é do casal. Herda os tokens novos e só se confere que não quebra |
| Detalhe de meta (`/goals/:id`), cadastro (`/register`), configuração inicial (`SetupPage`) | Não desenhados. Seguem os tokens e os padrões das telas vizinhas (Entrar para os dois últimos) |
| Redesenho do tour de onboarding | Só herda os tokens; o comportamento não muda |
| Série "horas ocupadas dos dois" em Hoje | Precisa de dado de rotina agregado que não existe. Ver [Diferenças](#diferenças-entre-protótipo-e-dados) |
| Backend de avisos (lista, lido/não lido) | Fase B do sino, só se o uso pedir |
| Marmita | Módulo ainda sem telas |

## Decisões já tomadas

- **Escuro e claro, com "sistema" como padrão.** Mantém `ThemeChoice = 'system' | 'light' | 'dark'` em `shared/theme.ts`.
- **O laranja é o mesmo nos dois temas: `#F26A1B`.** Hoje o escuro usa `#F98A42`; deixa de usar.
- **Azul é "você", laranja é "o parceiro"**, sempre do ponto de vista de quem está olhando. Quando Leo abre o app, ele é azul e Ana é laranja.
- **Sem paleta laranja opcional.** O protótipo não tem e o laranja já é o acento. Remove `PaletteChoice`, `usePalette`, `data-palette`, o grupo "Paleta" do `UserMenu` e as chaves de tradução; a chave `casal.palette` do `localStorage` é apagada na primeira abertura.
- **Fontes:** Space Grotesk (títulos, números, rótulos) e Inter (texto), por `@fontsource`. Sai Barlow e Barlow Condensed.
- **Sem sombra, sem borda decorativa, sem gradiente** fora do 50/50 azul/laranja das faixas "do casal". A hierarquia vem de cor de superfície e de raio.
- **Sem comparação entre as duas pessoas.** Vale para o sino também (texto neutro, sem "Leo ainda não fez").

## 1. Tokens

Camada crua `--c-*` e camada de papéis `--color-*`, como hoje em `design-system/tokens/tokens.css`. **Componentes só usam papéis.** O tema continua em `data-theme` no `<html>` (sem atributo, segue o sistema).

### Cores

| Papel (`--color-…`) | Escuro | Claro | Uso |
| --- | --- | --- | --- |
| `bg` | `#0B1230` | `#EEF1F8` | Fundo da página e do menu lateral |
| `surface` / `card` | `#151E47` | `#FFFFFF` | Tiles, listas, folhas |
| `surface-2` (novo) | `#1C2760` | `#DFE5F2` | Chip inativo, fundo da barra inferior, trilho de progresso, tag |
| `line` | `#26316A` | `#D5DBEA` | Divisor de linha, borda de campo |
| `text` | `#EEF0F8` | `#12204A` | Texto principal |
| `text-soft` | `#A9B2D6` | `#4A5578` | Texto secundário, rótulos, texto riscado |
| `signal` (azul = "você") | `#6D8BFF` | `#2747C9` | Pessoa A, hábito marcado, faixa de progresso |
| `on-signal` | `#0B1230` | `#FFFFFF` | Texto sobre o azul |
| `link` / `blue-text` (novo) | `#9DB2FF` | `#2747C9` | Link, valor em azul, "Você agora" |
| `accent` (laranja = "parceiro") | `#F26A1B` | `#F26A1B` | Ação principal, "próximo", pessoa B, anel |
| `on-accent` | `#15171B` | `#15171B` | Texto sobre o laranja, nos dois temas |
| `accent-text` | `#FF9D5C` | `#B8430A` | Laranja usado **como texto** (passa AA no fundo) |
| `inverse` (novo) | `#EEF0F8` | `#12204A` | Botão secundário cheio, item ativo do menu, chip ativo |
| `on-inverse` (novo) | `#0B1230` | `#FFFFFF` | Texto sobre `inverse` |
| `ok` | `#54D38D` | `#1A7F4B` | Confirmação |
| `danger` | `#FF8F85` | `#B42318` | Atrasado, ação sem volta |
| `on-danger` | `#171412` | `#FFFFFF` | Texto sobre `danger` |
| `scrim` (novo) | `rgb(4 8 24 / .62)` | `rgb(18 32 74 / .38)` | Fundo atrás de folha e diálogo |

Papéis atuais que mudam de significado (para os componentes não precisarem ser reescritos de uma vez):

| Papel atual | Passa a ser |
| --- | --- |
| `accent-wash` | `surface-2` |
| `accent-press` | Sem valor no protótipo. Mantém `#D9560C` no claro e `#FFA066` no escuro (hover do laranja) |
| `cta`, `on-cta` | `accent`, `on-accent` |
| `hero`, `on-hero`, `hero-hover` | **Saem.** O menu lateral deixa de ser um campo colorido (ver Shell) |
| `person-a` / `person-b` | `signal` / `accent`. Como cada um tem texto próprio, `on-person` vira `on-person-a` (`on-signal`) e `on-person-b` (`on-accent`) |
| `on-dark` | Continua `#F1F2F4` |

**Pessoa nunca só por cor.** No escuro, `#6D8BFF` e `#F26A1B` têm luminância parecida; azul e laranja são o par mais seguro para daltonismo, mas todo lugar que mostra uma pessoa mostra também a inicial ou o nome.

Cor do navegador (`meta theme-color`): `#0B1230` no escuro e `#EEF1F8` no claro; `index.html` nasce com `#EEF1F8`. `applyBarColor` em `theme.ts` deixa de ler a paleta.

### Foco

`:focus-visible` mantém 3 px com 2 px de recuo, **mas a cor depende do tema**: laranja (`accent`) no escuro e `text` (tinta) no claro. O laranja sobre `#EEF1F8` dá cerca de 2,7:1 (calculado à mão), abaixo dos 3:1 exigidos para componente de interface.

### Forma e espaço

| Token | Valor | Onde |
| --- | --- | --- |
| `--radius-s` | 6 px | Itens de menu, foco |
| `--radius-field` (novo) | 16 px | TextField, TextArea |
| `--radius-m` | 12 px | Blocos pequenos |
| `--radius-chip` (novo) | 22 px | Chip (altura 44) |
| `--radius-l` | 24 px | Tile, card |
| `--radius-xl` (novo) | 28 px | Card "próximo", cards grandes do desktop, folha do desktop |
| `--radius-2xl` (novo) | 40 px | Painel laranja da tela Entrar |
| `--radius-pill` | 999 px | Botão, tag, switch, barra inferior (32 px de raio real, altura 64) |
| `--tap` | 44 px | Alvo mínimo. Mantém |
| `--rail-w` | 13,125 rem (210 px) | Menu lateral. Hoje é 15 rem |
| `--bar-h` | 64 px | Barra inferior. Mantém |

Espaço: escala atual (`--space-1` 4 px … `--space-7` 48 px) mantém. Medidas do protótipo que a escala precisa cobrir: tile com 16 px de padding no celular e 24 px no desktop; espaço entre blocos 12 px no celular e 16 px no desktop; página do celular com 20 px no topo e 16 px nas laterais; conteúdo do desktop com 28 px no topo, 32 px à direita e 16 px à esquerda (o menu lateral já tem folga).

## 2. Tipografia

Famílias: `--font-display: 'Space Grotesk'` (pesos 500, 600, 700) e `--font-text: 'Inter'` (400, 500, 600). `@fontsource/space-grotesk` e `@fontsource/inter` entram no `package.json`; `@fontsource/barlow*` saem de `package.json` e de `global.css`.

Títulos (`h1`–`h3`) deixam de ser condensados: Space Grotesk 700, `letter-spacing: -.02em` nos de tela. `font-variant-numeric: tabular-nums` fica global como hoje (não aparece no protótipo, mas ajuda os horários e valores).

Escala nova. Os valores já estão em `tokens.css` (V0, com os nomes abaixo, mais os `--text-2xs` e `--text-base`); o uso nos componentes é reapontado na entrega V1.

| Token | px | Uso |
| --- | --- | --- |
| `--text-2xs` | 12 | Rótulo `cap` (caixa alta, `letter-spacing: .12em`, Space Grotesk 600), tag, legenda de gráfico |
| `--text-xs` | 13 | Texto secundário (`sm`), chip denso, dia da semana |
| `--text-sm` | 14 | Chip, botão de texto, texto de tile no desktop |
| `--text-base` | **15** | **Texto padrão do app** (hoje é 17) |
| `--text-md` | 16 | Campo de formulário (16 evita o zoom do iOS), botão grande |
| `--text-lg` | 17–19 | Título de tile, de linha em destaque |
| `--text-xl` | 22–26 | Título de card grande, número de resumo, título da folha |
| `--text-2xl` | 28 (celular) / 34 (desktop) | Título de tela (`h1`) |
| `--text-3xl` | 40 | Número grande de tile ("6 itens"), valor do acerto no celular |
| `--text-4xl` | 44–48 | Valor do acerto no desktop |
| `--text-day` | 88 (celular) / 104 (desktop) | Dia do mês em Hoje, peso 700, `line-height: .95`, `letter-spacing: -.04em`. Substitui o `--text-date` antigo |

Título "próximo": 23 px no celular, 36 px no desktop, 700, `line-height: 1.1`. Título da tela Entrar: 38 px no celular, 44 px no desktop; chamada do painel laranja: `clamp(34px, 4.4vw, 60px)`.

## 3. Movimento

Uma curva só: `cubic-bezier(.16, 1, .3, 1)` (já é `--ease-out`). Quatro durações:

| Token | Valor | Uso |
| --- | --- | --- |
| `--dur-fast` | 150 ms | Toque em botão (`transform: scale(.96)`) |
| `--dur-base` | 220 ms | Check, switch, chip, fechar folha |
| `--dur-slow` | 320 ms | Troca de tema, fundo da folha, "pop" do check |
| `--dur-enter` (novo) | 500 ms | Entrada dos blocos da tela |

Os nove movimentos da prancha "Animações":

| # | Movimento | Especificação |
| --- | --- | --- |
| 1 | Entrada em cascata | Cada filho direto da página sobe 14 px e aparece (`opacity 0 → 1`), 500 ms. Atraso de 45 ms por posição (2º 45, 3º 90 … 8º 315); do 9º em diante 360. Só ao abrir a tela |
| 2 | Anel do dia | `stroke-dasharray` de 0 até o valor, 1000 ms com 200 ms de atraso ao abrir; ao concluir algo, o valor avança em 800 ms. Circunferência 251,3 (raio 40, `viewBox` 100) |
| 3 | Concluir | O círculo enche de laranja e dá **um** salto (`scale .6 → 1.18 → 1`, 320 ms); o texto é riscado e a linha recolhe em 220 ms |
| 4 | Pulso do "próximo" | O chip do horário respira (`box-shadow` de 0 a 8 px, 2,4 s, em laço) **só quando faltam 15 minutos ou menos**. É o único movimento contínuo do app |
| 5 | Folha de criação | Sobe da base em 420 ms; o `scrim` aparece em 320 ms. Fecha em 220 ms |
| 6 | Navegação | O indicador do item ativo desliza até o ícone tocado em 280 ms (`transform` num elemento próprio). A tela nova entra com a cascata; a antiga só some |
| 7 | Troca de tema | `background-color`, `color` e `border-color` do `body`, tiles e menu cruzam em 320 ms. O laranja não muda |
| 8 | Piscadinha da logo | No primeiro "o", os dois olhos fazem `scaleY → .1` por cerca de 200 ms a cada 6 s (`transform-origin` no centro de cada olho). Uma piscadinha a mais quando o dia fecha com tudo feito |
| 9 | Barras e progresso | Barras crescem da base (`scaleY 0 → 1`, 600 ms, 50 ms entre uma e outra); faixas de progresso enchem da esquerda (`scaleX 0 → 1`, 800 ms, 300 ms de atraso) |

**Menos movimento.** Duas portas para a mesma regra: `prefers-reduced-motion: reduce` e a chave "Menos movimento" do Perfil (nova; grava `casal.motion` no `localStorage` e põe `data-motion="reduced"` no `<html>`). Nos dois casos nada desliza, cresce ou pulsa: a troca vira corte seco e o estado final aparece direto. O bloco que já existe em `global.css` (duração de 0,01 ms) serve; só ganha o seletor `:root[data-motion='reduced']`.

Regra de implementação: animar só `transform` e `opacity`, exceto cor de fundo na troca de tema. Nada de animar `height` ou `width` de lista.

## 4. Componentes do design-system

Cada linha diz o que o protótipo mostra e o que muda no componente. A API pública dos componentes existentes não quebra: o visual muda por baixo.

| Componente | Estado atual | Como fica |
| --- | --- | --- |
| **Button** | Raio 12, borda 2 px, 17 px | Pílula (`--radius-pill`), 15 px, 600, altura 46 (`compact` 44, `large` 52 na tela Entrar). `primary` = laranja com tinta escura. `secondary` = transparente com borda de 1,5 px na cor `text`. Novo `inverse` = fundo `inverse`, texto `on-inverse`. Novo `tone="onAccent"` para usar sobre o card laranja: fundo `#0B1230` com texto branco, ou contorno de 2 px `#15171B`. `quiet` e `danger` mantêm. Pressionado: `scale(.96)` |
| **Card** | Raio 24, padding 24 | Raio 24 (28 nos cards grandes do desktop), padding 16 no celular e 24 no desktop, fundo `surface`, sem borda nem sombra. Título em Space Grotesk 700 |
| **Card "próximo"** | — | Variante `hot`: fundo `accent`, texto `on-accent`, raio 28, padding 18/24 |
| **Avatar** | Iniciais, uma cor | 34 px, Space Grotesk 700 14 px. Nova prop `tone: 'me' \| 'partner'` (`signal`/`accent`). Par: o segundo sobreposto em −8 px, com anel de 2 px na cor do fundo. Tamanhos 52, 60 e 72 px na tela Casa e no Perfil |
| **TextField / TextArea** | — | Altura 52, raio 16, borda 1,5 px `line`, fundo `surface` (dentro de folha: fundo `bg`), 16 px. Rótulo acima, 13 px 600 `text-soft` |
| **ChoiceGroup / Tabs** | — | Visual de **chip**: altura 44, padding 0 16, raio 22, 14 px 600. Inativo `surface` (ou `surface-2` dentro de tile/folha), ativo `inverse`/`on-inverse`. Troca em 220 ms. Mantém `aria-pressed` e o teclado do Radix |
| **Dialog** | — | Celular: folha na base, raio 32 32 0 0, alça de 40×4 px, padding 10/16/20, `scrim`. Desktop: diálogo centrado, raio 28, mesma estrutura. Movimento 5 |
| **Check** (novo) | Botão de baixa com estilos próprios | Alvo 44×44; círculo de 26 px com borda de 2 px `text-soft`. Feito: fundo e borda `accent`, marca em `on-accent` (8×13 px, borda de 2,5 px, girada 45°). Substitui os botões de concluir tarefa, lembrete, compra, etapa |
| **Switch** (novo) | — | Alvo 52×44; trilho 30 px de altura em `surface-2`, bolinha de 24 px em `text-soft`. Ligado: trilho `accent`, bolinha branca deslocada 22 px. Radix Switch (`role="switch"`) |
| **Tag** (novo) | — | Altura 24, raio pílula, 12 px 600. `default` (`surface-2`), `hot` (`accent`), `a` (contorno azul, texto `blue-text`), `b` (contorno laranja, texto `accent-text`) |
| **Track** (novo) | — | Altura 10 (12 nos cards grandes do desktop), raio 5, trilho `surface-2`. Preenchimento `signal`; variante `duo` = gradiente duro 50/50 azul e laranja ("do casal"). Movimento 9 |
| **Ring** (novo; hoje `DayRing`) | Anel de 128 px com % | 112 px, raio 40, traço 10, arco `accent`, trilho `surface-2`. Centro: `feitos/total` em Space Grotesk 26 px 700 e a palavra "feitos" em 12 px. Sem nada para hoje, mantém a mensagem atual (não mostra 0) |
| **Linha de lista** (`row`) | — | Altura mínima 52, padding 6 0, `border-top: 1px solid line`, a primeira sem borda. Dentro de tile com 16–24 px de padding lateral |
| **Menu inferior** | Barra branca com traço laranja | Pílula de altura 64, raio 32, fundo `surface-2`, 5 espaços; item ativo = círculo de 48 px `inverse`; "+" = círculo de 48 px `accent`. Sem rótulo, com `aria-label` |
| **Menu lateral** | Trilho colorido | Ver Shell |
| **Logo** | Cores por `light-dark()` | Variáveis `--logo-*` por tema: escuro `ink #EEF0F8`, `a #6D8BFF`, `b #F26A1B`, rosto `#0B1230` nas duas metades; claro `ink #12204A`, `a #2747C9`, `b #F26A1B`, rosto `#FFFFFF` sobre o azul e `#12204A` sobre o laranja. `onAccent`: `a #0B1230`, `b #FFF6EE`. Piscadinha (movimento 8) |
| **Skeleton, EmptyState, LoadingScreen, Mascot, Tour** | — | Só trocam para os tokens novos. Nenhum literal de cor fora de `Logo` e `Mascot` |

Ícones: continua `lucide-react`, traço de 1,8 px, 22 px no celular e 20 px no menu lateral. Mapa do protótipo para o Lucide:

| Item | Ícone |
| --- | --- |
| Hoje | `LayoutDashboard` |
| Semana | `Calendar` |
| Tarefas | `ListChecks` |
| Lembretes | `Bell` |
| Compras | `ShoppingCart` |
| Notas | `FileText` |
| Finanças | `Wallet` |
| Metas | `Target` |
| Casa | `House` |
| Novo | `Plus` |
| Sino de avisos | `Bell` (o de Lembretes passa a ser `BellRing` para os dois não se confundirem no menu e no topo) |

Literais de cor que hoje existem fora dos tokens e saem: `Shell.module.css` (5), `AuthPage.module.css` (1), `Admin.module.css` (2), `ReminderLabel.module.css` (2). `Logo` (16) e `Mascot` (7) são a marca e ficam.

## 5. Estrutura do app (Shell)

Ponto de corte: `48rem` (768 px), como hoje.

### Celular (< 48 rem)

- Topo de cada tela (`hd`): altura mínima 44, título `h1` à esquerda (ou a logo, em Hoje) e, à direita, **sino e avatar** (seção 6). Fixo ao rolar, com fundo `bg`.
- Rodapé: menu inferior em pílula, margem de 16 px, `margin-top: auto`, respeita `env(safe-area-inset-bottom)`.
- Itens: **Hoje, Tarefas, + (novo lembrete), Finanças, Casa**. Semana, Lembretes, Compras, Notas e Metas ficam dentro de **Casa**. Sem o módulo de Finanças ligado, o item continua (a página convida a ligar), como hoje.
- O "+" abre o `Composer` (Novo lembrete) em folha.

### Desktop (≥ 48 rem)

- **Menu lateral** fixo de 210 px, `bg` igual ao da página (não há mais "trilho" colorido nem "folha" arredondada: a página inteira é plana). Logo no topo (34 px de altura, 12 px de margem esquerda); depois 9 itens: **Hoje, Semana, Tarefas, Lembretes, Compras, Notas, Finanças, Metas, Casa**. Cada item: pílula de altura 44, ícone de 20 px, 12 px de espaço, 15 px 600. Ativo `inverse`; inativo `text-soft`; hover cruza a cor em 280 ms.
- No pé do menu: o botão **Novo lembrete** (laranja, altura 48, pílula). **O bloco "Ana e Leo" que o protótipo tem no pé do menu sai**: o avatar vai para o topo (seção 6).
- Conteúdo: `grid` com o menu de 210 px e a coluna principal. A coluna principal usa o `flex-wrap` com `flex: 999 1 560px` do protótipo para os blocos internos; em larguras entre 768 e 1100 px os blocos quebram linha em vez de espremer.
- Rotas: Hoje `/`, Semana `/routine`, Tarefas `/tasks`, Lembretes `/reminders`, Compras `/shopping`, Notas `/notes`, Finanças `/finance`, Metas `/goals`, Casa `/home`, Perfil `/profile`.
- Largura máxima do conteúdo: **o protótipo não define**. Recomendado `max-width: 80rem` centralizado acima de 1600 px, para a linha não esticar; ver [Decisões](#decisões) (item 2).

## 6. Topo: sino de avisos e avatar

O protótipo não desenhou isso na primeira rodada; a prancha **"Topo e avisos"** (mesma página do canvas) cobre os estados abaixo e é a referência visual.

### Posição

- Celular: no canto superior direito de **toda** tela, `[sino] [avatar]`, com 8 px entre eles. Em Hoje, a logo fica à esquerda; nas demais, o título.
- Desktop: faixa no topo da coluna principal, alinhada à direita, `[sino] [avatar]`. O título da tela e as ações da tela (ex.: "Nova tarefa") ficam abaixo, na linha do `h1`. A faixa não é fixa: rola com a página.
- Alvo de 44×44 px cada. Avatar de 34 px dentro do alvo.

### Avatar

Mostra só **a pessoa que usa**, azul (`me`). Se há parceiro, uma bolinha de 14 px laranja com a inicial dele fica no canto inferior direito do avatar (sinal de "casal completo"). Tocar abre o `UserMenu` (Radix DropdownMenu), com `side="bottom"` e `align="end"`:

1. Quem sou (avatar, nome, e-mail).
2. Perfil. Casa e Semana ainda aparecem só no celular, como hoje.
3. Tema (Sistema, Claro, Escuro).
4. Avisos neste aparelho (liga/desliga o push) e "enviar teste", como hoje.
5. Idioma.
6. Rever o tour, Enviar feedback, Sair.

Sai do menu: o grupo **Paleta** (decisão acima).

### Sino

| Estado | Visual |
| --- | --- |
| Sem avisos novos | Ícone `Bell` em `text-soft`, sem selo |
| Com avisos novos | Selo no canto superior direito do ícone: círculo `accent`, texto `on-accent`, Space Grotesk 11 px 700, altura 18, largura mínima 18, borda de 2 px na cor do fundo. De 1 a 9 mostra o número; a partir de 10 mostra `9+` |
| Aviso atrasado entre os novos | O selo continua laranja. **Vermelho só aparece dentro da lista**, no horário do item atrasado |
| Aberto | Botão com `aria-expanded`; fundo `surface-2` |

Movimento: quando a contagem **aumenta** com o app aberto, o selo faz o "pop" do check (320 ms). O sino não balança nem pulsa. Abrir o painel: `opacity 0 → 1` e `translateY(-6px) → 0` em 220 ms, com origem no canto superior direito (desktop); folha em 420 ms (celular, movimento 5).

Acessibilidade: `aria-label` "Avisos, 3 novos" (traduzido, com plural); o painel é um `role="dialog"` com título; quando a contagem aumenta, uma região `aria-live="polite"` fora da tela diz "1 aviso novo". Nunca `assertive`.

### Painel

- Desktop: popover de 360 px de largura, no máximo 70% da altura da tela, raio 24, fundo `surface`, ancorado ao sino, `scrim` nenhum. Celular: folha como o Novo lembrete, com `scrim`.
- Cabeçalho: título "Avisos" (Space Grotesk 700 20 px) e a ação "Marcar todos como lidos" (chip).
- Cada item é uma `row` de 64 px de altura mínima: avatar de quem causou o aviso (34 px, azul ou laranja pela regra do espectador; para avisos do sistema, círculo `surface-2` com ícone), texto em até 2 linhas, horário relativo à direita, ponto laranja de 8 px quando não lido. O item inteiro é um link para o destino.
- Vazio: "Nada novo por aqui." e uma linha de apoio; sem ilustração. Carregando: três `Skeleton` de linha.
- Tocar num item marca esse item como lido e navega. Abrir o painel **não** marca nada sozinho.

### O que entra (Fase A: derivado no cliente)

Só dado que a pessoa já tem permissão de ver pelas consultas existentes, para não criar superfície nova de isolamento. Texto neutro, sem cobrança.

| Aviso | Origem | Texto (pt-BR) | Destino |
| --- | --- | --- | --- |
| Lembrete que o parceiro criou para você | `reminders` | "Leo pediu: {título}" | `/reminders` |
| Seu lembrete atrasado | `reminders` | "Atrasado: {título}" | `/reminders` |
| Tarefa atribuída a você | `tasks` | "Leo atribuiu a você: {título}" | `/tasks` |
| Tarefa recusada pelo parceiro | `tasks` | "Leo recusou: {título}" | `/tasks` |
| Conta vence hoje ou amanhã | `finance` (módulo ligado) | "{conta} vence {hoje/amanhã}" | `/finance` |
| Meta do casal marcada pelo parceiro | `goals` (módulo ligado) | "Leo marcou: {meta}" (mesma regra do push: no máximo um por meta por dia) | `/goals` |

- **Lido/não lido:** guardado no `localStorage` por pessoa (`casal.notif.read.<userId>`), como conjunto de ids `tipo:id:versão`, limitado aos últimos 200. Trocar de aparelho zera o lido: aceitável na Fase A.
- **Atualização:** reaproveita o refetch das consultas (`refetchOnWindowFocus`); sem polling novo.
- **Conteúdo pessoal do parceiro nunca aparece:** só itens que o `visibleTo` do backend já devolveu para esta pessoa.

### Fase B (só se a Fase A mostrar necessidade): feed no servidor

`GET /api/v1/notifications` e `POST /api/v1/notifications/read`, tabela própria com `household_id` e `user_id` do destinatário, RLS na mesma migração e, por ser item pessoal dentro do casal, teste com **dois parceiros no mesmo casal** (regra do `CLAUDE.md`). Não escreve texto digitado pelas pessoas em tabela de operação. Fica fora desta spec até haver decisão.

## 7. Telas

Para cada tela: onde está hoje, o que o protótipo mostra e o que a implementação preserva. Medidas que não aparecem aqui são as dos componentes (seção 4).

### Entrar (`/login`, `AuthPage`)

- Celular: logo de 52 px no alto, `h1` "A vida a dois, num lugar só." (38 px), texto de apoio, campos E-mail e Senha, botão **Entrar** (`large`, 52 px, pílula), "Recebeu um convite? Criar conta". Tudo centralizado na vertical, padding 32/24.
- Desktop: duas colunas em `flex-wrap`. Esquerda: logo, `h1` "Entrar" (44 px), formulário de até 400 px. Direita: painel laranja (`hot`, raio 40) com os dois "o" da logo em creme e escuro (220 px) e a chamada "A vida a dois, num lugar só." (até 60 px) mais uma frase de apoio.
- O texto de chamada é copy do protótipo, **a confirmar com produto** antes de ir para `i18n`.

### Hoje (`/`, `TodayPage`)

- Celular, de cima para baixo: topo (logo + sino + avatar); data (`cap` "qui · novembro", dia em 88 px, "Bom dia, {nome}") e **Ring** à direita; card **próximo** (`hot`); grade de dois tiles (Tarefas abertas hoje, Compras na lista); tile do **acerto** (só com Finanças ligado); par **Você agora / {Parceiro} agora** (`who-a` com borda azul, `who-b` com borda laranja).
- Desktop em três linhas: (1) data com Ring, card próximo (36 px, botões Feito e Adiar 1 h), os dois "agora" empilhados; (2) "A semana dos dois" (barras), "Tarefas de hoje" (com Check), "Acerto de novembro"; (3) "Contas a pagar", "Compras", "Meta do casal". Tiles de módulo desligado somem e a linha reorganiza.
- **Próximo:** o lembrete pendente mais cedo de hoje. Sem pendente, o card é substituído pelo `EmptyState` existente.
- **Feito:** o card laranja é trocado por uma linha riscada "Feito agora. {Parceiro} foi avisado." com chip **Desfazer** (cascata 500 ms), o Ring avança e o contador sobe. O "foi avisado" só aparece quando o lembrete tinha sido pedido pelo parceiro.
- **Pulso** do horário só nos últimos 15 minutos (movimento 4).
- O `MonthCalendar` atual **não está no protótipo**; fica abaixo dos blocos do protótipo (ver [Decisões](#decisões), item 6).

### Novo lembrete (`Composer`)

- Celular: folha com alça, título "Novo lembrete" (24 px) e **Cancelar** (chip), campo "O que lembrar?", grupos de chips **Para quem** (Para mim, Para {parceiro}, Para os dois) e **Quando** (Hoje {hora}, Hoje à noite, Amanhã cedo, Escolher), linha **Repetir**, frase "{Parceiro} recebe o aviso mesmo com o app fechado." (só quando o destino é o parceiro), botão **Criar lembrete** (52 px).
- Desktop: o mesmo conteúdo vive **fixo** na coluna direita da tela Lembretes (tile de raio 28, 24 px); a partir de outras telas abre como diálogo centrado.
- Regras de negócio do `Composer` não mudam (quem recebe vê quem criou; só apaga resolvendo).

### Lembretes (`/reminders`)

- Filtro em chips: Pendentes, Enviados, Resolvidos. Seções `cap`: **Atrasado** (cor `danger` no horário), **Hoje**, **Amanhã**, cada uma num tile de linhas: horário em Space Grotesk 700, título, origem ("Seu", "Leo pediu a você", "Criado por Finanças · para os dois"), e à direita Check de resolver. No desktop cada linha também tem o chip **Adiar**.
- Lembretes que você criou para o parceiro mostram a tag `b` "com {parceiro}" no lugar do Check (você não resolve o dele).

### Semana (`/routine`)

- Celular: chips de visão (Dia, Semana, Horários livres), seletor de sete dias (chips de 56 px de altura; hoje ativo), tile com a grade do dia: coluna de horas de 28 px, duas colunas de blocos (**Você** azul, **{Parceiro}** laranja), bloco do casal em `inverse`, bloco **livre juntos** com borda tracejada de 1,5 px `text-soft`, linha "agora" de 2 px com bolinha. Abaixo, tile "Próximo tempo livre a dois" com botão **Bloco**.
- Desktop: grade de sete dias lado a lado, 64 px por hora, mesma linguagem de blocos; cabeçalho de dia em Space Grotesk, hoje em pílula `inverse`; rolagem horizontal abaixo de 760 px. Legenda embaixo: tempo livre a dois e "agora" de cada um.
- Blocos entram com a cascata de 500 ms. Dados e regras vêm do módulo de rotina como hoje (`layout.ts`, `categories.ts` não mudam).

### Tarefas (`/tasks`)

- Celular: chips (Abertas, Minhas, Do {parceiro}, Feitas); tile com linhas (Check, título, subtítulo com prazo ou rodízio, avatar do responsável); seção **Recusada** com a justificativa e dois botões (**Ficar comigo**, **Cancelar tarefa**); campo fixo no rodapé "Nova tarefa" com botão "+" redondo (52 px).
- Desktop: três colunas — **Com você**, **Com {parceiro}** (cada uma com avatar e contagem) e uma coluna com **Recusada** e **Feitas nesta semana** (Check já marcado, texto riscado). "Nova tarefa" vira botão laranja no topo.
- Rodízio, recusa com justificativa, repetição e permissões (`permissions.ts`) não mudam.

### Casa (`/home`)

- Celular: tile do casal (avatares de 52 px, "Ana e Leo", "Casal completo"); grade de dois com os atalhos **Compras, Notas, Lembretes, Semana, Metas, Finanças** (ícone, nome, uma linha de dado); bloco **Módulos do casal** com Switch para Finanças e Metas e tag "em breve" para Marmita.
- Desktop: tile do casal grande (avatares de 72 px) com botão **Abrir perfil**; ao lado, o bloco de módulos; abaixo, grade de seis atalhos com número grande (40–44 px).
- **Convite** (quando falta a segunda pessoa) continua como hoje, no mesmo estilo de tile; o protótipo só mostra o casal completo.

### Compras (`/shopping`)

- Campo "Adicionar item" com botão "+" redondo; tiles por categoria (Mercado, Farmácia…) com Check, nome, quem pediu e quantidade (`×2` em Space Grotesk quando itens iguais somam); tile **Comprados hoje** (Check feito, riscado); botão `inverse` **Registrar a compra em Finanças** (celular) ou card laranja "Terminou a compra?" (desktop).
- Itens iguais somam e comprados saem sozinhos, como hoje.

### Notas (`/notes`)

- Celular: chips (Todas, Minhas, Do casal), botão **Nota**, duas colunas de tiles (título 17 px, trecho, checklist com itens riscados, tag de visibilidade: `default` "do casal", `a` "só você", `b` "de {parceiro} · você lê").
- Desktop: à esquerda a **nota aberta** (título 26 px, chips de visibilidade Só você / {Parceiro} lê / Do casal, itens com Check, linha "Novo item", "{Parceiro} editou há N minutos"); à direita grade de tiles `repeat(auto-fill, minmax(220px, 1fr))`.
- Versão (`409 note_conflict`), visibilidade e checklist não mudam.

### Finanças (`/finance`)

- Celular: card **Acerto** (28 px de raio, "Leo deve a você", valor em `blue-text` 34 px, barra 50/50 proporcional ao que cada um pagou, "Você pagou R$ … / Leo pagou R$ …", botão **Acertar contas** `inverse`); dois tiles (Gasto do casal, Orçamento com Track); tile "Internet · vence hoje" (tag `hot`); lista **Últimos gastos** (avatar de quem pagou, descrição, "pagou · meio a meio" ou "pessoal · só você vê", valor à direita).
- Desktop: linha 1 acerto (48 px), gasto do casal, orçamento; linha 2 últimos gastos com tag de categoria e, ao lado, **Contas a pagar** e **Por categoria** (Track proporcional ao maior).
- A barra do acerto usa as cores das **pessoas** (azul você, laranja o parceiro), não verde/vermelho.
- Abas do protótipo (Resumo, Gastos, Contas, Orçamento, Cartões) são layout de referência. Hoje a tela tem **Gastos, Saldo, Contas e Resumo**; a implementação mantém essas quatro como chips, e orçamento e cartões ficam onde já estão. Nenhuma regra de dinheiro muda (centavos inteiros, `Distribute`, acerto).

### Metas (`/goals`)

- Tiles por tipo, com `cap` (Financeira, Hábito, Do casal, Projeto) e tag de visibilidade. Financeira: percentual grande e Track `duo`; Hábito: sete pílulas de dia (marcado `signal`, hoje com contorno, resto `surface-2`) e chip **Marcar hoje**; Do casal: "1 de 2" e Track `duo`; Projeto: Track `duo` mais as próximas etapas com Check e avatar do responsável. Desktop: grade `auto-fit` de 380 px.
- **Nenhum elemento compara as duas pessoas** (regra do módulo): sem sequência, ranking nem total por pessoa. O hábito é sempre do dono; a faixa `duo` é só o rótulo visual de "do casal".

### Perfil (`/profile`)

- Tile da conta (avatar de 60/72 px, nome, e-mail, **Editar**); bloco **Tema** com três opções (no desktop, miniaturas de 56 px de altura mostrando o tema; selecionado com contorno de 2 px laranja); bloco **Preferências** (Idioma, Fuso horário "Brasília (GMT−3)", Avisos neste aparelho, **Menos movimento**); bloco **Casal** (com {parceiro}, **Sair do casal** em `danger`); botão **Sair da conta**.
- Trocar o tema aplica na hora, com a transição de 320 ms.
- O que o `ProfilePage` já tem e o protótipo não mostra (nome, fuso editável, exportação de dados, etc.) continua, nos mesmos tiles.

## Estados não desenhados

O protótipo só mostra o estado preenchido. Seguem estas regras:

| Estado | Regra |
| --- | --- |
| Carregando | `Skeleton` com `surface-2`, raio do tile, sem movimento além do atual |
| Vazio | `EmptyState` dentro de um tile: título (Space Grotesk 700 18 px), uma frase em `text-soft` e, se couber, botão `primary` |
| Erro de carga | Mesmo tile do vazio, com a frase do erro traduzida e botão **Tentar de novo** (`secondary`) |
| Sem parceiro | Modo individual: some "Você agora/{parceiro} agora", a faixa `duo`, os avisos do parceiro e o avatar-bolinha; aparece o convite em Casa |
| Módulo desligado | O item do menu fica; a tela mostra o convite para ligar (como hoje). Tiles de Hoje do módulo somem |
| Texto longo | Título de linha em até 2 linhas com `text-wrap: balance`, depois reticências; nunca estoura o tile (`min-width: 0`) |
| Desabilitado | `opacity .55` e `cursor: not-allowed` (como o Button atual) |
| Offline / erro de rede | Fora desta spec; mantém o comportamento atual |

## Acessibilidade

Piso do [PRODUCT.md](../PRODUCT.md): WCAG AA nos dois temas.

- Alvo de toque ≥ 44 px em tudo que o protótipo desenha com 44; o círculo do Check tem 26 px visíveis dentro de 44.
- Texto ≥ 4,5:1 em todos os pares da tabela de cores, nos dois temas; texto grande e ícones ≥ 3:1. Confiram na entrega V0 com o teste de contraste abaixo, não só a olho. Pontos de atenção: `accent-text` sobre `bg` no claro; `text-soft` sobre `surface-2` nos dois temas; texto `on-accent` sobre o laranja.
- Bordas laranja (`tag-b`, `who-b`) no claro ficam abaixo de 3:1 contra `#EEF1F8`; são decorativas porque o texto e o rótulo dentro delas passam em AA.
- Cor nunca é a única pista: pessoa = cor + inicial/nome; atrasado = cor + a palavra "Atrasado"; marcado = cor + marca de check.
- Check usa `<button>` com `aria-label` "Concluir: {título}" / "Reabrir: {título}". Switch usa `role="switch"` + `aria-checked`. Ring tem `role="img"` e `aria-label` "{n} de {total} feitos hoje".
- Teclado: ordem de foco segue a visual; menu e popover do sino fecham com Esc e devolvem o foco ao gatilho.
- Respeita `prefers-reduced-motion` e `prefers-color-scheme` (já no `global.css`).
- Idioma da página (`lang`) acompanha o idioma escolhido.

## Textos (i18n)

Todo texto do protótipo passa por `react-i18next`, nos dois idiomas (pt-BR e en). Chaves novas:

- `notifications.title`, `notifications.empty`, `notifications.markAll`, `notifications.badge` (plural), `notifications.live` (plural), `notifications.kind.reminderFromPartner`, `.reminderOverdue`, `.taskAssigned`, `.taskDeclined`, `.billDue`, `.goalMarked`.
- `settings.reduceMotion`, `settings.reduceMotionHint`.
- `ring.done` ("feitos").
- Chamada da tela Entrar (`auth.tagline`, `auth.taglineBody`).
- Saem: `settings.palette`, `settings.paletteBlue`, `settings.paletteOrange`.

Datas e horas continuam formatadas pelo fuso do perfil.

## Diferenças entre protótipo e dados

| Onde | Protótipo | Realidade hoje | Decisão |
| --- | --- | --- | --- |
| Hoje, "A semana dos dois" | Duas séries (horas ocupadas de cada um) | `WeekBars` mostra **baixas dos últimos 7 dias**, uma série, hoje em laranja | Entrega o visual novo com a série atual; duas séries por pessoa ficam para quando houver agregação de rotina. Mantém o contorno de 2 px em "hoje" |
| Hoje, calendário do mês | Não aparece | `MonthCalendar` existe | Mantém como tile, depois dos blocos do protótipo, no estilo novo |
| Hoje, Ring | "2/5 feitos" | Mostra % com legenda | Segue o protótipo (`feitos/total`) e preserva o estado "nada para hoje" |
| Finanças, abas | Resumo, Gastos, Contas, Orçamento, Cartões | Gastos, Saldo, Contas, Resumo | Mantém as quatro atuais como chips |
| Casa, atalhos | Seis atalhos + módulos | Lista de módulos, card de Metas, convite | Reorganiza no layout do protótipo, mantendo o convite |
| Notas, "{Parceiro} editou há N minutos" | Aparece | Notas têm `version`, sem "quem editou por último" na API | Mostra só se a API devolver; senão omite a linha |
| Compras, categorias | "Mercado", "Farmácia" | Itens têm categoria | Usa a categoria real |
| Perfil, "Menos movimento" | Chave | Não existe | Novo, só no cliente (`localStorage`) |

## Entregas

Cada uma deixa o app funcionando e passa em `npm test`, `lint` e `tsc`. Todas ficam atrás do mesmo ramo; nada vai para `main` pela metade.

**V0. Base: tokens, fontes e tema.** Reescreve `tokens.css` com os papéis da seção 1, troca as fontes, atualiza `theme.ts` (cor do navegador, remove paleta, apaga `casal.palette`), troca `global.css` (escala de texto, foco por tema, `data-motion`), cria o teste de contraste. *Pronto quando:* o app inteiro abre nos dois temas com as cores novas, mesmo com componentes ainda antigos, e o teste de contraste passa.

**V1. Componentes do design-system.** Button (+`inverse`, `onAccent`), Card (+`hot`), Avatar (`tone`), TextField/TextArea, ChoiceGroup/Tabs como chip, Dialog/folha, Logo por tema, e os novos Check, Switch, Tag, Track, Ring. Remove literais de cor dos módulos CSS. *Pronto quando:* uma página de demonstração interna (só em desenvolvimento) lista cada componente nos dois temas e bate com a seção 4.

**V2. Shell e topo.** Menu inferior em pílula, menu lateral plano de 210 px, topo com sino (sem dados ainda: selo estático em dev) e avatar, `UserMenu` sem paleta. *Pronto quando:* navegar por todas as rotas funciona no celular e no desktop e o foco/teclado do menu passa na revisão.

**V3. Telas, em três lotes.** (a) Entrar, Hoje, Novo lembrete, Lembretes. (b) Semana, Tarefas, Casa, Perfil. (c) Compras, Notas, Finanças, Metas. Cada tela só troca estrutura visual; lógica, hooks e API ficam. *Pronto quando* cada tela, em 390×844 e em 1360×900, nos dois temas, é conferida lado a lado com a prancha do canvas (checklist abaixo).

**V4. Sino de avisos, Fase A.** Fonte derivada no cliente, lido/não lido no `localStorage`, painel e folha, selo com contagem, região `aria-live`. *Pronto quando:* os seis tipos de aviso aparecem para o parceiro certo, nenhum conteúdo de item privado do parceiro aparece (teste com dois parceiros), e o selo some ao ler.

**V5. Movimento.** Entrada em cascata, anel, concluir, pulso, folha, indicador do menu, troca de tema, piscadinha, barras. Chave "Menos movimento". *Pronto quando:* os nove movimentos batem com a prancha e, com "menos movimento" ligado ou o sistema pedindo, nada se move.

**V6. Revisão final.** Varredura de literais de cor, de `--text-*` antigos e de chaves de tradução sem uso; passada de acessibilidade com leitor de tela nas telas de Hoje, Lembretes e Tarefas; conferência do `/admin` e do tour com os tokens novos.

## Como conferir fidelidade

Não há ferramenta de captura de tela no projeto (`package.json` não tem Playwright nem Storybook), então a conferência é manual e por checklist, com um teste automático só para as cores.

**Por tela** (celular 390×844 e desktop 1360×900, escuro e claro): abrir o app e a prancha do canvas lado a lado e conferir:

1. Cores de fundo, superfície e texto são as da tabela (o inspetor mostra o papel, não um hex solto).
2. Altura e raio de botão (46, pílula), chip (44, 22), campo (52, 16), tile (24 ou 28), menu inferior (64, 32).
3. Tamanho do dia em Hoje (88 e 104) e do título da tela (28 e 34).
4. Ordem dos blocos e o que muda de lugar entre celular e desktop.
5. O primeiro carregamento mostra a cascata e o Ring desenha; o toque no Check dá o salto.
6. Troca de tema cruza as cores em vez de piscar.
7. Largura de 768 a 1100 px: os blocos quebram linha, nada fica cortado nem com rolagem horizontal (exceto a grade da Semana).

Tolerância: tokens exatos; medidas de layout ±1 px.

**Teste de contraste** (`tokens.contrast.test.ts`, Vitest): lê os valores de `tokens.css`, calcula a razão para cada par texto/fundo da tabela, nos dois temas, e falha abaixo de 4,5:1 (texto) ou 3:1 (componente). Também falha se achar `#hex` em `*.module.css` fora de `Logo` e `Mascot`.

## Decisões

Tomadas em 13 de novembro de 2026: seguir a recomendação de cada ponto que estava em aberto.

| # | Decisão | Resultado |
| --- | --- | --- |
| 1 | Remover a paleta laranja opcional | **Removida.** Feito na V0 (`theme.ts`, `UserMenu`, chaves de tradução e `casal.palette`) |
| 2 | Largura máxima do conteúdo no desktop | `80rem` centralizado acima de 1600 px. Entra na V2, no Shell |
| 3 | Sino: Fase A no cliente ou já no servidor | **Cliente primeiro** (Fase A). Servidor só se o "lido" por aparelho incomodar |
| 4 | "A semana dos dois" com duas séries | **Adiado.** V3a entrega o visual com a série atual de baixas; duas séries só junto com produto, por causa do princípio de não comparar |
| 5 | Hover do laranja | Mantém `#D9560C` (claro) e `#FFA066` (escuro). Já está em `--c-orange-press` |
| 6 | Calendário do mês em Hoje | **Mantém**, abaixo dos blocos do protótipo, no estilo novo (V3a) |
| 7 | Chamada da tela Entrar | Usa a frase do protótipo ("A vida a dois, num lugar só.") nas chaves `auth.tagline*`; produto pode trocar o texto sem mexer em código |
| 8 | Avatar do casal no pé do menu lateral | **Só no topo** (decisão desta spec, depois do protótipo) |

## Andamento

| Entrega | Situação |
| --- | --- |
| V0. Tokens, fontes e tema | **Feita** em 13 de novembro de 2026 (detalhes abaixo) |
| V1. Componentes do design-system | **Feita** em 13 de novembro de 2026 (detalhes abaixo) |
| V2. Shell e topo | **Feita** em 13 de novembro de 2026 (detalhes abaixo; conferência visual pendente) |
| V3. Telas (a, b, c) | **Feita no nível de tokens e componentes** em 13 de novembro de 2026; o refinamento de layout tela a tela contra o canvas está pendente (detalhes abaixo) |
| V4. Sino de avisos, Fase A | **Feita** em 13 de novembro de 2026 |
| V5. Movimento | **Feita** em 13 de novembro de 2026 (menos o salto do "pop" do selo do sino) |
| V6. Revisão final | **Feita** em 13 de novembro de 2026, sem leitor de tela nem navegador |

O que a V0 entregou:

- `tokens.css` reescrito com os papéis da seção 1, nos dois temas, mais a escala de texto, raios e durações novos.
- Papéis antigos (`hero`, `cta`, `accent-wash`, `on-person`) viraram apelidos dos novos, para as páginas atuais continuarem funcionando. Saem junto com cada tela (Shell na V2, páginas na V3).
- `--text-date` continua com o valor antigo; o dia grande do protótipo é o novo `--text-day` (88 px / 104 px). O antigo sai quando a tela Hoje passar a usá-lo (V3a).
- Fontes: Space Grotesk e Inter (só o alfabeto latino, para o cache do PWA não engordar); Barlow saiu do `package.json` e do CSS.
- `global.css`: texto base de 15 px, títulos sem condensar, foco laranja no escuro e tinta no claro, e a regra de "menos movimento" também por `data-motion="reduced"`.
- `theme.ts`: sem paleta; cor da barra do navegador `#0B1230` e `#EEF1F8`; `useReducedMotion` e `casal.motion` prontos (a chave visível no Perfil vem na V3b).
- `UserMenu` sem o grupo Paleta; logo do menu lateral segue o tema (o trilho deixou de ser colorido).
- Testes novos: `tokens.contrast.test.ts` (contraste de 19 pares de texto e 4 de componente, nos dois temas, mais a trava de `#hex` em módulos CSS com a lista de pendências) e `theme.test.ts`.
- Verificado: suíte do frontend (55 arquivos, 453 testes), `tsc` e `vite build` passando. **O app não foi aberto no navegador**: a conferência visual da V0 ainda é manual.

Os módulos CSS que ainda têm `#hex` (`AuthPage`, `Admin`, `ReminderLabel`) estão na lista de pendências do teste, e o teste falha se um deles ficar limpo sem sair da lista.

O que a V1 entregou:

- **Reestilizados, mesma API:** `Button` (pílula; variantes novas `inverse` e `tone="onAccent"`; `size` compact/large), `Card` (`tone="hot"`, `large`; 16 px de padding no celular e 24 no desktop), `Avatar` (`tone` me/partner, 34 px), `TextField` e `TextArea` (52 px, raio 16), `ChoiceGroup` e `Tabs` (viram chips), `Dialog` (folha com alça e animação de saída; diálogo central no desktop), `Skeleton`, `EmptyState`, `Logo` (cores por tema e piscadinha a cada 6 s).
- **Novos:** `Chip`, `Check`, `Switch`, `Tag`, `Track`, `Ring` e `AvatarPair`, exportados por `@/design-system`. `Check` e `Switch` usam `role="checkbox"` e `role="switch"` (sem dependência nova).
- **Vitrine em `/dev/design`:** os dois temas lado a lado, com cada componente e variante. Só existe em desenvolvimento (verificado: o build de produção não a contém). Para mostrar um tema dentro do outro, `tokens.css` ganhou o escopo `data-theme-scope`, e o teste confere que ele repete os valores dos temas.
- **Fora desta entrega, de propósito:** o `Ring` novo ainda não substitui o `DayRing` de Hoje, e `Check`, `Switch`, `Tag` e `Track` ainda não entram nas telas: isso é a V3, tela a tela. O `Mascot` e o `Tour` só herdam os tokens.
- Os componentes mudaram para todo o app: botões em pílula, chips no lugar das abas e cards com menos padding já aparecem nas telas atuais.
- Testes: 22 novos em `Controls.test.tsx` (Check, Switch, Chip, ChoiceGroup, Tabs, Track, Ring, Tag, Avatar, Button) e 2 do escopo de tema. Suíte do frontend: 56 arquivos, 475 testes, `tsc` e `vite build` passando.

O que a V2 entregou:

- **Celular:** barra inferior em pílula (64 px, raio 32, `surface-2`, a 16 px das bordas) com Hoje, Tarefas, **+**, Finanças e Casa; item ativo em círculo `inverse` de 48 px, **+** em círculo laranja; sem rótulo visível (o nome fica para o leitor de tela).
- **Desktop (≥ 48 rem):** menu lateral plano de 210 px na cor do fundo, logo no topo, nove itens em pílulas de 44 px (ícones da spec; Lembretes usa `BellRing`) e **Novo lembrete** no pé. O bloco do avatar saiu do pé. Conteúdo com `max-width: 80rem` centralizado acima de 1600 px.
- **Novo lembrete global:** o Shell monta o `Composer` e o **+** o abre de qualquer tela (as páginas continuam com o seu).
- **Topo:** logo (celular) e, à direita, sino e avatar; no desktop é uma faixa que rola com a página. O avatar mostra só quem usa (azul) com a bolinha laranja do parceiro e abre o `UserMenu` (`side="bottom"`, `align="end"`).
- **Sino (`NotificationBell`):** selo laranja 1–9 e `9+`, `aria-label` com plural, região `aria-live="polite"` que anuncia só quando a contagem sobe. Sem painel ainda (V4). A contagem vem de `useBellCount`, que devolve 0; em desenvolvimento, `?bell=3` na URL simula.
- Shell e `UserMenu` sem apelidos legados nem `#hex` (`Shell.module.css` já não estava na lista de pendências do teste). Chaves novas em pt-BR e en: `nav.reminders|shopping|notes|newReminder` e `notifications.*`.
- Testes: `NotificationBell.test.tsx` (3). Suíte do frontend: 57 arquivos, 478 testes, `tsc` e `vite build` passando.
- **Pendente:** conferir no navegador (sem ferramenta nesta sessão), em especial a barra do celular, o menu lateral entre 768 e 1100 px e o foco por teclado. A rota `/dev/design` também não foi aberta.

O que a V3 a V6 entregaram (e o que ficou de fora):

- **Cabeçalhos das telas:** o "campo de cor" (`hero`) saiu de todas as páginas; o `h1` é Space Grotesk de 28/34 px. Todos os apelidos legados de cor e `--text-date` saíram de `tokens.css` e dos módulos; nenhum módulo CSS tem `#hex` (a lista de pendências do teste ficou vazia).
- **Entrar:** formulário com botão `large` e painel laranja de 40 px de raio no desktop (chamada em `auth.tagline*`). **Hoje:** data com `--text-day`, `Ring` (feitos/total) no lugar do `DayRing` e card "próximo" (`hot`) com Feito e Adiar 1 h. **Novo lembrete:** frase "{parceiro} recebe o aviso…" e botão grande. **Lembretes:** linhas em tile, atraso em `danger`.
- **Tarefas e Compras:** `Check` no lugar dos botões de baixa (agora `role="checkbox"`; testes ajustados), avatar do responsável por tom. **Casa:** par de avatares no topo. **Perfil:** tile Aparência com tema em chips e a chave **Menos movimento**. Metas e Finanças: faixas de progresso no tom novo.
- **Sino (V4):** `app/notifications/` deriva seis tipos de aviso (mais "venceu", para conta atrasada) das consultas existentes, com lido por pessoa em `casal.notif.read.<id>` (últimos 200). O painel usa o `Dialog` (folha no celular, diálogo central no desktop): **não há popover** porque o projeto não tem `@radix-ui/react-popover` e não entrou dependência nova. Testes em `derive.test.ts` cobrem o que entra e o que não entra (o que a pessoa criou para o parceiro, conta paga, sem parceiro). O teste com dois parceiros no mesmo casal não existe no cliente porque ele só recebe o que a API já filtrou; vale só pela API.
- **Movimento (V5):** cascata de 500 ms nos blocos de cada tela, troca de tema em 320 ms, barras que crescem da base, faixas que enchem da esquerda, indicador do menu que desliza (280 ms), pulso do horário do "próximo" só nos últimos 15 min; "menos movimento" também zera atrasos.
- **Fora, de propósito ou por falta de dado:** o "pop" do selo do sino ao aumentar; "A semana dos dois" com duas séries (adiado); filtro "Enviados" em Lembretes; abas e blocos de Finanças, Semana (grade de sete dias), Notas (nota aberta ao lado) e Metas reorganizados como no canvas; chips "Adiar" por linha em Lembretes. Esses pontos pedem conferência lado a lado com o canvas, que não foi possível sem navegador.
- Verificado: 58 arquivos, 485 testes, `tsc` e `vite build` passando.

Conferência no navegador (13 de novembro de 2026), com um Chrome controlado por script, dados de API simulados e o canvas renderizado localmente:

- **Comparadas com o protótipo e ajustadas:** Hoje, Lembretes, Tarefas, Casa, Perfil e Compras no desktop (tiles em fileiras, quadro de três colunas, formulário fixo em Lembretes, atalhos em Casa, miniaturas de tema, card "Terminou a compra?"). Notas ganhou `Check` e `Tag` de visibilidade.
- **Metas** e **Semana** também foram comparadas: os cartões de Metas seguem o protótipo (tipo, tag, número grande, faixa do casal) e os blocos da Semana passaram a ser cheios, azul para você e laranja para o parceiro. Na Semana, a grade por hora com a linha "agora" e o tile de tempo livre a dois.
- **Finanças** foi lida no protótipo mas não reorganizada: o protótipo junta Acerto, gasto, orçamento, últimos gastos e categorias numa só tela de Resumo, e o app mantém as quatro abas atuais (decisão da spec). **Notas** continua sem a nota aberta ao lado da grade.
- **Finanças → Resumo** (bloco 1 da segunda rodada): os cards do Resumo (total, por categoria, por cartão, quanto cada um pagou) passaram a ficar em tiles lado a lado (`auto-fit` de 20 rem; "Por categoria" ocupa duas colunas a partir de 62 rem). Regra de dinheiro e as quatro abas não mudaram. "Últimos gastos" não entra no Resumo: já vive na aba Gastos e não há dado novo para ele. Conferido só por testes e `tsc`; falta o olhar no navegador.
- **Metas** (bloco 2 da segunda rodada): o cartão deixou de ser um link inteiro; o link envolve só título e progresso, e abaixo dele ficam os **sete dias do hábito** (pílula azul com ✓ quando marcado, contorno em hoje, texto para leitor de tela; semana do período ou últimos sete dias se o período é mensal) e os chips de ação (**Marcar hoje** no hábito, **Marcar** na meta do casal, **Guardar valor** na financeira por aportes). Usam as ações e consultas que a página da meta já usa (checkin, histórico, aporte); quem só lê não vê nada disso. Os filtros de tipo e estado viraram chips. Conferido por testes e `tsc`; falta o olhar no navegador.
- **Compras** (bloco 3): o cadastro rápido ganhou o campo arredondado e o botão "+" redondo de 52 px (nome acessível "Adicionar"). O formulário continua no card "Adicionar à lista", abaixo do título, e não dentro do cabeçalho como no protótipo: o card tem o título e o "Mais opções" (quantidade, unidade, categoria, sempre comprar), que o cabeçalho do protótipo não comporta. Falta o olhar no navegador.
- **Notas** (bloco 4): a partir de 62 rem a nota abre num tile **ao lado da grade** (título de 26 px, itens com `Check`), no lugar da folha; abaixo disso continua a folha. É o mesmo `NoteEditor` (`inline`), então gravação, conflito de versão (`409`), visibilidade e apagar não mudaram. A visibilidade segue no `VisibilityPicker` compartilhado, não nos três chips do protótipo; a linha "{parceiro} editou há N minutos" fica fora (a API não devolve quem editou). Falta o olhar no navegador.
- **Lembretes** (bloco 5): nova aba **Enviados** (avisos que já chegaram, `status = sent`, e ainda esperam resolução; mesmas seções Atrasado/Hoje/Amanhã). O **Apagar** deixou de ser um botão de texto sob o lembrete e virou um ícone de lixeira de 44 px na coluna de ações, com nome acessível "Apagar"; as linhas voltaram à altura do protótipo. Os filtros **não** foram para a linha do título: o componente `Tabs` junta a lista de abas e o painel, e separá-los pediria reestruturar o componente; ficam acima da lista. Falta o olhar no navegador.
- **Conferência final no navegador** (13 de novembro de 2026): Resumo, Metas, Compras, Notas e Lembretes, nos dois temas, em 1360, 900 e 390 px, com as contas de demonstração. Nenhuma tela tem rolagem horizontal. Achados e corrigidos: chips de ação de Metas sem fundo dentro do tile (agora `surface-2`), Resumo com o total sozinho numa fileira (agora ao lado de "Quanto cada um pagou") e chips "Marcar"/"Guardar valor" com o mesmo nome em todos os cartões (agora levam o título da meta). A nota aberta de Notas aparece ao lado da grade a 1360 px e vira folha a 900 px. **Não verificado:** leitor de tela de verdade (só nomes acessíveis e papéis por código e testes) e o cartão de hábito com os sete dias (a conta de demonstração não tem hábito do casal).
- **Bloco 6, o que a API já entrega** (13 de novembro de 2026): **Semana** ganhou o bloco tracejado "Livres juntos" (dia e grade de sete dias; usa `GET /routine/free`, uma consulta por dia) e o tile "Próximo tempo livre a dois" com o botão **Bloco**; **Hoje** ganhou "Você agora" e "{parceiro} agora" (`GET /routine/now`, borda azul e laranja pela pessoa, nome sempre junto; bloco privado do parceiro continua chegando como "ocupado"). Os dois só aparecem com parceiro no casal. Na conferência no navegador, o cartão de hábito com os sete dias também foi visto (hábito de teste criado e apagado no banco local). **"A semana dos dois" com duas séries continua fora:** a decisão 4 é de produto (princípio de não comparar as duas pessoas), não de dado.
- Detalhes do protótipo que a API não entrega continuam fora (ver "Diferenças entre protótipo e dados").

