/**
 * ScheduleAI Daily Slack Digest
 * Jeremiah Beckett — BuildSmart AI / ScheduleAI
 *
 * Runs at 6:30am Eastern every day.
 * Calls Claude API → generates digest → posts to #scheduleai-daily
 *
 * Deploy on Railway: connect this repo, set env vars, done.
 */

const cron = require('node-cron');
const fetch = require('node-fetch');

// ── CONFIG ──────────────────────────────────────────────────────────────────
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const SLACK_BOT_TOKEN   = process.env.SLACK_BOT_TOKEN;
const SLACK_CHANNEL_ID  = process.env.SLACK_CHANNEL_ID || 'C0B5N1N714P';

// ── BUSINESS STATE ──────────────────────────────────────────────────────────
// Update these manually as your business grows.
// Later you can connect these to a database or Airtable.
const BUSINESS_STATE = {
  activeClients:    0,        // paying ScheduleAI clients
  mrr:              0,        // monthly recurring revenue ($)
  pipeline: [
    // Add leads here as you get them:
    // { name: 'Mike — Roofing Co.', status: 'Warm', lastContact: '2025-05-25' },
    // { name: 'Dave — GC',          status: 'Demo Set', lastContact: '2025-05-24' },
  ],
  foundingMembers:  0,        // Akihabara founding members signed
  creditRepair:     'In progress — below 580',
  weeklyPosts:      0,        // Facebook group posts sent this week
  weeklyDMs:        0,        // cold DMs sent this week
  weeklyDemos:      0,        // demo calls completed this week
};

// ── PROMPT BUILDER ───────────────────────────────────────────────────────────
function buildPrompt() {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    timeZone: 'America/New_York'
  });

  const pipelineText = BUSINESS_STATE.pipeline.length > 0
    ? BUSINESS_STATE.pipeline.map(l => `- ${l.name} | Status: ${l.status} | Last contact: ${l.lastContact}`).join('\n')
    : 'No leads in pipeline yet — today\'s job is creating them.';

  return `You are writing a daily Slack digest for Jeremiah Beckett, founder of ScheduleAI — an AI scheduling SaaS for contractors. Post to #scheduleai-daily. Use Slack markdown (*bold*, _italic_, bullet points with •).

Today: ${today}

BUSINESS DATA:
- Active paying clients: ${BUSINESS_STATE.activeClients}
- Current MRR: $${BUSINESS_STATE.mrr}/mo
- Pipeline leads:
${pipelineText}
- Akihabara founding members: ${BUSINESS_STATE.foundingMembers}
- Credit repair status: ${BUSINESS_STATE.creditRepair}
- Facebook posts this week: ${BUSINESS_STATE.weeklyPosts}
- Cold DMs sent this week: ${BUSINESS_STATE.weeklyDMs}
- Demo calls this week: ${BUSINESS_STATE.weeklyDemos}

CONTEXT ABOUT JEREMIAH'S BUSINESSES:
1. ScheduleAI — AI scheduling SaaS for contractors. Pricing: Starter $197/mo, Pro $397/mo, Growth $697/mo. Founding clients: $150/mo locked forever. Target: residential GCs, roofers, painters, HVAC, plumbers.
2. Akihabara Complex — 63,275 SF anime/manga/gaming complex opening Springfield MA 2027. Founding member campaign live now.
3. B&B Construction — father-son GC partnership. Building the Hub at cost.
4. Credit repair — below 580, actively repairing. Target: 650+ before LOI for Hub lease.

TOP OUTREACH CHANNELS FOR SCHEDULEAI:
- Facebook groups: Contractors Helping Contractors, The Contractor Fight, Markup and Profit, Remodeling Business Owners, Construction Business Owners
- Strategy: post a problem-question (never pitch), DM everyone who engages within 10 minutes, send Loom demo link

Write a Slack digest with these sections:
1. Header: ☀️ *SCHEDULEAI DAILY BRIEFING* — [date]
2. Business snapshot table (clients, MRR, pipeline count, founding members)
3. Pipeline — specific action for each lead. If no leads, give a specific post to copy-paste into a Facebook group TODAY.
4. Today's 3 outreach actions — specific and actionable. Include one ready-to-post Facebook message they can copy.
5. One focus for the day — single punchy sentence.
6. Quick empire check — one line each on: credit repair, Akihabara founding members, B&B Construction.

Tone: direct, motivating, like a smart business partner. No corporate fluff. Specific > general. Max 450 words.

End with:
_ScheduleAI · Jeremiah Beckett · ${today} · 6:30am digest_`;
}

// ── GENERATE DIGEST ──────────────────────────────────────────────────────────
async function generateDigest() {
  console.log('[Claude] Generating digest...');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: buildPrompt() }]
    })
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Claude API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text;
  if (!text) throw new Error('No text in Claude response');

  console.log('[Claude] Digest generated successfully');
  return text;
}

// ── POST TO SLACK ────────────────────────────────────────────────────────────
async function postToSlack(message) {
  console.log(`[Slack] Posting to channel ${SLACK_CHANNEL_ID}...`);

  const response = await fetch('https://slack.com/api/chat.postMessage', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SLACK_BOT_TOKEN}`
    },
    body: JSON.stringify({
      channel: SLACK_CHANNEL_ID,
      text: message,
      mrkdwn: true
    })
  });

  const data = await response.json();
  if (!data.ok) throw new Error(`Slack API error: ${data.error}`);

  console.log(`[Slack] Posted successfully — ts: ${data.ts}`);
  return data.ts;
}

// ── MAIN RUN ─────────────────────────────────────────────────────────────────
async function run() {
  const testMode = process.argv.includes('--test');

  console.log(`\n${'─'.repeat(50)}`);
  console.log(`[${new Date().toISOString()}] Running ScheduleAI digest${testMode ? ' (TEST MODE)' : ''}`);
  console.log(`${'─'.repeat(50)}`);

  try {
    // Validate env vars
    if (!ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY not set');
    if (!SLACK_BOT_TOKEN)   throw new Error('SLACK_BOT_TOKEN not set');

    const digest = await generateDigest();

    if (testMode) {
      console.log('\n[TEST] Digest preview (not sent to Slack):\n');
      console.log(digest);
      console.log('\n[TEST] ✓ Digest generation working. Remove --test flag to send to Slack.');
      return;
    }

    await postToSlack(digest);
    console.log('[✓] Daily digest complete\n');

  } catch (err) {
    console.error(`[✗] Error: ${err.message}`);

    // Post error notification to Slack so you know something broke
    if (SLACK_BOT_TOKEN && !process.argv.includes('--test')) {
      try {
        await postToSlack(`⚠️ *ScheduleAI Digest Error* — ${new Date().toLocaleDateString()}\n\`${err.message}\`\n_Check Railway logs for details._`);
      } catch (_) {}
    }

    process.exit(1);
  }
}

// ── SCHEDULER ────────────────────────────────────────────────────────────────
const isTestMode = process.argv.includes('--test');

if (isTestMode) {
  // Run immediately in test mode
  run();
} else {
  // Schedule for 6:30am Eastern every day
  // Railway runs in UTC — 6:30am ET = 10:30am UTC (EST) / 11:30am UTC (EDT)
  // Using 10:30 UTC which covers EST. Adjust to 11:30 in summer if needed.
  console.log('[Scheduler] ScheduleAI digest service started');
  console.log('[Scheduler] Will post to Slack at 6:30am Eastern every day');
  console.log(`[Scheduler] Channel: ${SLACK_CHANNEL_ID}`);

  cron.schedule('30 10 * * *', () => {
    run();
  }, {
    timezone: 'America/New_York'
  });

  // Also run immediately on startup so you can confirm it works on first deploy
  console.log('[Scheduler] Running once now on startup to confirm setup...');
  setTimeout(run, 3000);
}
