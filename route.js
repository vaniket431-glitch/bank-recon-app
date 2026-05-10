export async function POST(request) {
  try {
    const { cashbook, bankstatement, context } = await request.json()

    if (!cashbook || !bankstatement) {
      return Response.json({ error: 'Dono files ka data chahiye' }, { status: 400 })
    }

    const prompt = `You are an expert Indian chartered accountant. Perform complete bank reconciliation.

CASH BOOK DATA:
${cashbook}

BANK STATEMENT DATA:
${bankstatement}

${context ? 'Context: ' + context : ''}

Return ONLY valid JSON (no markdown, no backticks, no explanation):
{"cb_balance":0,"bs_balance":0,"period":"","matched":[{"id":1,"cb_desc":"","bs_desc":"","cb_amount":0,"bs_amount":0,"match_type":"exact"}],"unmatched":[{"id":1,"source":"cashbook","desc":"","amount":0,"type":"oc","type_label":"","effect_on_brs":"","needs_journal":false,"journal":{"debit_account":"","credit_account":"","amount":0,"narration":""}}],"brs_lines":[{"label":"","amount":0,"sign":"","is_opening":false,"is_final":false,"is_cb_opening":false,"is_cb_final":false}],"adjusted_bank_balance":0,"adjusted_cb_balance":0,"is_reconciled":true,"difference":0,"notes":""}

Rules:
- matched: present in BOTH
- unmatched source=cashbook: in books NOT in bank (oc, dt)
- unmatched source=bank: in bank NOT in books (bc, bi, dc, db)
- needs_journal=true only for bc/bi/dc/db/er_cb
- needs_journal=false for oc/dt/er_bs
- Extract ALL transactions, use actual closing balances`

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 6000,
        messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }]
      })
    })

    if (!response.ok) {
      const err = await response.json()
      return Response.json({ error: err.error?.message || 'API Error' }, { status: 500 })
    }

    const data = await response.json()
    const raw = data.content.map(c => c.text || '').join('')
    const clean = raw.replace(/```json|```/g, '').trim()
    const match = clean.match(/\{[\s\S]*\}/)
    const result = JSON.parse(match ? match[0] : clean)

    return Response.json(result)
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}
