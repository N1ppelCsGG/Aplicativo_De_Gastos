Aqui está o arquivo SPEC.MD (Especificação Técnica de Implementação). Este documento traduz os requisitos do seu PRD em instruções exatas de arquitetura, rotas, lógica matemática e árvore de arquivos para que a IA de desenvolvimento consiga criar o app sem desviar do padrão MVC e das tecnologias escolhidas.Markdown# Especificação Técnica de Implementação (SPEC.MD)
## Projeto: Smart Budget PWA - Controle Financeiro Familiar

Este documento serve como o guia técnico absoluto para o Agente de IA implementar a aplicação. Siga rigorosamente a estrutura de arquivos, contratos de API e lógicas de negócios descritas abaixo.

---

## 1. Estrutura de Diretórios do Projeto

O projeto deve ser estruturado em um único repositório (Monorepo unificado) ou pastas claramente divididas para manter a separação do padrão MVC no Backend e a reatividade no Frontend.

```text
smart-budget/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js       # Conexão e inicialização do SQLite
│   │   ├── models/
│   │   │   ├── Membro.js         # Queries SQL de membros da família
│   │   │   └── Transacao.js      # Queries SQL de receitas/despesas
│   │   ├── controllers/
│   │   │   ├── FamiliaController.js
│   │   │   ├── TransacaoController.js
│   │   │   └── PrevisaoController.js
│   │   ├── routes/
│   │   │   └── api.js            # Definição dos endpoints REST
│   │   └── server.js             # Ponto de entrada do Express
│   ├── package.json
│   └── database.sqlite           # Arquivo local de dados
│
├── frontend/
│   ├── public/
│   │   ├── manifest.json         # Configuração PWA
│   │   └── sw.js                 # Service Worker básico para cache offline
│   ├── src/
│   │   ├── assets/               # Estilos globais e imagens
│   │   ├── components/           # Componentes reutilizáveis (Cards, Form, Gráficos)
│   │   ├── pages/                # Dashboard e Telas principais
│   │   ├── services/
│   │   │   └── api.js            # Instância global do Axios
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js            # Configuração com vite-plugin-pwa
2. Camada Backend: Padrão MVC Desacoplado2.1. Model (SQLite)A camada Model deve utilizar a biblioteca nativa sqlite3 (ou sqlite-async / sqlite) rodando consultas estritamente parametrizadas.Contrato estrutural de execução:JavaScript// Exemplo esperado na Model (Transacao.js)
const db = require('../config/database');

class Transacao {
    static create({ membro_id, valor, tipo, categoria, data_registro, descricao }) {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO transacoes (membro_id, valor, tipo, categoria, data_registro, descricao) 
                         VALUES (?, ?, ?, ?, ?, ?)`;
            db.run(sql, [membro_id, valor, tipo, categoria, data_registro, descricao], function(err) {
                if (err) reject(err);
                resolve({ id: this.lastID });
            });
        });
    }
    // Outros métodos: getAll, getByDateRange, delete
}
module.exports = Transacao;
2.2. Controller & View (JSON Outputs)Os controladores recebem as requisições, executam a lógica de negócios e devolvem a "View" em formato JSON estruturado.TransacaoController.store: Valida se o valor é positivo, se o tipo é válido (Receita/Despesa) e se o membro_id existe. Retorna HTTP 211.PrevisaoController.getProjecao: Implementa o motor de previsão matemática (ver Seção 4).3. Endpoints da API (Rotas REST)Todas as rotas devem ser prefixadas com /api. Os payloads e respostas seguem o padrão abaixo:3.1. MembrosGET /api/membros -> Retorna a lista de integrantes cadastrados (Marido / Esposa).POST /api/membros -> Cadastra um novo membro.3.2. TransaçõesGET /api/transacoes -> Lista todas as transações (com query params opcionais de filtro: ?mes=07&ano=2026).POST /api/transacoes -> Cria um lançamento de receita ou despesa.Payload:JSON{
  "membro_id": 1,
  "valor": 150.00,
  "tipo": "Despesa",
  "categoria": "Alimentação",
  "data_registro": "2026-07-10",
  "descricao": "Supermercado Semanal"
}
3.3. Painel e EstatísticasGET /api/dashboard/resumo?mes=X&ano=Y -> Retorna totais consolidados para os cards e o gráfico de rosca.GET /api/dashboard/previsao -> Retorna os pontos do gráfico de linha preditivo.4. Motor de Previsão Probabilística (Lógica do Algoritmo)Dentro de PrevisaoController.js, a IA deve implementar o seguinte cálculo para projetar o encerramento do mês:Cálculo do Ritmo Diário ($R$):Obter a soma de todas as despesas dos últimos 30 dias e dividir por 30.$$R = \frac{\sum \text{Despesas dos últimos 30 dias}}{30}$$Dias Restantes ($D$):Calcular a quantidade de dias que faltam para o fim do mês corrente.Despesas Fixas Agendadas ($F$):Buscar no banco despesas recorrentes/fixas daquele mês que possuem data de vencimento maior do que o dia atual.Projeção de Saldo Final:Utilizando o Saldo Atual disponível na conta ($S_{atual}$), gerar as 3 bandas gráficas:Cenário Esperado: $S_{atual} - (R \times D) - F$Cenário Otimista: $S_{atual} - ((R \times 0.8) \times D) - F$ (Redução hipotética de 20% no ritmo de gastos cotidianos)Cenário de Alerta: $S_{atual} - ((R \times 1.2) \times D) - F$ (Aumento hipotético de 20% no ritmo de gastos cotidianos)5. Camada Frontend (React + Axios + PWA)5.1. Design de Interface (UI/UX Antistress)Paleta de Cores: Fundo principal em Cinza Ardósia Escuro (#1e293b), superfícies de cards em #0f172a. Destaques textuais e gráficos em tons suaves de Azul Turquesa (#38bdf8) e Verde Menta (#34d399) para receitas. Valores negativos em Vermelho Pastel (#f87171).Consumo de Imagens (Pixabay): Implementar um serviço simples que busque uma imagem abstrata minimalista/calma usando a API do Pixabay para servir de wallpaper sutil na tela de login ou áreas de descanso visual do app.5.2. Axios ServiceCentralizar a URL base da API em um único arquivo para facilitar transição local/produção:JavaScriptimport axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
});

export default api;
5.3. Configuração do Manifesto PWA (Vite)Inclua a configuração do vite-plugin-pwa no arquivo vite.config.js gerando o seguinte escopo básico do manifest.json:JSON{
  "name": "Smart Budget Familiar",
  "short_name": "SmartBudget",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0f172a",
  "theme_color": "#1e293b",
  "icons": [
    {
      "src": "icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
6. Critérios de Aceitação Técnica para a IAZero Queries Cruas no Controller: Todo comando SELECT, INSERT ou UPDATE precisa estar encapsulado dentro de métodos da sua respectiva classe na pasta /models.Interface sem Scroll Lateral: O layout do React deve usar Flexbox/Grid nativo ou utilitários CSS que garantam o tamanho de tela perfeitamente travado em 100vw no mobile, eliminando barras de rolagem desnecessárias.Tratamento de Exceções: Caso a tabela de transações esteja vazia ou com dados insuficientes (menos de 3 dias de uso), o motor de previsão não deve retornar erro NaN, mas sim assumir um ritmo diário padrão baseado em um orçamento fixo predefinido.