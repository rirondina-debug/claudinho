# Sistema de Gestão MEI: Planejamento

> Documento de planejamento. Nada foi programado ainda.
> Itens marcados com ❓ precisam de decisão ou confirmação antes de programar.

---

## 1. Visão geral

**O que é:** sistema web, que roda no navegador do computador e do celular, para administrar uma MEI prestadora de serviços.

**Objetivos principais:**
1. Mostrar quanto já foi faturado no ano e quanto falta para o limite da MEI, com alertas antes do estouro.
2. Controlar dinheiro que entra e sai, separando o dinheiro da empresa do dinheiro pessoal da dona.
3. Saber quem deve quanto e cobrar com facilidade (Pix e WhatsApp).
4. Não perder prazo: DAS mensal, Relatório Mensal de Receitas Brutas e DASN-SIMEI anual.

**Decisões já tomadas:**

| Tema | Decisão |
|---|---|
| Atividade | Somente serviços. Não terá estoque nem produtos. |
| Onde roda | Navegador, com prioridade para celular (*mobile-first*). |
| Dados | Na nuvem, com login. Os mesmos dados no celular e no computador. |
| Usuários | A dona e mais 1 pessoa, com o mesmo nível de acesso. |
| Versão 1 | Faturamento x limite, caixa e despesas, clientes e contas a receber, DAS e DASN. |

---

## 2. Regras de negócio da MEI que o sistema precisa respeitar

> ⚠️ Valores e prazos de dezembro/2026. Conferir antes de programar, porque há projeto de lei para aumentar o limite. Os valores ficam em **configuração**, não fixos no código.

### 2.1 Limite de faturamento
- Limite anual: **R$ 81.000,00**.
- No **ano de abertura**, o limite é proporcional: **R$ 6.750,00 × número de meses** desde o mês de abertura, incluindo esse mês.
  - Exemplo: abriu em abril, então 9 meses × 6.750 = R$ 60.750,00.
- Consequências de passar do limite, que o sistema deve explicar:
  - **Até 20% acima:** continua MEI no ano, paga DAS complementar sobre o excesso e vira ME no ano seguinte.
  - **Mais de 20% acima:** é desenquadrada de forma **retroativa a janeiro** (ou à data de abertura). Esse é o cenário mais caro.
- **Alertas:** 50%, 70%, 90%, 100% e 120% do limite.
- **Projeção:** "no ritmo atual, você chega ao limite em ___". A conta usa a média dos últimos 3 meses.

### 2.2 O que conta como faturamento (receita bruta)
- **Conta:** valor dos serviços prestados, com ou sem nota fiscal.
- **Não conta:** dinheiro que a dona coloca na empresa (aporte), empréstimos, transferências entre contas e reembolsos.
- ❓ **Regime: competência ou caixa?** Ou seja, a receita conta na data em que o serviço foi feito ou na data em que o dinheiro entrou? O padrão do Simples Nacional é competência. **Confirmar com o contador.** O sistema guardará as duas datas e a regra ficará configurável.

### 2.3 Obrigações e prazos
| Obrigação | Prazo | O que o sistema faz |
|---|---|---|
| **DAS-MEI** | Todo dia 20 do mês seguinte | Gera automaticamente os 12 DAS do ano, avisa sobre o vencimento, permite marcar como pago e anexar o comprovante (v2), e tem link para o PGMEI. |
| **Relatório Mensal de Receitas Brutas** | Até o dia 20 do mês seguinte | É gerado automaticamente, pronto para imprimir ou salvar em PDF, separando receitas **com nota** e **sem nota**. |
| **DASN-SIMEI** (declaração anual) | 31 de maio | Resumo do ano pronto com receita bruta total de serviços e indicação se teve funcionário. Checklist do que preencher. |
| **NFS-e** | Para clientes **pessoa jurídica** (obrigatória) | v1: registrar o número da nota no lançamento e ter atalho para o Emissor Nacional. Emissão integrada fica para depois (seção 8). |

### 2.4 Separação entre empresa e dona
- A **retirada da dona** (dinheiro que sai da empresa para uso pessoal) é um tipo próprio de saída. Não é despesa da empresa.
- Os relatórios mostram o **lucro da empresa** (receitas − despesas) separado das **retiradas**.

---

## 3. Funcionalidades da versão 1

### 3.1 Login e empresa
- Login por e-mail e senha, com opção de "esqueci a senha".
- Cadastro da empresa: nome, CNPJ, data de abertura, CNAE e atividade, município, chave Pix e telefone.
- Convite para a segunda pessoa por e-mail. Ela entra com o mesmo acesso.
- Cada registro guarda **quem criou e quem alterou por último**.

### 3.2 Início (painel)
Mostra só o que importa hoje:
- **Barra do limite:** faturado no ano ÷ limite, em %, com cor verde, amarela ou vermelha.
- **Projeção** de quando o limite seria atingido.
- **A receber:** total, quanto está vencido e os 3 maiores devedores.
- **Mês atual:** entradas, saídas e saldo.
- **Próximo DAS:** valor, vencimento e se já foi pago.
- **Pendências:** relatório mensal do mês anterior, DASN próxima do prazo e cobranças vencidas.

### 3.3 Clientes
- Cadastro: nome, tipo (pessoa física ou jurídica), CPF/CNPJ com validação, telefone/WhatsApp, e-mail, endereço (opcional) e observações.
- Busca por nome, documento ou telefone.
- Ficha do cliente: histórico de serviços, total já pago e quanto deve agora.
- Aviso de duplicidade quando o CPF/CNPJ ou o telefone já estiverem cadastrados.
- Cliente que não é mais atendido pode ser inativado. O sistema não apaga quem tem histórico.

### 3.4 Serviços prestados (receitas)
- Campos: cliente, descrição, valor, **data do serviço**, **vencimento**, **data do recebimento**, forma de pagamento (Pix, dinheiro, cartão, boleto, transferência), se teve nota (sim ou não) e número da nota.
- Status: **a receber**, **recebido**, **vencido** (calculado automaticamente) e **cancelado** (exige motivo).
- **Parcelamento:** um serviço pode gerar N parcelas.
- ❓ Recebimento parcial de uma parcela, como quando o cliente paga metade: entra na v1 ou na v2?
- Atalho para lançar um serviço já recebido em poucos toques, o caso mais comum no dia a dia.
- **Catálogo de serviços** opcional, com nome e preço padrão, para agilizar o preenchimento.

### 3.5 Contas a receber e cobrança
- Lista do que está a receber, filtrada por vencido, vence esta semana e por cliente.
- Botão **"Cobrar no WhatsApp"**: abre o WhatsApp com uma mensagem pronta, com valor, vencimento e o Pix copia e cola.
- **Pix copia e cola gerado pelo próprio sistema**, um código Pix estático com a chave da empresa e o valor. Não precisa de integração com banco.
- Botão "marcar como recebido" com a data.

### 3.6 Despesas e caixa
- Lançar despesas com descrição, valor, data, categoria e forma de pagamento.
- Categorias padrão, que podem ser editadas: material, transporte e combustível, internet e telefone, aluguel, ferramentas e equipamentos, marketing, taxas bancárias, DAS (automática), funcionário, outros.
- Tipos especiais de movimento:
  - **Retirada da dona:** sai do caixa, mas não é despesa.
  - **Aporte da dona:** entra no caixa, mas não é faturamento.
- Despesas fixas recorrentes, como a internet todo mês, geradas automaticamente.
- Visão do caixa por mês: entradas, saídas, saldo e gráfico simples dos últimos 12 meses.

### 3.7 DAS e DASN
- Valor do DAS configurável. Ele muda todo ano junto com o salário mínimo.
- Os 12 DAS do ano são criados automaticamente. Ao marcar um como pago, o sistema lança a despesa no caixa.
- Tela da DASN com o total do ano, se teve funcionário e um checklist.

### 3.8 Relatórios e exportação
- Relatório Mensal de Receitas Brutas no modelo oficial, para imprimir ou salvar em PDF.
- Resumo anual com receitas, despesas, lucro, retiradas e DAS pagos.
- Exportar qualquer lista para **CSV/Excel**.
- **Backup completo**, com todos os dados em um arquivo, mesmo com os dados na nuvem.

---

## 4. Telas (navegação)

```
Login
└── App
    ├── Início (painel)
    ├── Serviços (receitas)       → lista · novo · detalhe/editar
    ├── A receber                 → lista · cobrar · dar baixa
    ├── Despesas                  → lista · nova · recorrentes
    ├── Clientes                  → lista · novo · ficha
    ├── Obrigações                → DAS do ano · relatório mensal · DASN
    ├── Relatórios                → resumo anual · exportações
    └── Configurações             → empresa · usuários · categorias · valores (limite/DAS) · backup
```

- **Celular:** barra de navegação inferior com Início, Serviços, A receber e Mais, e um botão "+" fixo para lançamento rápido.
- **Computador:** menu lateral.

---

## 5. Modelo de dados

> **Dinheiro é guardado em centavos, como número inteiro.** Exemplo: R$ 150,50 vira `15050`. Isso evita erros de arredondamento.

```
empresas
  id, nome, cnpj, data_abertura, cnae, municipio_uf,
  chave_pix, telefone, regime_receita ('competencia'|'caixa'),
  criado_em

membros                      -- quem tem acesso a qual empresa
  empresa_id, user_id, papel ('dona'|'colaborador'), criado_em

parametros_anuais            -- valores que mudam por ano
  empresa_id, ano, limite_anual_centavos, valor_das_centavos

clientes
  id, empresa_id, nome, tipo ('PF'|'PJ'), documento, telefone, email,
  endereco, observacoes, ativo, criado_por, atualizado_por, criado_em, atualizado_em

catalogo_servicos
  id, empresa_id, nome, preco_padrao_centavos, ativo

receitas                     -- cada parcela de serviço = 1 linha
  id, empresa_id, cliente_id, descricao, valor_centavos,
  data_servico, vencimento, data_recebimento,
  status ('a_receber'|'recebido'|'cancelado'), motivo_cancelamento,
  forma_pagamento, com_nota, numero_nota,
  grupo_parcelamento_id, parcela_num, parcela_total,
  criado_por, atualizado_por, criado_em, atualizado_em

categorias
  id, empresa_id, nome, tipo ('despesa'), ativo

movimentos                   -- saídas e entradas que NÃO são faturamento
  id, empresa_id, tipo ('despesa'|'retirada'|'aporte'),
  categoria_id, descricao, valor_centavos, data, forma_pagamento,
  recorrente_id, das_id,
  criado_por, atualizado_por, criado_em, atualizado_em

recorrencias                 -- despesas fixas mensais
  id, empresa_id, descricao, valor_centavos, categoria_id, dia_do_mes, ativo

das
  id, empresa_id, competencia (AAAA-MM), valor_centavos, vencimento,
  pago_em, movimento_id

historico                    -- auditoria automática
  id, empresa_id, tabela, registro_id, acao, dados_antes, dados_depois,
  user_id, quando
```

**Segurança dos dados:** cada tabela só pode ser lida e alterada por quem está em `membros` daquela empresa. Essa regra é aplicada pelo próprio banco de dados, com Row Level Security, e não só pela tela.

---

## 6. Tecnologia (proposta)

| Parte | Escolha | Por quê |
|---|---|---|
| Telas | **HTML + CSS + JavaScript puro**, com módulos ES | Segue o padrão do repositório (a calculadora). Não tem etapa de *build* e é fácil de entender e manter. |
| Banco de dados + login | **Supabase** (PostgreSQL) | Plano gratuito, login pronto, SQL para somas e relatórios e regras de segurança por empresa. |
| Hospedagem | **Cloudflare Pages** ou **Netlify** (gratuitos) | HTTPS automático e funcionam com repositório privado. (GitHub Pages gratuito exige repositório público.) |
| Celular | **PWA** | Dá para "instalar" na tela inicial do celular como se fosse um app. |
| Gráficos | SVG feito à mão ou biblioteca leve | Só são necessários gráficos simples, de barra e progresso. |

**Pontos de atenção:**
- O plano gratuito do Supabase **pausa o projeto após 7 dias sem uso**. Ele volta com um clique, e no uso diário isso não acontece. Mesmo assim, é bom manter backups.
- A v1 **precisa de internet**. Funcionar offline e sincronizar depois é complexo e fica para uma versão futura.
- A chave pública do Supabase fica no código do navegador, e isso é normal. Quem protege os dados são as regras de segurança do banco.

---

## 7. Ordem de desenvolvimento (etapas)

Cada etapa termina com algo utilizável e testado.

| # | Etapa | Entrega |
|---|---|---|
| 0 | **Preparação** | Projeto Supabase criado (por você, com sua conta), tabelas e regras de segurança, estrutura de pastas e site publicado com página "em construção". |
| 1 | **Login + empresa + clientes** | Entrar, cadastrar a empresa, convidar a segunda pessoa e cadastrar e buscar clientes. |
| 2 | **Serviços + limite** | Lançar serviços e parcelas e ver a barra do limite, a projeção e os alertas no painel. |
| 3 | **Despesas + caixa** | Despesas, categorias, retirada e aporte, recorrentes e caixa mensal. |
| 4 | **A receber + cobrança** | Lista de pendências, Pix copia e cola, mensagem no WhatsApp e baixa de recebimento. |
| 5 | **Obrigações** | DAS do ano, relatório mensal em PDF e resumo da DASN. |
| 6 | **Acabamento** | Relatórios e exportação CSV, backup, PWA, histórico de alterações e testes completos no celular. |

---

## 8. Fora da versão 1 (versão 2 em diante)

- **Emissão de NFS-e integrada.** A API do Emissor Nacional exige **certificado digital** e homologação. É um projeto à parte.
- Anexar comprovantes e fotos de recibos.
- Recebimento parcial, se não entrar na v1.
- Orçamentos que viram serviço.
- Agenda de serviços.
- Funcionar offline.
- Acesso só de leitura para o contador.
- Controle completo do funcionário (salário, FGTS e eSocial).
- Pix com confirmação automática de pagamento, que exige integração com banco.
- Preparação para a reforma tributária (CBS/IBS, a partir de 2027) e para a migração de MEI para ME.

---

## 9. Pendências antes de começar a programar

- [ ] ❓ **Competência ou caixa:** confirmar com o contador a data que conta para o faturamento.
- [ ] ❓ **Recebimento parcial:** entra na v1?
- [ ] ❓ **Onde fica o código:** pasta nova neste repositório, substituindo a calculadora, ou repositório novo?
- [ ] ❓ **Nome do sistema.**
- [ ] ❓ **Dados existentes:** já existe planilha ou caderno com clientes e lançamentos para importar?
- [ ] ❓ **Identidade visual:** cores ou logo da empresa, se houver.
- [ ] Criar conta no **Supabase** e no **Cloudflare Pages ou Netlify** (gratuitas). Faço o passo a passo junto com você.
- [ ] Conferir o limite anual e o valor do DAS de 2027.
