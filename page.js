'use client'
import { useState, useRef } from 'react'

const SAMPLE_CB = `Cash Book - March 2024
Company: Sharma Traders Pvt Ltd

Date,Particulars,Voucher No,Debit,Credit,Balance
01-Mar-24,Opening Balance,,,,45000.00
02-Mar-24,Sales - Raj Enterprises,REC-001,18500,,63500.00
04-Mar-24,CHQ-1042 Gupta Suppliers,,12000,,51500.00
05-Mar-24,Sales - Kumar & Co,REC-002,9200,,60700.00
07-Mar-24,CHQ-1043 Electricity,,3500,,57200.00
08-Mar-24,Sales - Mehta Industries,REC-003,22000,,79200.00
10-Mar-24,CHQ-1044 Rent,,15000,,64200.00
12-Mar-24,Sales - Singh Traders,REC-004,11000,,75200.00
14-Mar-24,CHQ-1045 Staff Salary,,25000,,50200.00
15-Mar-24,Sales - Patel Brothers,REC-005,8500,,58700.00
17-Mar-24,CHQ-1046 Office Supplies,,2200,,56500.00
18-Mar-24,Sales - Verma & Sons,REC-006,14000,,70500.00
20-Mar-24,CHQ-1047 Insurance,,5500,,65000.00
22-Mar-24,Sales - Agarwal Exports,REC-007,31000,,96000.00
24-Mar-24,CHQ-1048 Joshi Suppliers,,18000,,78000.00
25-Mar-24,CHQ-1049 Telephone,,1800,,76200.00
26-Mar-24,Sales - National Stores,REC-008,7500,,83700.00
28-Mar-24,Cash Deposit to Bank,,20000,,63700.00
29-Mar-24,Misc Income,REC-009,3000,,66700.00
31-Mar-24,Closing Balance,,,,66700.00`

const SAMPLE_BS = `Bank Statement - March 2024
SBI Account: Sharma Traders XXXX4821

Date,Description,Cheque,Debit,Credit,Balance
01-Mar-24,Opening Balance,,,,45000.00
02-Mar-24,NEFT - Raj Enterprises,,,18500,63500.00
05-Mar-24,NEFT - Kumar & Co,,,9200,72700.00
07-Mar-24,CHQ-1043 Electricity,1043,3500,,69200.00
08-Mar-24,NEFT - Mehta Industries,,,22000,91200.00
10-Mar-24,CHQ-1044 Rent,1044,15000,,76200.00
12-Mar-24,NEFT - Singh Traders,,,11000,87200.00
15-Mar-24,NEFT - Patel Brothers,,,8500,95700.00
17-Mar-24,CHQ-1046 Office Supplies,1046,2200,,93500.00
18-Mar-24,NEFT - Verma & Sons,,,14000,107500.00
20-Mar-24,Direct Debit LIC Insurance,,,5500,102000.00
22-Mar-24,NEFT - Agarwal Exports,,,31000,133000.00
24-Mar-24,CHQ-1048 Joshi,1048,18000,,115000.00
26-Mar-24,NEFT - National Stores,,,7500,122500.00
28-Mar-24,Cash Deposit,,,20000,142500.00
28-Mar-24,Bank Processing Fee,350,,,142150.00
29-Mar-24,Interest Credited,,,1250,143400.00
30-Mar-24,NEFT - Desai Ltd Direct Payment,,,15000,158400.00
31-Mar-24,Closing Balance,,,,158400.00`

function fmt(n) {
  if (n == null || isNaN(n)) return '—'
  const a = Math.abs(n)
  return (n < 0 ? '(' : '') + '₹' + a.toLocaleString('en-IN', { minimumFractionDigits: 2 }) + (n < 0 ? ')' : '')
}

export default function Home() {
  const [cbText, setCbText] = useState('')
  const [bsText, setBsText] = useState('')
  const [ctx, setCtx] = useState('')
  const [cbDone, setCbDone] = useState(false)
  const [bsDone, setBsDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(0)
  const [progPct, setProgPct] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [openItems, setOpenItems] = useState({})
  const cbRef = useRef(); const bsRef = useRef()

  const readFile = (file, which) => {
    const reader = new FileReader()
    reader.onload = e => {
      if (which === 'cb') { setCbText(e.target.result); setCbDone(true) }
      else { setBsText(e.target.result); setBsDone(true) }
    }
    reader.readAsText(file)
  }

  const canReconcile = cbText.trim().length > 10 && bsText.trim().length > 10

  const startRecon = async () => {
    setLoading(true); setResult(null); setError(''); setStep(1); setProgPct(10)
    try {
      setStep(2); setProgPct(30)
      const res = await fetch('/api/reconcile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cashbook: cbText, bankstatement: bsText, context: ctx })
      })
      setStep(3); setProgPct(70)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Server error')
      setStep(4); setProgPct(90)
      await new Promise(r => setTimeout(r, 300))
      setStep(5); setProgPct(100)
      await new Promise(r => setTimeout(r, 300))
      setResult(data)
    } catch (e) { setError(e.message) }
    setLoading(false)
  }

  const toggleItem = (id) => setOpenItems(p => ({ ...p, [id]: !p[id] }))

  const s = { fontFamily: 'system-ui, sans-serif' }

  return (
    <div style={{ background: '#f0f2f8', minHeight: '100vh', paddingBottom: 60, ...s }}>
      {/* HERO */}
      <div style={{ background: 'linear-gradient(135deg,#0a1628,#111f3a,#162040)', padding: '20px 24px' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, background: 'linear-gradient(135deg,#c9a84c,#e8c96a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>🏦</div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>AI Bank Reconciliation</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,.55)', marginTop: 2 }}>File upload karo ya paste karo → AI automatically reconcile karega</div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '16px 14px 0' }}>

        {/* UPLOAD CARD */}
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: 12 }}>
          <div style={{ padding: '10px 14px', background: 'linear-gradient(90deg,#1d4ed8,#2563eb)', color: '#fff', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '.06em' }}>
            📁 Data Upload / Paste Karo
          </div>
          <div style={{ padding: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[['cb','📒','Cash Book / Ledger', cbText, setCbText, cbDone, setCbDone, cbRef],
                ['bs','🏦','Bank Statement', bsText, setBsText, bsDone, setBsDone, bsRef]].map(([w, icon, lbl, txt, setTxt, done, setDone, ref]) => (
                <div key={w}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 7 }}>{icon} {lbl}</div>
                  <div
                    onClick={() => ref.current.click()}
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => { e.preventDefault(); readFile(e.dataTransfer.files[0], w) }}
                    style={{ border: `2px dashed ${done ? '#16a34a' : '#cbd5e1'}`, borderRadius: 10, padding: 14, textAlign: 'center', cursor: 'pointer', background: done ? '#f0fdf4' : '#fafbff', marginBottom: 7, transition: 'all .2s' }}
                  >
                    <input ref={ref} type="file" accept=".csv,.json,.xml,.txt" style={{ display: 'none' }} onChange={e => readFile(e.target.files[0], w)} />
                    <div style={{ fontSize: 22 }}>{icon}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: done ? '#15803d' : '#1e293b' }}>{done ? '✓ File loaded!' : 'Click ya Drag karo'}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>CSV · JSON · XML · TXT</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                    <button onClick={() => { setTxt(w === 'cb' ? SAMPLE_CB : SAMPLE_BS); setDone(true) }}
                      style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 6, border: '1px solid #e2e8f0', background: '#f0f4ff', color: '#3730a3', cursor: 'pointer' }}>📥 Sample</button>
                    <button onClick={() => { setTxt(''); setDone(false) }}
                      style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 6, border: '1px solid #fde68a', background: '#fef3c7', color: '#92400e', cursor: 'pointer' }}>✕ Clear</button>
                  </div>
                  <textarea value={txt} onChange={e => { setTxt(e.target.value); setDone(e.target.value.trim().length > 10) }} rows={8}
                    placeholder={`${lbl} data paste karo...`}
                    style={{ width: '100%', border: `1.5px solid ${done ? '#16a34a' : '#cbd5e1'}`, borderRadius: 8, padding: '8px 10px', fontFamily: 'monospace', fontSize: 11, background: done ? '#f0fdf4' : '#fafbff', resize: 'vertical', lineHeight: 1.5 }} />
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>{txt.trim() ? txt.split('\n').length + ' lines' : ''}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '.04em' }}>Context (Optional)</div>
              <input type="text" value={ctx} onChange={e => setCtx(e.target.value)} placeholder="e.g. Sharma Traders, March 2024, INR"
                style={{ width: '100%', border: '1.5px solid #cbd5e1', borderRadius: 8, padding: '8px 11px', fontSize: 13, background: '#fafbff' }} />
            </div>

            {/* PROGRESS */}
            {loading && (
              <div style={{ marginTop: 14, background: '#f8fafc', borderRadius: 10, padding: '12px 14px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                  <span style={{ fontWeight: 500 }}>{['','Data prepare kar raha hai...','API ko bhej raha hai...','Transactions match kar raha hai...','Journal entries generate...','BRS taiyaar kar raha hai...'][step]}</span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{progPct}%</span>
                </div>
                <div style={{ background: '#e2e8f0', borderRadius: 6, height: 8, overflow: 'hidden', marginBottom: 8 }}>
                  <div style={{ height: 8, borderRadius: 6, background: 'linear-gradient(90deg,#2563eb,#7c3aed)', width: progPct + '%', transition: 'width .5s' }} />
                </div>
                {[1,2,3,4,5].map(i => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, padding: '2px 0', color: step > i ? '#15803d' : step === i ? '#2563eb' : '#94a3b8', fontWeight: step === i ? 500 : 400 }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: step > i ? '#15803d' : step === i ? '#2563eb' : '#e2e8f0', flexShrink: 0 }} />
                    {['Data prepare kar raha hai...','Claude API ko bhej raha hai...','Transactions match kar raha hai...','Journal entries generate kar raha hai...','BRS taiyaar kar raha hai...'][i-1]}
                  </div>
                ))}
              </div>
            )}

            {error && <div style={{ marginTop: 12, background: '#fee2e2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 12px', fontSize: 12, color: '#b91c1c' }}>❌ {error}</div>}

            <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button onClick={startRecon} disabled={!canReconcile || loading}
                style={{ border: 'none', borderRadius: 8, padding: '11px 22px', fontSize: 13, fontWeight: 600, cursor: canReconcile && !loading ? 'pointer' : 'not-allowed', background: 'linear-gradient(90deg,#111f3a,#1e3a6e)', color: '#fff', opacity: canReconcile && !loading ? 1 : 0.4, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {loading ? '⏳ Processing...' : '🤖 Reconciliation Start Karo'}
              </button>
              <button onClick={() => { setCbText(''); setBsText(''); setCbDone(false); setBsDone(false); setResult(null); setError(''); setStep(0); }}
                style={{ border: 'none', borderRadius: 8, padding: '11px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer', background: '#f1f5f9', color: '#475569' }}>
                🗑 Reset
              </button>
              {result && <button onClick={() => window.print()}
                style={{ border: 'none', borderRadius: 8, padding: '11px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer', background: '#e0f2fe', color: '#0369a1' }}>
                🖨 Print
              </button>}
            </div>
          </div>
        </div>

        {/* RESULT */}
        {result && (
          <div>
            {/* Summary */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 12 }}>
              {[['navy','Cash Book', fmt(result.cb_balance)],['navy','Bank Balance', fmt(result.bs_balance)],['green','Matched', (result.matched||[]).length + ' txns'],['red','Unmatched', (result.unmatched||[]).length + ' txns']].map(([color, label, val]) => (
                <div key={label} style={{ borderRadius: 10, padding: '12px 13px', background: color === 'navy' ? 'linear-gradient(135deg,#0a1628,#111f3a)' : color === 'green' ? 'linear-gradient(135deg,#14532d,#15803d)' : 'linear-gradient(135deg,#7f1d1d,#b91c1c)', color: '#fff' }}>
                  <div style={{ fontSize: 10, opacity: .7, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 3 }}>{label}</div>
                  <div style={{ fontSize: 17, fontWeight: 700, fontFamily: 'monospace' }}>{val}</div>
                </div>
              ))}
            </div>

            {/* Matched */}
            <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: 12 }}>
              <div style={{ padding: '10px 14px', background: 'linear-gradient(90deg,#15803d,#16a34a)', color: '#fff', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '.06em' }}>✅ Matched Transactions</div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead><tr style={{ background: '#f8fafc' }}>
                    {['#','Cash Book','Bank','Books Amt','Bank Amt','Match'].map(h => <th key={h} style={{ padding: '7px 9px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', borderBottom: '2px solid #e2e8f0', color: '#475569', textAlign: h.includes('Amt') ? 'right' : 'left' }}>{h}</th>)}
                  </tr></thead>
                  <tbody>
                    {(result.matched || []).length === 0
                      ? <tr><td colSpan={6} style={{ textAlign: 'center', padding: 22, color: '#94a3b8' }}>Koi matched transaction nahi</td></tr>
                      : (result.matched || []).map((m, i) => (
                        <tr key={m.id} style={{ background: '#f0fdf4' }}>
                          <td style={{ padding: '7px 9px', fontSize: 11, color: '#94a3b8', borderBottom: '1px solid #f1f5f9' }}>{i + 1}</td>
                          <td style={{ padding: '7px 9px', fontSize: 12, borderBottom: '1px solid #f1f5f9' }}>{m.cb_desc}</td>
                          <td style={{ padding: '7px 9px', fontSize: 12, color: '#475569', borderBottom: '1px solid #f1f5f9' }}>{m.bs_desc}</td>
                          <td style={{ padding: '7px 9px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 600, borderBottom: '1px solid #f1f5f9' }}>{fmt(m.cb_amount)}</td>
                          <td style={{ padding: '7px 9px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 600, borderBottom: '1px solid #f1f5f9' }}>{fmt(m.bs_amount)}</td>
                          <td style={{ padding: '7px 9px', borderBottom: '1px solid #f1f5f9' }}><span style={{ background: '#dcfce7', color: '#14532d', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 10 }}>{m.match_type === 'exact' ? '✓ Exact' : '~ Match'}</span></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Unmatched */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#111f3a', borderLeft: '3px solid #c9a84c', paddingLeft: 9, marginBottom: 8 }}>⚠️ Unmatched + Journal Entries</div>
              {(result.unmatched || []).length === 0
                ? <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 22, textAlign: 'center', color: '#94a3b8' }}>✅ Koi unmatched nahi!</div>
                : (result.unmatched || []).map(u => (
                  <div key={u.id} style={{ border: '1px solid #e2e8f0', borderRadius: 9, overflow: 'hidden', marginBottom: 6 }}>
                    <div onClick={() => toggleItem(u.id)}
                      style={{ padding: '9px 12px', background: openItems[u.id] ? '#eff6ff' : '#f8fafc', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, borderBottom: openItems[u.id] ? '1px solid #e2e8f0' : 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', flex: 1 }}>
                        <span style={{ background: u.source === 'bank' ? '#dbeafe' : '#fef3c7', color: u.source === 'bank' ? '#1e40af' : '#92400e', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 10 }}>{u.source === 'bank' ? 'Bank Only' : 'Books Only'}</span>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{u.desc}</span>
                        <span style={{ fontFamily: 'monospace', fontSize: 13, fontWeight: 700, color: '#111f3a' }}>{fmt(u.amount)}</span>
                        <span style={{ background: '#fee2e2', color: '#991b1b', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 10 }}>{u.type_label || u.type}</span>
                        {u.needs_journal && <span style={{ background: '#ede9fe', color: '#4c1d95', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 10 }}>Journal Required</span>}
                      </div>
                      <span style={{ fontSize: 10, color: '#94a3b8', transform: openItems[u.id] ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>▼</span>
                    </div>
                    {openItems[u.id] && (
                      <div style={{ padding: '11px 12px' }}>
                        <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 8 }}>
                          <strong>Source:</strong> {u.source === 'bank' ? 'Bank mein hai, Books mein nahi' : 'Books mein hai, Bank mein nahi'}
                        </div>
                        {u.needs_journal && u.journal?.debit_account ? (
                          <div style={{ background: '#f0f4ff', border: '1px solid #c7d7f9', borderRadius: 9, padding: '10px 12px' }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 6 }}>📝 Journal Entry</div>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                              <tbody>
                                <tr>
                                  <td style={{ padding: '4px 8px' }}>{u.journal.debit_account} <span style={{ background: '#fee2e2', color: '#991b1b', fontSize: 9, padding: '1px 5px', borderRadius: 3, fontWeight: 700 }}>Dr</span></td>
                                  <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace', color: '#b91c1c', fontWeight: 700 }}>{fmt(u.journal.amount)}</td>
                                  <td style={{ padding: '4px 8px', textAlign: 'right' }}>—</td>
                                </tr>
                                <tr>
                                  <td style={{ padding: '4px 8px', paddingLeft: 24, fontStyle: 'italic' }}>{u.journal.credit_account} <span style={{ background: '#dcfce7', color: '#14532d', fontSize: 9, padding: '1px 5px', borderRadius: 3, fontWeight: 700 }}>Cr</span></td>
                                  <td style={{ padding: '4px 8px', textAlign: 'right' }}>—</td>
                                  <td style={{ padding: '4px 8px', textAlign: 'right', fontFamily: 'monospace', color: '#15803d', fontWeight: 700 }}>{fmt(u.journal.amount)}</td>
                                </tr>
                              </tbody>
                            </table>
                            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4, borderTop: '1px solid #e0e7ff', paddingTop: 4, fontStyle: 'italic' }}>Narration: {u.journal.narration}</div>
                          </div>
                        ) : <div style={{ fontSize: 12, color: '#15803d' }}>✓ Journal entry ki zarurat nahi (BRS adjustment only)</div>}
                      </div>
                    )}
                  </div>
                ))}
            </div>

            {/* BRS */}
            <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: 12 }}>
              <div style={{ padding: '10px 14px', background: 'linear-gradient(90deg,#0a1628,#111f3a)', color: '#fff', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '.06em' }}>📄 Bank Reconciliation Statement</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead><tr style={{ background: '#f8fafc' }}>
                  {['Particulars','Effect','Amount (₹)'].map(h => <th key={h} style={{ padding: '7px 9px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', borderBottom: '2px solid #e2e8f0', color: '#475569', textAlign: h === 'Amount (₹)' ? 'right' : 'left' }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {(result.brs_lines || []).map((l, i) => (
                    <tr key={i} style={{ background: l.is_final ? '#0a1628' : l.is_cb_final ? '#0f766e' : 'transparent' }}>
                      <td style={{ padding: '7px 9px', fontWeight: (l.is_opening || l.is_final || l.is_cb_opening || l.is_cb_final) ? 700 : 400, color: (l.is_final || l.is_cb_final) ? '#fff' : '#1e293b', borderBottom: '1px solid #f1f5f9', paddingTop: l.is_cb_opening ? 14 : 7 }}>{l.label}</td>
                      <td style={{ padding: '7px 9px', fontSize: 11, color: (l.is_final || l.is_cb_final) ? 'rgba(255,255,255,.6)' : '#94a3b8', borderBottom: '1px solid #f1f5f9' }}>{l.sign === 'add' ? 'Add (+)' : l.sign === 'less' ? 'Less (–)' : ''}</td>
                      <td style={{ padding: '7px 9px', textAlign: 'right', fontFamily: 'monospace', fontWeight: (l.is_final || l.is_cb_final) ? 700 : 500, color: l.is_final || l.is_cb_final ? '#fff' : l.sign === 'add' ? '#15803d' : l.sign === 'less' ? '#b91c1c' : '#1e293b', borderBottom: '1px solid #f1f5f9' }}>{fmt(l.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Final status */}
            {result.is_reconciled
              ? <div style={{ background: 'linear-gradient(135deg,#14532d,#15803d)', color: '#fff', borderRadius: 11, padding: '14px 18px', textAlign: 'center' }}>
                  <div style={{ fontSize: 18, marginBottom: 3 }}>✅</div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>Reconciliation Complete!</div>
                  <div style={{ fontSize: 12, opacity: .8, marginTop: 3 }}>Adjusted Balance: {fmt(result.adjusted_bank_balance)}</div>
                  {result.notes && <div style={{ fontSize: 11, opacity: .7, marginTop: 4 }}>{result.notes}</div>}
                </div>
              : <div style={{ background: 'linear-gradient(135deg,#7f1d1d,#b91c1c)', color: '#fff', borderRadius: 11, padding: '14px 18px', textAlign: 'center' }}>
                  <div style={{ fontSize: 18, marginBottom: 3 }}>⚠️</div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>Incomplete — Difference: {fmt(result.difference)}</div>
                  {result.notes && <div style={{ fontSize: 11, opacity: .7, marginTop: 4 }}>{result.notes}</div>}
                </div>}
          </div>
        )}
      </div>
    </div>
  )
}
