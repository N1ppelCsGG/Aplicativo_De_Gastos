# Documento de Requisitos do Produto (PRD)
## Projeto: Smart Budget PWA - Controle Financeiro Familiar Inteligente

### 1. Visão Geral do Produto
O Smart Budget é um aplicativo web progressivo (PWA) focado na gestão financeira de um casal. O sistema consolida as receitas do marido e da esposa, permitindo o rastreamento preciso de despesas, visualização de fluxos de caixa e uma inovadora funcionalidade de previsão probabilística de saldo baseada no ritmo histórico de consumo diário. A interface deve ser extremamente fluida, minimalista, atraente e projetada para evitar cansaço visual, com fluxo de inserção rápido em menos de 3 cliques.

### 2. Stack Tecnológica Obrigatória
- **Backend:** Node.js (JavaScript clássico) orientado estritamente ao padrão **MVC (Model-View-Controller)**.
- **Banco de Dados:** SQLite (leve, baseado em arquivo local, ideal para escopos controlados).
- **Frontend:** HTML5, CSS3 moderno, JavaScript assíncrono e **React.js** para renderização reativa dos dados.
- **Comunicação HTTP:** **Axios** para requisições unificadas do frontend para a API do backend.
- **Recursos Gráficos/Visuais:** Integração limpa com API **Pixabay** para buscar imagens de fundo/placeholders minimalistas e elegantes se necessário.

### 3. Arquitetura de Software (MVC)
A IA deve estruturar o projeto dividindo o backend de forma rígida:
1. **Model:** Definição das tabelas e execução direta de queries parametrizadas no SQLite para evitar SQL Injection.
2. **View:** O Backend operará em modo desacoplado, expondo respostas limpas em formato `JSON`. O Frontend em React consumirá esses objetos e gerará a renderização em tela.
3. **Controller:** Contém os cálculos das previsões, processamento das lógicas de receitas/despesas familiares e validação dos inputs recebidos via Axios.

---

### 4. Requisitos Funcionais (RF)

#### RF-01 - Fluxo de Lançamento Ultra-Rápido ("3 Cliques")
- A tela inicial mobile deve conter um botão de ação rápida de soma/subtração.
- O fluxo de inserção precisa coletar apenas: **Valor**, **Categoria** (ex: Alimentação, Lazer, Saúde), **Data** (padrão hoje) e **Responsável pelo Gasto** (Marido, Esposa ou Conjunto).

#### RF-02 - Painel Visual de Desempenho (Dashboard)
- Renderização de gráficos limpos e modernos utilizando bibliotecas leves que se adaptem ao React (ex: Recharts ou Chart.js).
- Gráfico de Rosca/Pizza detalhando a porcentagem exata de onde o dinheiro do casal está indo por categoria no mês atual.
- Exibição em destaque dos cards: **Total Recebido no Mês**, **Total Gasto no Mês** e **Saldo Atual Disponível**.

#### RF-03 - Motor de Previsão de Saldo Futuro (Baseado em Ritmo)
- O sistema deve monitorar a média móvel de gastos diários das últimas semanas.
- **Lógica Probabilística:** Multiplicar o consumo diário médio pelos dias restantes para o término do mês, somando as contas fixas cadastradas que ainda vão vencer. 
- Apresentar na tela um gráfico de linha preditivo contendo 3 cenários de saldo de fechamento: **Cenário Esperado (Ritmo Atual)**, **Cenário Otimista (Economia)** e **Cenário de Alerta (Gastos Elevados)**.

#### RF-04 - Habilitação PWA (Instalação Cross-Platform)
- Configurar os arquivos `manifest.json` e o ciclo de registro de `Service Workers` no React.
- Permitir que o usuário instale o app nativamente no Desktop (Windows/Mac) e em celulares (Android e iOS) diretamente do navegador web, operando de modo leve e independente.

---

### 5. Requisitos Não-Funcionais (RNF)

- **Performance e Peso:** O aplicativo deve pesar poucos megabytes, carregando instantaneamente sem delays nas telas.
- **UI/UX Antistress:** Uso de cores calmas (paleta azul escuro/cinza ardósia ou verde pastel desaturado). Evitar excesso de bordas grossas ou fontes gigantescas que gerem fadiga visual.
- **Responsividade Absoluta:** O código CSS deve garantir adaptação perfeita tanto em monitores ultrawide quanto em telas estreitas de smartphones.

---

### 6. Modelo de Dados de Referência (SQLite)

```sql
CREATE TABLE IF NOT EXISTS membros_familia (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    papel TEXT NOT NULL -- 'Marido' ou 'Esposa'
);

CREATE TABLE IF NOT EXISTS transacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    membro_id INTEGER,
    valor REAL NOT NULL,
    tipo TEXT CHECK(tipo IN ('Receita', 'Despesa')) NOT NULL,
    categoria TEXT NOT NULL,
    data_registro DATE NOT NULL,
    descricao TEXT,
    FOREIGN KEY(membro_id) REFERENCES membros_familia(id)
);