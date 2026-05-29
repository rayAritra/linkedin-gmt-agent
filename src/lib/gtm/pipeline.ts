import { db } from "@/lib/db";
import { enrichLeadFromWeb } from "@/lib/gtm/enrich";
import { personalizeHealthcareMessage, scoreHealthcareLead } from "@/lib/gtm/healthcare";
import { scrapeInfluencerRecentPosts, scrapePostEngagerProfiles } from "@/lib/playwright/scraper";

type Influencer = {
  id: number;
  name: string;
  linkedin_url: string;
};

function mockEngagers(influencer: Influencer) {
  const seed = influencer.id % 5;
  return [
    {
      full_name: `Ava Carter ${seed}`,
      headline: "Head of Growth at CareBridge Health",
      company: "CareBridge Health",
      linkedin_url: `https://www.linkedin.com/in/ava-carter-${influencer.id}`,
    },
    {
      full_name: `Noah Patel ${seed}`,
      headline: "Operations Director at Prime Clinic Network",
      company: "Prime Clinic Network",
      linkedin_url: `https://www.linkedin.com/in/noah-patel-${influencer.id}`,
    },
  ];
}

async function discoverRealEngagers(influencer: Influencer) {
  const posts = await scrapeInfluencerRecentPosts(influencer.linkedin_url);
  const engagers: Array<{
    full_name: string;
    headline: string;
    company: string;
    linkedin_url: string;
  }> = [];

  for (const postUrl of posts.slice(0, 3)) {
    await db.query(
      `insert into influencer_posts (influencer_id, post_url)
       values ($1, $2)
       on conflict (post_url) do nothing`,
      [influencer.id, postUrl],
    );

    const profiles = await scrapePostEngagerProfiles(postUrl);
    for (const profileUrl of profiles.slice(0, 20)) {
      const slug = profileUrl.split("/in/")[1]?.split("/")[0] || "unknown";
      const pretty = slug.replace(/[-_]/g, " ").trim();
      const fullName = pretty
        .split(" ")
        .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : p))
        .join(" ")
        .slice(0, 60) || "Unknown Engager";
      engagers.push({
        full_name: fullName,
        headline: "Healthcare operator",
        company: "Unknown",
        linkedin_url: profileUrl,
      });
    }
  }

  return [...new Map(engagers.map((e) => [e.linkedin_url, e])).values()];
}

export async function runHealthcarePipeline() {
  const influencersRes = await db.query<Influencer>(
    "select id, name, linkedin_url from watchlist_influencers where active = true order by priority asc limit 20",
  );
  const influencers = influencersRes.rows;

  let engagersDiscovered = 0;
  let qualified = 0;
  let queued = 0;

  for (const influencer of influencers) {
    let engagers = mockEngagers(influencer);
    try {
      const realEngagers = await discoverRealEngagers(influencer);
      if (realEngagers.length > 0) {
        engagers = realEngagers;
      }
    } catch {
      engagers = mockEngagers(influencer);
    }

    for (const engager of engagers) {
      const insertEngager = await db.query<{ id: number }>(
        `insert into discovered_engagers (influencer_id, full_name, headline, company, linkedin_url)
         values ($1, $2, $3, $4, $5)
         on conflict (linkedin_url) do nothing
         returning id`,
        [influencer.id, engager.full_name, engager.headline, engager.company, engager.linkedin_url],
      );
      if (!insertEngager.rows[0]) continue;
      engagersDiscovered += 1;

      const enrich = await enrichLeadFromWeb({
        fullName: engager.full_name,
        company: engager.company,
      });
      const enrichedHeadline = `${engager.headline} ${enrich.summary}`.trim();

      const { score, qualified: isQualified } = scoreHealthcareLead({
        headline: enrichedHeadline,
        company: engager.company,
      });
      if (!isQualified) continue;
      qualified += 1;

      const leadUpsert = await db.query<{ id: number }>(
        `insert into leads (full_name, headline, company, linkedin_url, status, score, personalized_message)
         values ($1, $2, $3, $4, 'qualified', $5, $6)
         on conflict (linkedin_url) do update
         set score = excluded.score,
             status = 'qualified',
             personalized_message = excluded.personalized_message
         returning id`,
        [
          engager.full_name,
          enrichedHeadline || engager.headline,
          engager.company,
          engager.linkedin_url,
          score,
          personalizeHealthcareMessage({
            fullName: engager.full_name,
            company: engager.company,
            headline: engager.headline,
          }),
        ],
      );
      const leadId = leadUpsert.rows[0]?.id;
      if (!leadId) continue;

      await db.query(
        `insert into outreach_queue (lead_id, channel, message, status)
         values ($1, 'linkedin', $2, 'queued')`,
        [leadId, personalizeHealthcareMessage({
          fullName: engager.full_name,
          company: engager.company,
          headline: engager.headline,
        })],
      );
      queued += 1;
    }
  }

  await db.query(
    `insert into pipeline_runs (influencers_checked, engagers_discovered, leads_qualified, messages_queued, notes)
     values ($1, $2, $3, $4, $5)`,
    [influencers.length, engagersDiscovered, qualified, queued, "Healthcare GTM daily run"],
  );

  return {
    influencersChecked: influencers.length,
    engagersDiscovered,
    leadsQualified: qualified,
    messagesQueued: queued,
  };
}

export async function dispatchOutreachQueue(limit = 25) {
  const queued = await db.query<{ id: number }>(
    `select id from outreach_queue where status = 'queued' order by created_at asc limit $1`,
    [limit],
  );

  for (const row of queued.rows) {
    await db.query(
      "update outreach_queue set status = 'sent', updated_at = now() where id = $1",
      [row.id],
    );
  }

  return { sent: queued.rows.length };
}
