# Instruções do Agente (Agent.md)

Este documento contém diretrizes, arquitetura e instruções operacionais para desenvolvimento, manutenção e execução do **Smart Budget PWA**.

---

## 1. Como Executar a Aplicação

A aplicação está dividida em `backend/` e `frontend/`.

### Executando o Backend
1. Navegue até a pasta `backend/`.
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor em modo de desenvolvimento:
   ```bash
   npm run dev
   ```
   O backend rodará por padrão na porta `3000` (`http://localhost:3000`).

### Executando o Frontend
1. Navegue até a pasta `frontend/`.
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
   O frontend rodará por padrão na porta `5173` (`http://localhost:5173`).

---

## 2. Estrutura do Banco de Dados (SQLite)

O arquivo do banco de dados é gerado automaticamente na raiz da pasta `backend/database.sqlite` após a primeira inicialização.

### Tabelas:
- **`membros_familia`**: Guarda os integrantes da família (Marido / Esposa).
- **`transacoes`**: Guarda as receitas e despesas registradas, vinculadas a um membro.

---

## 3. Lógica do Algoritmo de Previsão de Saldo

A projeção de fechamento utiliza a fórmula:
- **Ritmo Diário ($R$)**: Soma dos gastos dos últimos 30 dias dividido por 30. Caso existam menos de 3 despesas, assume-se R$ 50/dia por padrão.
- **Cenário Esperado**: $S_{atual} - (R \times D) - F$
- **Cenário Otimista**: $S_{atual} - ((R \times 0.8) \times D) - F$
- **Cenário de Alerta**: $S_{atual} - ((R \times 1.2) \times D) - F$

Onde $S_{atual}$ é o saldo disponível consolidado, $D$ são os dias restantes do mês e $F$ são despesas fixas agendadas do mês com vencimento posterior ao dia de hoje.
