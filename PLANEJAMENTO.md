# Oficina do Mineiro: Sistema de Gestão (MEI)

> Documento de planejamento. Nada foi programado ainda.
> Itens marcados com ❓ precisam de decisão ou confirmação antes de programar.

---

## 1. Visão geral

**O que é:** sistema web para administrar a **Oficina do Mineiro**, uma oficina mecânica de veículos registrada como MEI. Roda no navegador do computador e do celular e fica hospedado na VPS própria.

**Objetivos principais:**
1. **Ordem de serviço (OS)** do orçamento até a entrega do veículo, com mão de obra, peças vendidas e peças trazidas pelo cliente.
2. Mostrar quanto já foi faturado no ano e quanto falta para o limite da MEI, **separando serviço e venda de peças**, porque a declaração anual (DASN) exige essa separação.
3. Controlar dinheiro que entra e sai, separando o dinheiro da oficina do dinheiro pessoal do titular.
4. Saber quem deve quanto e cobrar com facilidade (Pix e WhatsApp).
5. Controlar as peças em estoque.
6. Não perder prazo: DAS mensal, Relatório Mensal de Receitas Brutas e DASN-SIMEI anual.

### 1.1 Regra número 1: ser simples de usar
O sistema é para usar **no balcão e no pátio da oficina**, muitas vezes no celular e com pressa. Toda tela segue estas regras:
- **Linguagem da oficina, não de contador.** "Dinheiro que entrou", "quem está devendo", "carro pronto". A parte fiscal (limite, DAS, relatório mensal) é calculada **sozinha, em segundo plano**, e só aparece quando precisa de atenção.
- **Tarefas do dia em até 3 toques:** abrir OS, achar um carro pela placa, receber um pagamento, mandar a OS pelo WhatsApp.
- **Começa pela placa.** Digitou a placa, o sistema já traz o cliente e o histórico do carro.
- **Só o essencial é obrigatório.** Para abrir uma OS bastam placa, nome e telefone. O resto pode ser preenchido depois.
- **Campos já preenchidos** com data de hoje, preço padrão do serviço e última forma de pagamento.
- **Botões grandes**, um botão principal por tela (em vermelho) e nada de menus escondidos.
- **Errou? Dá para desfazer.** Nada é apagado de vez sem confirmação.
- **Teste prático:** antes de cada etapa ser dada como pronta, alguém da oficina usa sem explicação. Se travar, a tela é simplificada.

**Decisões já tomadas:**

| Tema | Decisão |
|---|---|
| Negócio | Oficina mecânica. Cobra **mão de obra** (serviço), **vende peças** (comércio) e também trabalha com **peças trazidas pelo cliente**. |
| Onde roda | Navegador, com prioridade para celular (*mobile-first*). |
| Servidor | **VPS própria**, que já roda outros serviços. |
| Tecnologia do servidor | **Node.js + PostgreSQL**. |
| Usuários | O titular da MEI e mais 1 pessoa, com o mesmo nível de acesso. |
| Domínio e site | O site fica para depois. O sistema precisa de um endereço com HTTPS desde o início (ver 6.4). |

---

## 2. Regras de negócio da MEI

> ⚠️ Valores e prazos de dezembro/2026. Conferir antes de programar, porque há projeto de lei para aumentar o limite. Os valores ficam em **configuração**, não fixos no código.

### 2.1 Atividades registradas
- ❓ **Conferir no CCMEI (certificado da MEI)** se estão registradas as duas atividades: **mecânica de veículos** (serviço) e **comércio de peças e acessórios para veículos** (comércio). Para vender peças, a atividade de comércio precisa constar no registro.
- Com as duas atividades, o DAS mensal inclui **INSS + R$ 1,00 de ICMS + R$ 5,00 de ISS**.

### 2.2 Limite de faturamento
- Limite anual: **R$ 81.000,00**, somando **serviços e venda de peças**.
- No **ano de abertura**, o limite é proporcional: **R$ 6.750,00 × número de meses** desde o mês de abertura, incluindo esse mês.
- Consequências de passar do limite, que o sistema deve explicar:
  - **Até 20% acima:** continua MEI no ano, paga DAS complementar sobre o excesso e vira ME no ano seguinte.
  - **Mais de 20% acima:** é desenquadrada de forma **retroativa a janeiro** (ou à data de abertura).
- **Alertas:** 50%, 70%, 90%, 100% e 120% do limite.
- **Projeção:** "no ritmo atual, você chega ao limite em ___". A conta usa a média dos últimos 3 meses.
- ⚠️ **Atenção em oficina:** peças caras, como motor ou câmbio, fazem o faturamento crescer rápido. Por isso a barra do limite fica sempre visível no painel.

### 2.3 O que conta como faturamento (receita bruta)
| Item da OS | Conta no faturamento? | Tipo na declaração |
|---|---|---|
| Mão de obra | ✅ Sim | Prestação de serviços |
| Peça vendida pela oficina | ✅ Sim, pelo valor de venda | Revenda de mercadorias (comércio) |
| Peça trazida pelo cliente | ❌ Não, porque a oficina não vendeu | Só fica registrada na OS |
| Aporte do titular, empréstimo, reembolso | ❌ Não | — |

- **Desconto na OS:** é dividido proporcionalmente entre serviço e peças, para não distorcer a separação.
- ❓ **Regime: competência ou caixa?** Ou seja, a receita conta na data da entrega da OS ou na data em que o dinheiro entrou? O padrão do Simples Nacional é competência. **Confirmar com o contador.** O sistema guardará as duas datas e a regra ficará configurável.

### 2.4 Obrigações e prazos
| Obrigação | Prazo | O que o sistema faz |
|---|---|---|
| **DAS-MEI** | Todo dia 20 do mês seguinte | Gera automaticamente os 12 DAS do ano, avisa sobre o vencimento, permite marcar como pago (lançando a despesa) e tem link para o PGMEI. |
| **Relatório Mensal de Receitas Brutas** | Até o dia 20 do mês seguinte | É gerado automaticamente no modelo oficial: **revenda de mercadorias** e **prestação de serviços**, cada uma separada em **com nota** e **sem nota**. |
| **DASN-SIMEI** (declaração anual) | 31 de maio | Resumo do ano pronto, com receita de comércio, receita de serviços, total e se teve funcionário. |
| **NFS-e** (serviço) | Obrigatória para cliente **pessoa jurídica** | v1: registra o número da nota na OS e tem atalho para o Emissor Nacional. |
| **NF-e** (venda de peças) | Obrigatória para cliente **pessoa jurídica** | v1: registra o número da nota. A emissão integrada fica para depois (seção 8). |

### 2.5 Garantia (Código de Defesa do Consumidor)
- Serviço e peça vendida têm **90 dias de garantia** (art. 26 do CDC). A OS impressa mostra a data final da garantia.
- **Peça trazida pelo cliente:** a OS registra que a garantia da peça **não é da oficina**. Vale só a garantia da mão de obra.
- O sistema avisa quando um veículo volta dentro do prazo de garantia.

### 2.6 Separação entre oficina e titular
- A **retirada do titular** (dinheiro da oficina para uso pessoal) é um tipo próprio de saída. Não é despesa.
- Os relatórios mostram o **lucro da oficina** separado das **retiradas**.

---

## 3. Funcionalidades da versão 1

### 3.1 Login e usuários
- Login com e-mail (ou usuário) e senha.
- O titular cria o acesso da segunda pessoa e pode redefinir a senha dela.
- Cada registro guarda **quem criou e quem alterou por último**. Também há um histórico completo de alterações.

### 3.2 Início (painel)
- **Barra do limite:** faturado no ano ÷ limite, com a divisão entre serviço e peças.
- **Projeção** de quando o limite seria atingido.
- **Pátio:** veículos na oficina agora, por status (orçamento, aguardando aprovação, em serviço, aguardando peça, pronto para retirar).
- **A receber:** total, quanto está vencido e os maiores devedores.
- **Mês atual:** entradas, saídas e saldo.
- **Estoque baixo:** peças abaixo do estoque mínimo.
- **Próximo DAS** e pendências, como relatório mensal, DASN e cobranças vencidas.

### 3.3 Clientes e veículos
- **Cliente:** nome, tipo (pessoa física ou jurídica), CPF/CNPJ com validação, telefone/WhatsApp, e-mail, endereço (opcional) e observações.
- **Veículo:** placa (formato antigo e Mercosul), marca, modelo, ano, cor, motorização, chassi (opcional) e última quilometragem. Um cliente pode ter vários veículos.
- **Busca pela placa** a partir de qualquer tela, que é o jeito mais rápido no balcão.
- **Histórico do veículo:** todas as OS com data, km e o que foi feito.
- Aviso de duplicidade para CPF/CNPJ, telefone e placa.

### 3.4 Ordem de serviço (OS), o coração do sistema
- **Abertura:** cliente, veículo, km de entrada, **defeito relatado pelo cliente** e observações sobre o estado do veículo (riscos, nível de combustível, objetos deixados).
- **Itens da OS:**
  - **Mão de obra:** descrição e valor. Pode vir de uma tabela de serviços com preços padrão.
  - **Peça vendida:** escolhida do estoque (ou avulsa), com quantidade e preço de venda.
  - **Peça do cliente:** descrição e quantidade, sem valor.
- **Status:** `orçamento → aprovado → em serviço → aguardando peça → pronto → entregue`, além de `cancelado` (com motivo).
- **Orçamento:** pode ser enviado por WhatsApp ou impresso. O cliente aprova e o sistema registra quem aprovou, quando e por qual meio (presencial, WhatsApp ou telefone).
- **Totais:** mão de obra, peças, desconto e total. O sistema calcula sozinho a parte de serviço e a parte de comércio.
- **OS em PDF:** o sistema gera o PDF direto. Ele pode ser **baixado, impresso ou enviado pelo WhatsApp** com um toque e traz dados da oficina, cliente, veículo, itens, totais, Pix, garantia e assinaturas. O mesmo modelo serve para **orçamento** (antes da aprovação) e **OS final** (na entrega). Modelo pronto em `identidade/os-modelo.pdf`.
- **Entrega:** km de saída e data. A partir daí a OS fica **travada**. Para alterar, é preciso reabrir com motivo, e isso fica no histórico.
- **Numeração sequencial** da OS (nº 0001, 0002…).

### 3.5 Pagamentos e contas a receber
- Uma OS pode ter **vários pagamentos**: entrada (sinal), parte no Pix e parte no cartão, ou parcelado.
- Cada pagamento tem valor, data, forma de pagamento e, se for parcela futura, o vencimento.
- O saldo devedor da OS é calculado automaticamente.
- **Contas a receber:** lista de OS com saldo, filtrada por vencido, vence esta semana e por cliente.
- **"Cobrar no WhatsApp":** mensagem pronta com valor, vencimento e **Pix copia e cola** gerado pelo próprio sistema (código estático com a chave Pix da oficina, sem integração com banco).
- ❓ **Cartão de crédito:** registrar a taxa da maquininha para mostrar o valor líquido?

### 3.6 Peças e estoque (simples)
- **Cadastro de peça:** código interno, código do fabricante, descrição, marca, aplicação (para quais veículos serve), custo, preço de venda (com margem sugerida), quantidade, estoque mínimo e localização na prateleira.
- **Entrada de peças (compra):** fornecedor, data, nota do fornecedor e itens com quantidade e custo. Atualiza o estoque e lança a despesa como "compra de mercadoria".
- **Saída:** automática quando a OS com peça vendida é **entregue**.
- **Ajuste de estoque** com motivo, para perda, devolução ou contagem.
- **Peça avulsa:** quando a peça é comprada especificamente para uma OS, sem cadastro prévio, dá para lançar direto na OS.
- **Fornecedores:** nome, CNPJ, telefone e vendedor.

### 3.7 Despesas e caixa
- Lançar despesas com descrição, valor, data, categoria e forma de pagamento.
- Categorias padrão, que podem ser editadas: compra de peças (mercadoria), ferramentas e equipamentos, material de consumo (estopa, graxa, produtos de limpeza), aluguel, energia, água, internet e telefone, descarte de óleo e resíduos, marketing, taxas bancárias e de cartão, DAS (automática), funcionário, outros.
- Tipos especiais: **retirada do titular** (não é despesa) e **aporte do titular** (não é faturamento).
- Despesas fixas recorrentes, como aluguel, geradas automaticamente todo mês.
- Caixa por mês com entradas, saídas e saldo, e gráfico dos últimos 12 meses.

### 3.8 DAS e DASN
- Valor do DAS configurável por ano.
- Os 12 DAS do ano são criados automaticamente. Ao marcar um como pago, o sistema lança a despesa no caixa.
- Tela da DASN com receita de comércio, receita de serviços, total, se teve funcionário e um checklist.

### 3.9 Relatórios e exportação
- Relatório Mensal de Receitas Brutas no modelo oficial, para imprimir ou salvar em PDF.
- Resumo anual: faturamento (serviço e peças), custo das peças vendidas, despesas, lucro, retiradas e DAS.
- **Lucro por OS:** mão de obra + (preço de venda − custo das peças).
- Serviços mais feitos e peças mais vendidas.
- Exportar qualquer lista para **CSV/Excel**.

---

## 4. Telas (navegação)

```
Login
└── App
    ├── Início (painel + pátio)
    ├── Ordens de serviço         → lista/pátio · nova OS · OS (itens, pagamentos, imprimir)
    ├── A receber                 → lista · cobrar · registrar pagamento
    ├── Clientes e veículos       → busca por placa/nome · ficha do cliente · histórico do veículo
    ├── Peças e estoque           → lista · entrada de compra · ajustes · fornecedores
    ├── Despesas                  → lista · nova · recorrentes
    ├── Obrigações                → DAS do ano · relatório mensal · DASN
    ├── Relatórios                → resumo anual · lucro por OS · exportações
    └── Configurações             → dados da oficina · usuários · tabela de serviços ·
                                     categorias · valores do ano (limite/DAS) · backup
```

- **Celular:** barra inferior com Início, OS, A receber e Mais, e um botão "+" para **nova OS** e lançamento rápido.
- **Computador:** menu lateral e busca por placa sempre visível no topo.

---

## 5. Modelo de dados (PostgreSQL)

> - **Dinheiro em centavos**, como número inteiro. Exemplo: R$ 150,50 vira `15050`.
> - Sistema de **uma oficina só**, então as tabelas não precisam separar várias empresas.
> - Todas as tabelas principais têm `criado_por`, `atualizado_por`, `criado_em` e `atualizado_em`. Elas foram omitidas abaixo para encurtar.

```
-- Configuração e acesso
oficina                    -- 1 linha: dados da MEI
  nome, cnpj, data_abertura, cnaes, endereco, telefone, chave_pix,
  regime_receita ('competencia'|'caixa'), texto_garantia
parametros_anuais          ano, limite_anual, valor_das
usuarios                   id, nome, email, senha_hash, papel ('titular'|'colaborador'), ativo
sessoes                    id, usuario_id, expira_em, ip, user_agent

-- Clientes e veículos
clientes                   id, nome, tipo ('PF'|'PJ'), documento, telefone, email, endereco, observacoes, ativo
veiculos                   id, cliente_id, placa, marca, modelo, ano, cor, motor, chassi, km_atual, ativo

-- Ordem de serviço
ordens_servico             id, numero, cliente_id, veiculo_id, status,
                           km_entrada, km_saida, defeito_relatado, diagnostico, observacoes_entrada,
                           aprovado_em, aprovado_via, entregue_em, garantia_ate,
                           desconto, total_servicos, total_pecas, total,   -- calculados
                           com_nota_servico, numero_nfse, com_nota_pecas, numero_nfe,
                           motivo_cancelamento
os_itens                   id, os_id, tipo ('mao_de_obra'|'peca_vendida'|'peca_cliente'),
                           servico_id, peca_id, descricao, quantidade, valor_unitario, custo_unitario
tabela_servicos            id, nome, preco_padrao, tempo_estimado, ativo

-- Dinheiro
pagamentos                 id, os_id, valor, forma, vencimento, pago_em, status ('previsto'|'pago'|'cancelado')
categorias                 id, nome, ativo
movimentos                 id, tipo ('despesa'|'compra_mercadoria'|'retirada'|'aporte'),
                           categoria_id, descricao, valor, data, forma, recorrencia_id, das_id, compra_id
recorrencias               id, descricao, valor, categoria_id, dia_do_mes, ativo
das                        id, competencia (AAAA-MM), valor, vencimento, pago_em, movimento_id

-- Estoque
pecas                      id, codigo, codigo_fabricante, descricao, marca, aplicacao,
                           custo, preco_venda, estoque_minimo, localizacao, ativo
estoque_movimentos         id, peca_id, tipo ('entrada'|'saida_os'|'ajuste'), quantidade,
                           custo_unitario, os_id, compra_id, motivo
                           -- quantidade em estoque = soma dos movimentos
fornecedores               id, nome, cnpj, telefone, contato
compras                    id, fornecedor_id, data, numero_nota, total

-- Auditoria
historico                  id, tabela, registro_id, acao, dados_antes, dados_depois, usuario_id, quando
```

---

## 6. Tecnologia e servidor

### 6.1 Componentes
| Parte | Escolha | Por quê |
|---|---|---|
| Telas | **HTML + CSS + JavaScript puro**, com módulos ES | Segue o padrão do repositório. Não tem *build* e é fácil de manter. |
| Servidor | **Node.js (versão LTS) + Fastify** | Fastify já valida os dados que chegam e é rápido e leve. |
| Banco | **PostgreSQL** (contêiner próprio) | SQL completo para somas e relatórios e transações seguras. |
| Acesso ao banco | Biblioteca `pg` com SQL escrito à mão e *migrations* em arquivos `.sql` | Sem ORM pesado e com relatórios em SQL direto. |
| PDF da OS | **PDFKit**, gerado no servidor | Leve (não precisa de navegador na VPS), com o mesmo resultado em qualquer aparelho e as fontes do logo embutidas. Base já pronta em `identidade/gerar-os-modelo.js`. |
| Empacotamento | **Docker Compose** (app + banco) | Fica isolado dos outros serviços da VPS e é fácil de atualizar e de voltar à versão anterior. |
| Celular | **PWA** | Dá para "instalar" na tela inicial do celular. |

### 6.2 Segurança
- Senhas guardadas com **argon2id**. A senha nunca é guardada em texto.
- Login por **sessão em cookie** `HttpOnly`, `Secure` e `SameSite=Lax`, com expiração.
- **Limite de tentativas de login**, contra quem tenta adivinhar senha.
- Toda entrada de dados é validada no servidor, não só na tela.
- **Proteção contra CSRF**, conferindo a origem das requisições.
- O banco **não fica exposto à internet**: só o app acessa, pela rede interna do Docker.
- O app escuta só em `127.0.0.1`. Quem recebe as conexões de fora é o proxy reverso que já existe na VPS.
- **LGPD:** dados de clientes (CPF, telefone, placa) ficam só no servidor e há opção de exportar e anonimizar um cliente.

### 6.3 Backup (obrigatório)
- **`pg_dump` automático todo dia**, guardando os últimos 30 dias na VPS.
- **Cópia fora da VPS**, porque se a VPS cair ou for apagada, o backup que está nela vai junto. ❓ Destino: Google Drive, outro servidor ou armazenamento S3 barato.
- Teste de restauração antes de começar a usar de verdade.
- Botão "baixar backup" nas configurações do sistema.

### 6.4 Endereço (até o site ficar pronto)
Login e dados de clientes **exigem HTTPS**. Opções, sem esperar o site:
1. **Subdomínio de um domínio que já aponta para a VPS**, por exemplo `oficina.dominioexistente.com.br`. É a melhor opção, se existir.
2. **Endereço provisório gratuito** com o IP da VPS, como `oficina.<IP>.sslip.io`. Ele aceita certificado HTTPS gratuito (Let's Encrypt) e pode ser trocado pelo domínio definitivo depois, sem perder dados.
3. **Só pelo IP, sem HTTPS:** ❌ não recomendado.

### 6.5 Informações da VPS que faltam
A VPS já roda outros serviços, mas **eu não tenho memória de conversas anteriores nesta sessão**. Os detalhes dela precisam ser passados de novo. **Sem senhas e sem chaves.**
- Sistema operacional e versão.
- **Docker** e Docker Compose instalados?
- Qual **proxy reverso** recebe os acessos (nginx, Caddy, Traefik, um painel como aaPanel, CloudPanel ou Coolify)?
- Já existe um PostgreSQL rodando? (Mesmo assim, o plano é um banco separado, em contêiner próprio.)
- Memória RAM e espaço em disco livres.
- Algum domínio já aponta para a VPS?

Comando para rodar na VPS. Ele só lê informações e não altera nada:

```bash
cat /etc/os-release | head -3; echo; free -h; echo; df -h /; echo
docker --version; docker compose version
systemctl is-active nginx caddy apache2 2>/dev/null
docker ps --format '{{.Names}}\t{{.Image}}\t{{.Ports}}' 2>/dev/null
ss -tlnp | awk 'NR==1 || /:80 |:443 |:5432 /'
```

### 6.6 Como o código chega na VPS
1. Eu desenvolvo e testo aqui, e o código vai para o GitHub.
2. Na VPS: `git pull` e `docker compose up -d --build`. No começo, com um passo a passo para você rodar.
3. **Depois:** deploy automático pelo GitHub Actions, que exige cadastrar uma chave SSH de deploy nos *secrets* do GitHub. Faço o passo a passo com você, sem a chave passar pelo chat.

### 6.7 Identidade visual
Baseada no cabeçalho do documento que a oficina usa hoje:

```
        O F I C I N A   D O          ← preto, letras espaçadas
         M I N E I R O                ← preto, bem grande, fonte condensada e pesada
  [  M E C Â N I C A   E M   G E R A L  ]  ← faixa vermelha, letras brancas espaçadas
```

| Elemento | Proposta |
|---|---|
| **Cores** | Preto `#141414` (texto e títulos), **vermelho da faixa** `#A3302B` (botões principais, alertas e destaques), branco (fundo) e cinzas neutros para bordas e textos de apoio. |
| **Fonte dos títulos** | Condensada e pesada, parecida com o logo: **Anton** ou **Oswald** (gratuitas). |
| **Fonte do texto** | Sem serifa e fácil de ler no celular, como **Inter** ou a fonte do próprio sistema. |
| **Logo** | ✅ **Criado** em SVG (vetor), com as fontes Anton e Oswald convertidas em contornos: `identidade/logo.svg` (fundo claro), `logo-negativo.svg` (fundo escuro) e `icone.svg` (app no celular e aba do navegador). Para regerar: `cd identidade && npm install && npm run logo`. |
| **Estilo** | Claro e direto, com botões grandes, pensado para quem usa o celular com a mão suja de graxa. Vermelho só onde importa. |

**OS em PDF:** modelo pronto, com dados fictícios, em `identidade/os-modelo.pdf`. Para regerar: `npm run os`.

---

## 7. Ordem de desenvolvimento (etapas)

Cada etapa termina com algo utilizável e testado.

| # | Etapa | Entrega |
|---|---|---|
| 0 | **Base** | Estrutura do projeto, Docker Compose, banco com *migrations*, login e usuários, layout das telas e publicação na VPS com HTTPS. |
| 1 | **Clientes e veículos** | Cadastro, busca por placa e histórico. |
| 2 | **Ordem de serviço** | Abrir OS, itens (mão de obra, peça vendida, peça do cliente), status, orçamento e impressão. |
| 3 | **Pagamentos e a receber** | Pagamentos parciais e parcelados, saldo, Pix copia e cola e cobrança por WhatsApp. |
| 4 | **Faturamento e limite** | Painel com a barra do limite (serviço e peças), projeção e alertas. |
| 5 | **Peças e estoque** | Cadastro, compras, baixa automática pela OS, estoque baixo e fornecedores. |
| 6 | **Despesas e caixa** | Despesas, categorias, retirada e aporte, recorrentes e caixa mensal. |
| 7 | **Obrigações** | DAS do ano, relatório mensal em PDF e resumo da DASN. |
| 8 | **Acabamento** | Relatórios, exportação CSV, backup externo, PWA, histórico e testes completos no celular. |

Ao fim da etapa 3, a oficina **já pode usar o sistema no dia a dia**, para abrir OS e receber. O restante vai entrando aos poucos.

---

## 8. Fora da versão 1 (versão 2 em diante)

- **Emissão de NFS-e e NF-e integrada.** Exige **certificado digital** e homologação. É um projeto à parte.
- **Lembrete de revisão** por WhatsApp, por exemplo "troca de óleo vence em X km ou Y meses".
- Fotos do veículo na entrada e anexos (comprovantes e notas de fornecedor).
- Agenda de serviços e previsão de entrega.
- Consulta de dados do veículo pela placa (serviço pago de terceiros).
- Acesso só de leitura para o contador.
- Controle completo do funcionário (salário, FGTS e eSocial) e comissão por serviço.
- Pix com confirmação automática de pagamento, que exige integração com banco.
- Funcionar offline.
- Site público da oficina ("depois fazemos o site").
- Preparação para a reforma tributária (CBS/IBS, a partir de 2027) e para a migração de MEI para ME.

---

## 9. Pendências antes de começar a programar

- [ ] **Informações da VPS** (seção 6.5).
- [ ] **Endereço com HTTPS**: subdomínio existente ou provisório com sslip.io (seção 6.4).
- [ ] ❓ **Atividades no CCMEI**: mecânica e comércio de peças registrados?
- [ ] ❓ **Competência ou caixa**: confirmar com o contador.
- [ ] ❓ **Taxa de cartão**: registrar para mostrar o valor líquido?
- [ ] ❓ **Destino do backup externo** (seção 6.3).
- [ ] ❓ **Onde fica o código**: neste repositório, substituindo a calculadora, ou em repositório novo?
- [ ] ❓ **Dados existentes**: planilha ou caderno com clientes, veículos e peças para importar?
- [x] **Identidade visual**: preto, vermelho e branco, com base no logo atual (seção 6.7).
- [x] **Logo** e **modelo da OS em PDF** criados (seção 6.7). Falta aprovar.
- [ ] ❓ **Dados reais da oficina para a OS:** endereço completo, WhatsApp, CNPJ e chave Pix.
- [ ] Conferir o limite anual e o valor do DAS de 2027.
