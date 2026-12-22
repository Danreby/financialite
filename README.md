# Financialite

Aplicação de finanças pessoais com Laravel, Inertia e React. Organiza compras no cartão, parcelas, faturas, contas bancárias, contas a pagar, receitas, orçamentos, metas e relatórios. O backend também atende a API v1 usada pelo Android.

Referência de produção declarada no projeto: <https://financialite.rolims.com>.

## Documentação

Comece pelo [hub do Financialite](docs/financialite/Financialite.md). A pasta `docs/financialite/` contém 64 notas organizadas em subpastas com arquitetura, regras financeiras, dados, rotas, segurança, operação, diagnóstico e fontes. Os wikilinks entre as notas são destinados ao Obsidian.

A cópia no segundo cérebro fica em `WestGroup/Financialite/` no vault do usuário. As notas pessoais antigas foram preservadas. A sincronização entre cofre e repositório é manual: reconciliar mudanças antes de copiar novamente.

## Stack

- PHP `^8.2`, Laravel `^12.0`, Inertia `^2.0` e Sanctum `^4.0`.
- React `^18.2`, Tailwind `^3.4.19` e Vite `^7.0.7`.
- Chart.js nos relatórios e gráfico de linha próprio em SVG no dashboard; ícones do Lucide.
- Socialite para Google, OpenSpout para XLSX e PHPUnit para testes.
- Node 22 e PHP 8.2 são as referências do CI; versões resolvidas estão nos locks.

A web usa sessão Laravel/Inertia; a API usa tokens Sanctum em `/api/v1`. `credit` em transações significa compra no cartão; receitas são `Income`. Campos legados `bank_user_id` de transações e faturas apontam para `CardUser`; a conta bancária real é `BankUser`. Consulte o glossário antes de alterar esses vínculos.

## Organização do código

| Pasta | O que fica nela |
| --- | --- |
| `app/Actions/<Domínio>` | Uma classe por operação de escrita (`PayFaturaMonth`, `UpdateBillPayment`), usada pela web e pela API |
| `app/Queries` | Leituras que montam os dados de telas, relatórios e exportações |
| `app/Services` | Regras compartilhadas: faturas, razão bancário, extrato, projeções |
| `resources/js/Components/ui` | Componentes base (`Button`, `Card`, `Field`, `Tabs`, `StatCard`...), importados de `@/Components/ui` |
| `resources/js/Components/system/<módulo>` | Componentes de cada tela |
| `resources/js/Lib` | Funções puras de formatação e cálculo, testadas em `tests/js` |

Controllers validam a entrada e chamam uma Action ou Query. Telas novas usam os componentes de `ui` e os tokens de cor de `resources/css/app.css`; tipografia, cores e espaçamentos estão no [DESIGN.md](DESIGN.md). Em ambiente local, `/_ui` mostra os componentes nos dois temas.

## Ambiente local

Em checkout novo, com banco local separado:

```powershell
composer install
npm ci
# Copiar apenas se .env ainda não existir:
Copy-Item .env.example .env
php artisan key:generate
# Configurar DB_* do ambiente local antes de migrar:
php artisan migrate
```

Não substituir `.env` nem gerar outra chave para uma aplicação já em uso. Para desenvolvimento:

```powershell
composer dev
```

Esse script inicia servidor, worker, logs e Vite. `npm run dev` sozinho inicia apenas Vite. Alternativa: executar `php artisan serve`, `npm run dev` e `php artisan queue:listen` em terminais separados. O frontend de produção é gerado com `npm run build`.

## Verificação

```powershell
php artisan test
vendor/bin/pint --test
composer analyse
composer audit
npm audit --audit-level=high
npm test
npm run build
```

No Windows pode ser necessário chamar ferramentas de vendor via PHP ou `.bat`. Os testes locais usam SQLite em memória; o CI configura MySQL 8. Em 22/12/2026 a suíte tinha 531 testes de PHP e 8 de JavaScript, todos passando.

`public/build` é versionado, porque o deploy não roda o npm. Toda mudança em `resources/` precisa terminar com `npm run build` e o commit dos arquivos gerados.

## Operação

A agenda está em `routes/console.php`: notificações ao meio-dia, crédito de receitas às 00:05, sincronização de parcelas às 00:00/12:00, alertas de orçamento por hora e limpeza diária de anexos na lixeira. É necessário configurar o acionador do scheduler e o worker no servidor. Timezone padrão: `America/Sao_Paulo`.

Anexos são privados em `storage/app/anexos`; backups precisam incluir banco e arquivos, com configuração/chave guardadas de forma protegida. O pipeline está em `.github/workflows/`: CI verifica estilo, análise, dependências, testes e build; deploy usa SSH após sucesso na main. Pontos a revisar no processo de publicação dos assets e no SHA implantado estão documentados no diagnóstico.

## Graphify

O grafo foi atualizado em 22/12/2026: 4.021 nós e 10.932 relações. Os artefatos ficam em `graphify-out/`, ignorado pelo Git.

```powershell
graphify reflect --if-stale
graphify query 'transacao fatura ledger' --budget 2000
graphify explain BankLedgerService
graphify update .
```

Validar vocabulário e locais de origem; as arestas estruturais não substituem leitura de regras e testes. `update` atualiza código; documentos e imagens exigem o fluxo semântico da skill Graphify. A documentação não afirma o estado do servidor de produção.

## Auditoria documentada

A auditoria é de 27/11/2026, anterior às correções das fases 1 a 5. A [central de auditoria](docs/financialite/08%20Auditoria/Financialite%20-%20Central%20de%20auditoria.md) separa 13 bugs reproduzidos, 5 problemas de implementação, 3 itens de segurança, 8 melhorias e 3 hipóteses. Há critérios de aceite, fontes e sondagens reproduzíveis. Confira no código se um item ainda vale antes de agir sobre ele.
