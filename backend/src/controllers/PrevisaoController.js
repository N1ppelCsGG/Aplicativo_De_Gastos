const Transacao = require('../models/Transacao');

class PrevisaoController {
  async getProjecao(req, res) {
    try {
      // 1. Calculate actual current balance (S_atual)
      const todasTransacoes = await Transacao.getAll();
      let saldoAtual = 0;
      let despesasRecentes = 0;
      let totalDespesas = 0;
      let countDespesas = 0;

      todasTransacoes.forEach(t => {
        const val = parseFloat(t.valor);
        if (t.tipo === 'Receita') {
          saldoAtual += val;
        } else {
          saldoAtual -= val;
          totalDespesas += val;
          countDespesas++;
        }
      });

      // 2. Daily Burn Rate (R) - sum of expenses in the last 30 days divided by 30
      // We query database for recent expenses
      const totalDespesas30Dias = await Transacao.getRecentExpenses(30);
      
      let R = totalDespesas30Dias / 30;

      // Exception Handling: If database has less than 3 transactions or empty/low data, assume a fallback rate
      if (countDespesas < 3 || R <= 0) {
        // Fallback: assume average 50 units per day if no data exists
        R = 50; 
      }

      // 3. Days Remaining (D) in current month
      const hoje = new Date();
      const anoAtual = hoje.getFullYear();
      const mesAtual = hoje.getMonth(); // 0-indexed
      const diaAtual = hoje.getDate();

      const ultimoDiaMes = new Date(anoAtual, mesAtual + 1, 0).getDate();
      const diasRestantes = ultimoDiaMes - diaAtual;

      // 4. Fixed Future Expenses (F) in the current month
      const F = await Transacao.getFixedFutureExpensesForMonth(mesAtual + 1, anoAtual, diaAtual) || 0;

      // 5. Generate daily points for the forecast chart (from day 1 to last day of the month)
      // To plot a beautiful line chart, we can show actual historical balance up to today, 
      // and projected bands from today to the end of the month.
      
      // Let's first build history for the current month
      const transacoesMes = todasTransacoes.filter(t => {
        const tDate = new Date(t.data_registro);
        return tDate.getFullYear() === anoAtual && tDate.getMonth() === mesAtual;
      });

      // Calculate initial balance at start of month:
      // Start of month balance = current balance - (income this month up to now) + (expenses this month up to now)
      // Or we can just rebuild it day by day.
      const dias = [];
      
      // Let's compute daily actual balance up to today
      let balanceTracker = saldoAtual;
      
      // We will project daily for each day from today to ultimoDiaMes
      // For days before today, it's the actual historical balance. For simplicity and beautiful rendering,
      // let's project the remaining days step by step.
      
      const projecoes = [];
      
      // Day by day balance projection:
      // S_proj(d) = S_atual - (R * (d - diaAtual)) - (F_prorated or F on day of occurrence)
      // Let's build a clean daily projection from today to the end of the month:
      for (let d = diaAtual; d <= ultimoDiaMes; d++) {
        const daysDiff = d - diaAtual;
        
        // Let's distribute fixed future expenses or subtract them at the end. 
        // For a daily step, we can subtract a portion of F or subtract the full F as we go.
        // Let's do a smooth linear deduction of R daily, and include F at the final day or prorated.
        // The formula for final day is: S - R*D - F.
        // Let's prorate F over the remaining days, or apply it. Let's do a linear interpolation:
        const currentF = diasRestantes > 0 ? (F * (daysDiff / diasRestantes)) : F;

        const cenEsperado = saldoAtual - (R * daysDiff) - currentF;
        const cenOtimista = saldoAtual - ((R * 0.8) * daysDiff) - currentF;
        const cenAlerta = saldoAtual - ((R * 1.2) * daysDiff) - currentF;

        projecoes.push({
          dia: d,
          diaFormatado: `${String(d).padStart(2, '0')}/${String(mesAtual + 1).padStart(2, '0')}`,
          esperado: Math.round(cenEsperado * 100) / 100,
          otimista: Math.round(cenOtimista * 100) / 100,
          alerta: Math.round(cenAlerta * 100) / 100
        });
      }

      return res.json({
        ritmoDiario: Math.round(R * 100) / 100,
        diasRestantes,
        despesasFixasFuturas: F,
        projecoes
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao gerar projeções financeiras.' });
    }
  }
}

module.exports = new PrevisaoController();
