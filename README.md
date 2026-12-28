# Same Sun

Three o'clock in Ethiopia is nine in the morning elsewhere: the Ethiopian clock starts at dawn, not midnight. Same Sun lets two people check that they mean the same moment.

1. Write the time the way you would say it. Same Sun shows every time it could honestly mean, and you pick yours.
2. Send the link. The other person does not see your answer. They drag the sun to where it will be at that moment.
3. If the two moments match, both of you see it in both clocks and both calendars. If not, they see how early or late they would have been.

Works in English and Amharic.

## Run it

Needs Node.js 22.12 or later, Docker, and the current AWS CLI v2.

    npm ci
    aws amplifygen3 local run

Or use any Postgres that has the roles `anon`, `authenticated` and `service_role`: apply `migrations/`, set `DATABASE_URL`, then `npm run dev`.

    npm test        # clock, phrase and calendar tests

## Deploy

    aws amplifygen3 deploy

## How it is built

- Next.js on AWS Amplify, with Amplify's managed Postgres.
- `lib/time.ts` reads phrases in English and Amharic and does the clock and calendar conversion. The calendar is tested against the platform's own Ethiopic calendar for every day from 1950 to 2080.
- `migrations/` holds the rules. The `read_back` function in Postgres decides whether two people agree. The public key can reach neither the tables nor the functions; only the server can, signed with its own AWS role.
- Plans are deleted 30 days after they end, the next time someone makes a plan.
- Built with an AI coding agent using the AWS Amplify skill from the AWS Agent Toolkit, in `.claude/skills/aws-amplify` (Apache-2.0, from `aws/agent-toolkit-for-aws`).

MIT licence.
