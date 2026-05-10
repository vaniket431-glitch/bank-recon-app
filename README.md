# AI Bank Reconciliation Tool

## Deploy karne ke steps (10 minute mein free!)

### Step 1 — GitHub pe upload karo
1. github.com pe free account banao
2. New repository banao — naam: `bank-recon-app`
3. Saari files upload karo (ya git use karo)

### Step 2 — Vercel pe deploy karo
1. vercel.com pe free account banao (GitHub se login karo)
2. "New Project" → apna GitHub repo select karo
3. Environment Variables mein daalo:
   - Key: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-api03-...` (apni Claude API key)
4. Deploy dabao!

### Step 3 — Claude API Key kahan se milegi?
1. console.anthropic.com pe account banao
2. "API Keys" section mein jaao
3. "Create Key" dabao
4. Key copy karo aur Vercel mein daalo

### Cost?
- Vercel: **FREE** (hobby plan)
- Claude API: **$5 free credit** milta hai signup pe
  - Ek reconciliation: ~$0.001 (yaani $5 mein 5000 reconciliations!)

## Local development
```
npm install
# .env.local mein API key daalo
npm run dev
```
