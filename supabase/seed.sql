insert into leads (full_name, headline, company, linkedin_url, status, score, personalized_message)
values
('Alex Johnson', 'Founder at RevBoost', 'RevBoost', 'https://linkedin.com/in/alex-johnson', 'new', 8, null),
('Priya Sharma', 'Growth Lead at ScaleOps', 'ScaleOps', 'https://linkedin.com/in/priya-sharma', 'replied', 9, null)
on conflict (linkedin_url) do nothing;
