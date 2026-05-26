# DEPLOY GUIDE — ScheduleAI Daily Digest on Railway
# Jeremiah Beckett · ScheduleAI / BuildSmart AI
# Estimated setup time: 20–30 minutes

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
WHAT THIS DOES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Every morning at 6:30am Eastern, this script:
1. Calls the Claude API to generate a fresh daily digest
2. Posts it automatically to your #scheduleai-daily Slack channel
3. If anything breaks, posts an error message so you know

No clicking. No opening apps. Just wake up and check Slack.


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 1 — GET YOUR SLACK BOT TOKEN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Go to https://api.slack.com/apps
2. Click "Create New App" → "From Scratch"
3. Name it "ScheduleAI Digest" — select your workspace
4. Click "OAuth & Permissions" in the left sidebar
5. Scroll to "Bot Token Scopes" → click "Add an OAuth Scope"
6. Add these two scopes:
   - chat:write
   - chat:write.public
7. Scroll up → click "Install to Workspace" → Allow
8. Copy the "Bot OAuth Token" — starts with xoxb-
   SAVE THIS. You'll paste it into Railway in Step 3.

9. Invite the bot to your channel:
   - Open Slack → go to #scheduleai-daily
   - Type: /invite @ScheduleAI Digest
   - Hit enter


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 2 — GET YOUR ANTHROPIC API KEY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Go to https://console.anthropic.com
2. Click "API Keys" in the left sidebar
3. Click "Create Key" → name it "ScheduleAI Digest"
4. Copy the key — starts with sk-ant-
   SAVE THIS. You'll paste it into Railway in Step 3.

Cost estimate: this script calls Claude once per day.
At current pricing, that's roughly $0.01–0.03 per digest.
About $0.30–$0.90/month total. Essentially free.


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 3 — UPLOAD TO GITHUB
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Go to https://github.com/new
2. Create a new private repository called "scheduleai-digest"
3. Upload these files to the repo:
   - index.js
   - package.json
   - railway.toml
   - .env.example  (this is safe to upload — it has no real keys)
   
   DO NOT upload .env if you create one — keep real keys out of GitHub.


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 4 — DEPLOY ON RAILWAY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Go to https://railway.app — sign up with GitHub
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your "scheduleai-digest" repository
4. Railway will detect it's a Node.js project automatically

5. Click "Variables" tab → "Add Variable" for each:

   ANTHROPIC_API_KEY   →  paste your sk-ant- key from Step 2
   SLACK_BOT_TOKEN     →  paste your xoxb- token from Step 1
   SLACK_CHANNEL_ID    →  C0B5N1N714P  (already your channel)

6. Click "Deploy" — Railway installs dependencies and starts the service

7. Check the logs — you should see:
   [Scheduler] ScheduleAI digest service started
   [Scheduler] Will post to Slack at 6:30am Eastern every day
   [Scheduler] Running once now on startup to confirm setup...
   [Claude] Generating digest...
   [Slack] Posting to channel C0B5N1N714P...
   [✓] Daily digest complete

8. Check your #scheduleai-daily channel — a digest should appear within 30 seconds of deploy.


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 5 — TEST IT BEFORE RELYING ON IT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Run locally first to confirm it works before deploying:

  npm install
  node index.js --test

This generates the digest and prints it to your terminal WITHOUT
posting to Slack. If you see a full digest — you're good to go.


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP 6 — UPDATING YOUR BUSINESS DATA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Open index.js and find the BUSINESS_STATE object near the top:

  const BUSINESS_STATE = {
    activeClients:   0,     ← update when you get clients
    mrr:             0,     ← update with your real MRR
    pipeline: [             ← add leads here
      { name: 'Mike — Roofing Co.', status: 'Warm', lastContact: '2025-05-26' },
    ],
    foundingMembers: 0,     ← update as members sign up
    weeklyPosts:     0,     ← update each Monday
    weeklyDMs:       0,     ← update as you send DMs
    weeklyDemos:     0,     ← update as demos happen
  };

Update this once a week (every Monday morning) and push to GitHub.
Railway auto-redeploys when you push — digest updates immediately.


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RAILWAY COST
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Railway free tier: $5/month in credits included.
This script uses almost no compute — it sleeps 23.5 hrs/day
and wakes up for 10 seconds to post the digest.

Estimated Railway cost: ~$0.50–1.00/month
Estimated Claude API cost: ~$0.30–0.90/month
Total: under $2/month for a fully automated daily digest.


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TROUBLESHOOTING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"ANTHROPIC_API_KEY not set"
→ Check Railway Variables tab — make sure the key is saved

"Slack API error: not_in_channel"
→ Invite the bot to #scheduleai-daily: /invite @ScheduleAI Digest

"Slack API error: invalid_auth"
→ Your bot token is wrong or expired — regenerate it at api.slack.com

"No digest in Slack after deploy"
→ Check Railway logs — look for [✓] or [✗] lines
→ Make sure you invited the bot to the channel

Digest posts but looks wrong
→ Update BUSINESS_STATE in index.js, push to GitHub, Railway redeploys

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CHANNEL ID REFERENCE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Your #scheduleai-daily channel ID: C0B5N1N714P
Already hardcoded as the default. No changes needed.
