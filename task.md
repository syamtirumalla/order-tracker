# Globeia engineering internship: take-home task

You'll build a small order-tracking app and make one product decision of your own. Plan for 5–6 hours in total, spread over a few days.

This task is for 4th-year students applying for our full-stack / software engineering internship. Interns who perform well may be offered a full-time role.

- **Deadline:** [date and time, IST]
- **Submit here:** submission form
- **Questions:** sourabh@globeia.com Asking a good question never counts against you.

The company and data below are invented. We won't use your code in our products, and you're free to keep it in your portfolio.

## The scenario

PaperTrail helps people get official documents, such as police certificates, for jobs and visas abroad. Its operations team tracks every order in a spreadsheet. Late orders get noticed too late, and customers keep writing in to ask where their order is.

Each service has a target, counted in working days (Monday to Friday, ignore public holidays). Day 1 is the first working day after the order is received.

| Service | Target (working days) |
| --- | --- |
| Police certificate (`POLICE_CERT`) | 10 |
| Apostille (`APOSTILLE`) | 7 |
| Fingerprinting (`FINGERPRINT`) | 3 |

An order moves through five stages, one step at a time:

1. Received
2. Documents checked
3. Submitted
4. Issued
5. Delivered

An order can go **On hold** from any stage except Delivered, and a reason is required. When the hold ends, the order returns to the stage it left.

## Part 1: Build the core app (about 3.5 hours)

1. **Load the sample data** at the end of this page into a database.
2. **Order list for the operations team.** Show each order's stage and due date, and whether it is late or at risk. Let the team filter by stage and by late or at risk.
    - Late: the due date has passed and the order isn't delivered.
    - At risk: the order is due today or within the next 2 working days.
3. **Move an order** to its next stage, put it on hold or take it off hold. The server must reject moves that break the rules, even if someone calls the API directly.
4. **Order history.** Record each change made in your app: what changed, when and who did it. A typed name is enough; you don't need to build a login.
5. **Customer status page.** A customer enters their order reference and email and sees where the order stands, in words they'd understand. Think about what a customer shouldn't see.
6. **A few automated tests** for the rules you think are most likely to break.

Treat **Monday 11 January 2027** as today, so everyone's results can be compared. Make this date easy to change in one place.

The sample data is as untidy as real data, and we've left some rules open on purpose. When something is unclear, make a sensible choice and write it down.

## Part 2: Solve an open problem (about 1 hour)

The operations lead tells you:

> "I start at 9 am with 40 open orders and time to work on 10. Which 10 should I pick?"

Build the smallest thing in your app that helps her answer this. There is no single right answer. In your README, explain in up to 200 words:

- how your solution picks the orders, and why
- one case where it would pick badly
- what you'd ask her before building more

## Tools

Use TypeScript, with React or Next.js for the pages and a relational database (PostgreSQL or SQLite). The rest is your choice.

**Use at least one tool you've never used before.** We work with NestJS, Prisma, Redis and BullMQ, so one of those is a good pick, but any tool that fits the task counts. If you've never used TypeScript or React, that counts too.

**You can use AI tools** such as Claude, ChatGPT or Cursor. You're responsible for everything you submit, and if you're shortlisted we'll ask you to explain and change your code on a call.

## What to submit (about 1 hour)

1. **A GitHub repository link.** Commit as you go; we like to see how the work developed. A hosted version is welcome.
2. **A README** that covers:
    - how to run the app and its tests, in three commands or fewer after cloning
    - the choices you made where the rules or data were unclear
    - your Part 2 explanation
    - the tool that was new to you, how you learned it, and one thing that confused you
    - how you used AI: what it did, what you checked, and one thing it got wrong or you changed
    - what is unfinished, what you'd do next, and roughly how long you spent
3. **A video of 3–5 minutes** showing the app and the one piece of code you're proudest of. A plain screen recording is fine.

## How we assess it

| Area | Weight | What we look for |
| --- | --- | --- |
| Problem solving and product thinking | 30% | Sensible choices where things are unclear, and a useful answer to Part 2 |
| Working code and code quality | 30% | It runs, follows the rules, and is easy to read and change |
| Learning something new | 20% | You used a new tool with understanding |
| Communication and ownership | 20% | A clear README and video, and honesty about gaps |

Visual polish isn't scored, as long as the app is easy to use.

If you're shortlisted, we'll invite you to a 30-minute call. You'll walk us through your work and make a small change to it live.

## Sample data

See `orders.json`.
