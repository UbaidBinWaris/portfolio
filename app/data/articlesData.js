// Articles hosted on ubaidbinwaris.com first, then shared elsewhere with a canonical
// URL pointing here. `body` uses a small Markdown subset (see lib/articleBody.js).
// An article with an empty body is a draft: no page, no sitemap entry, no nav link.
export const articles = [
  {
    slug: "aws-services-you-actually-need",
    title: "The AWS Services You Actually Need (And the Ones Draining Your Budget)",
    seoTitle: "The AWS Services Startups Actually Need",
    description:
      "After auditing the AWS bills of 20+ startups, here is where the money leaks and which services a typical SaaS or e-commerce team actually needs.",
    published: "2025-12-08",
    tags: ["AWS", "Cloud cost", "DevOps", "Startups"],
    linkedin:
      "https://www.linkedin.com/pulse/aws-services-you-actually-need-ones-draining-your-budget-bin-waris-xr1rf",
    body: `Over the past year, I’ve audited the AWS bills of 20+ startups, from early-stage SaaS teams to high-traffic e-commerce apps. And almost every single company had one thing in common:

They were overpaying on AWS by 40–60%.

The surprising part? Most of the extra cost wasn’t coming from “big workloads” or “scaling issues.” It was coming from misconfigured services, unused resources, and the wrong choices of AWS tools.

Here’s a clean, practical breakdown of where startups waste the most money, and the services they should be using instead.

### 1. Common AWS Cost Traps That Almost Every Startup Falls Into

AWS makes it extremely easy to spin up infrastructure… and unbelievably easy to forget what you spun up.

Here are the biggest money leaks I saw repeatedly:

**Old EC2 Instances Running in the Background**

Developers test something → forget to shut it down. Some companies had abandoned EC2 instances running for months.

**Unused Elastic IPs**

If an Elastic IP is not attached to a running instance, AWS charges you every hour.

**EBS Volumes From Deleted EC2 Machines**

Deleting an EC2 instance does not delete its storage. These orphaned EBS volumes quietly accumulate cost.

**Oversized RDS Databases**

Teams often select bigger database instances “just to be safe,” even when their real load is 10–20% of capacity.

**No S3 Lifecycle Policies**

Without lifecycle rules, logs and backups sit in S3 forever, multiplying your bill.

**CloudWatch Logs Stored Indefinitely**

CloudWatch is one of the most expensive logging solutions if you don’t manually limit retention.

**Lambda Functions Over-Allocated With Memory**

Many Lambda functions are allocated 512MB–1GB of RAM when they only need 128MB. Lambda pricing scales with memory → unnecessary cost.

Reality: 90% of AWS overspending is caused by lack of cleanup and incorrect resource sizing not real traffic demand.

### 2. S3 vs CloudFront: The Simplest Fix That Saves Tens of Dollars Monthly

Many startups serve images, scripts, and static assets directly from S3. This is one of the most common (and most expensive) mistakes.

Here’s the optimal setup:

### S3 → CloudFront (CDN Layer)

Lower data transfer cost Faster asset delivery Global edge caching Lower latency Dramatically fewer S3 GET requests

Then enable:

GZIP or Brotli compression

Long-term caching headers

Proper cache invalidations

Lifecycle rules for older files

Result: 👉 40–70% cheaper delivery of static content, plus faster page load times.

### 3. Lambda vs ECS vs EC2 Which One Should You Really Use?

Selecting compute services is where most cost mistakes happen. Here’s the simplest decision model based on real-world use cases:

### Lambda (Serverless Functions)

Best for:

Small tasks Event-driven apps Unpredictable traffic

Why:

No server management Scales instantly Cheap when usage is low Perfect for background jobs, queues, and API triggers

Not ideal for heavy CPU tasks or high-frequency workloads.

### ECS Fargate (Container-Based Workloads)

Best for:

Microservices Dockerized applications Teams that want elasticity without managing EC2

Why:

No servers Auto-scaling Consistent cost model

Great middle ground between Lambda and EC2.

### EC2 (Virtual Machines)

Best for:

Long-running compute High, predictable traffic Large monoliths Databases, queues, caching layers

Why:

Cheapest for constant workloads Reserved-instance pricing saves 40–70% Full control of hardware + networking

Misconception: Many teams overuse Lambda because it’s trendy, but EC2 often wins for large consistent workloads.

### 4. The Database Decision Guide: What You Should Actually Use

Databases are usually the second-biggest cost after compute. Most teams pick an overpowered solution without understanding the long-term cost impact.

### RDS (Postgres/MySQL)

Ideal for 90% of SaaS apps Cheaper than Aurora Easy scaling Backups, replicas, monitoring included Great balance of reliability vs cost

### DynamoDB

Serverless Scales to millions of requests Pay only for usage Perfect for microservices, IoT, event-driven apps

Requires good architecture (partition keys matter).

### Aurora (Postgres/MySQL Compatibility)

High-performance distributed database Auto-scaling Designed for massive workloads

Should only be used when you have:

Millions of requests daily Serious concurrency requirements True production-scale traffic

Most startups don’t reach this level and can save hundreds per month by using RDS instead.

### 5. Monitoring Without Breaking the Bank

CloudWatch is user-friendly… but as your logs grow, it becomes surprisingly expensive.

A more cost-effective setup:

**Use CloudWatch Metrics (Free Tier)**

Enough for dashboards + basic monitoring.

**Store Logs in S3 + Loki or OpenSearch**

Much cheaper for long-term retention.

**Visualize using Grafana**

Beautiful dashboards, free option available.

**Alerts via SNS or PagerDuty**

Simple, reliable, easy to automate.

Savings: 👉 25–60% compared to CloudWatch Logs alone.

### 6. IaC (Infrastructure as Code): The Only Real Way to Keep AWS Costs Under Control

Infrastructure as Code ensures that everything deployed is intentional and easy to clean up.

### Best Practices to Save Money Automatically

Enforce EC2 instance types with Terraform modules

Auto-delete unused resources (EBS, snapshots, IPs)

Require mandatory tags (env=prod, owner=team)

Trigger cost alarms using AWS Budgets

Define retention policies for CloudWatch + S3

Use CI/CD to validate infrastructure before deployment

Companies following these practices saved $500–$5,000 per month just by preventing accidental resource usage.

### Final Thoughts

AWS is incredibly powerful, but also incredibly easy to overspend on. The companies that manage cloud costs well do three things differently:

Choose services based on architecture, not hype. Review unused resources every week or automate cleanup. Use Infrastructure as Code to avoid configuration drift.
`,
  },
  {
    slug: "ai-coding-agents-developer-judgment",
    title: "AI Coding Agents Are Making Developers Faster. But Are They Making Developers Better?",
    seoTitle: "AI Coding Agents and Engineering Judgment",
    description:
      "The real question isn't how much code AI can write. It's how much engineering judgment humans can retain.",
    published: "2026-08-19",
    tags: ["AI", "Software engineering", "Developer tools"],
    linkedin:
      "https://www.linkedin.com/pulse/ai-coding-agents-making-developers-faster-better-ubaid-bin-waris-ysltf",
    body: `Software development is going through one of its most significant changes since the introduction of high-level programming languages.

AI coding assistants have evolved from autocomplete tools into systems that can understand repositories, modify multiple files, execute commands, run tests, investigate failures, and increasingly operate with a degree of autonomy.

The conversation has therefore changed.

A few years ago, the question was:

"Can AI write code?"

Today, the more important questions are:

"Can AI make software engineers more productive?"

And even more importantly:

"Does becoming faster at producing code make us better engineers?"

I don't think those two questions have the same answer.

## AI coding is already mainstream

The adoption numbers are difficult to ignore.

Stack Overflow's 2025 Developer Survey reported that 84% of developers are using or planning to use AI tools in their development process, while 51% of professional developers reported using AI tools daily.

AI agents are becoming part of that workflow as well.

Among developers using AI agents, approximately 70% reported that agents reduced the time spent on specific development tasks, while 69% said agents increased productivity.

This is not a future technology anymore.

It is already becoming part of the software development process.

But there is an important second half to the story.

## Faster does not automatically mean better

One of the most interesting findings from the same Stack Overflow survey is the growing gap between AI adoption and AI trust.

While 84% of developers use or plan to use AI tools, 46% said they distrust the accuracy of AI output, compared with 33% who trust it.

Among experienced developers, only 2.6% reported "high trust" in AI output, while 20% reported "high distrust."

That is a fascinating signal.

Experienced developers are not necessarily rejecting AI.

They are using it while remaining skeptical of its output.

And I think that distinction is extremely important.

The experienced engineer doesn't necessarily ask:

> "Can AI write this?"

They ask:

> "How do I know this is correct?"

That is a very different mindset.

## The productivity evidence is complicated

There isn't one universal answer to whether AI makes developers faster.

Some studies show substantial productivity gains.

For example, Microsoft's research on GitHub Copilot reported that developers using Copilot completed a controlled JavaScript HTTP-server task 55.8% faster than the control group.

GitHub's own controlled experiment similarly reported a 55% faster completion time for the Copilot group.

Those results demonstrate something important:

AI can absolutely accelerate certain development tasks.

But then we encounter research pointing in the opposite direction.

## When AI can actually make experienced developers slower

In July 2025, METR published a randomized controlled trial involving experienced open-source developers working on their own repositories.

The initial result was surprising:

Developers using early-2025 AI tools took approximately 19% longer to complete the selected tasks.

That doesn't mean "AI makes developers slower."

It means something much more interesting:

The productivity impact depends heavily on the developer, task, codebase, workflow, and AI system being used.

And METR later updated its research in February 2026.

The organization acknowledged that its newer experiment was affected by significant selection effects because developers increasingly preferred not to work without AI. METR concluded that its newer data provided only weak evidence for the size of the current speedup, while suggesting that developers were probably more accelerated by AI in early 2026 than in early 2025.

This is exactly why simple statements such as:

"AI makes developers 50% faster."

are misleading.

Software engineering is not a benchmark.

Real development involves:

understanding an existing architecture discovering undocumented assumptions dealing with legacy systems debugging security testing reviewing deployment communication maintenance technical debt business requirements

Writing the code is only one part of the job.

## The work is moving upstream

This is where I believe the biggest change is happening.

AI is becoming increasingly capable of implementing solutions.

That means the scarce skill is moving toward:

Problem definition → Architecture → Planning → Context → Verification → Judgment

rather than simply:

Typing → Implementation

Martin Fowler has made a similar observation about the changing nature of abstraction: LLMs are not merely another productivity tool; they introduce a new form of non-deterministic abstraction into programming.

That changes what it means to be a strong engineer.

A developer who knows how to write code but cannot evaluate architecture may become highly productive at producing the wrong system.

A developer who understands architecture, constraints, testing, security and system behavior can use AI as a multiplier.

That's the difference.

## What experienced engineers are actually doing with AI

One perspective I find particularly useful comes from Addy Osmani, an experienced engineering leader and author who has written extensively about AI-assisted software development.

His recommended workflow is not:

Prompt → Code → Ship

Instead, it emphasizes:

Specification → Planning → Context → Implementation → Testing → Review → Ship

He argues for keeping a human in the loop, reviewing AI-generated code, testing it, and treating AI more like a highly capable pair programmer than an autonomous source of truth.

His more recent writing on agentic code review makes the point even more strongly: as coding agents become better at producing code, deciding whether that code should be trusted becomes increasingly important.

I think this is one of the most important ideas for developers entering the AI era.

## AI changes the value of seniority

For a long time, one of the defining differences between junior and senior engineers was implementation speed.

A senior engineer could often:

understand the system faster identify the correct abstraction recognize edge cases predict failure modes write maintainable code review another engineer's work make better architectural decisions

AI changes the economics of implementation.

A junior developer with a powerful coding agent can suddenly generate hundreds of lines of code.

But that doesn't automatically give them senior-level judgment.

In fact, it can create a dangerous situation.

Imagine an AI agent produces 2,000 lines of code in an hour.

If the engineer cannot understand those 2,000 lines, the problem hasn't disappeared.

The problem has become larger.

The bottleneck has moved from:

"How quickly can I write this?"

to:

"How quickly can I understand, validate and safely maintain this?"

## The hidden cost of AI-generated code

There is another issue we shouldn't ignore:

maintenance.

Generating code is cheap.

Maintaining code is expensive.

AI can produce:

unnecessary abstractions duplicated logic incorrect assumptions fragile error handling excessive dependencies security vulnerabilities poor database queries inefficient algorithms code that passes today's tests but creates tomorrow's problems

Stack Overflow's 2025 survey found that 66% of developers were frustrated by AI solutions that were "almost right but not quite," while 45% said debugging AI-generated code can be more time-consuming.

That is a critical distinction.

AI can reduce the cost of creating code while increasing the importance of reviewing and maintaining code.

Those are not necessarily the same productivity outcome.

## AI agents make verification more important, not less

The rise of coding agents makes this even more significant.

An autocomplete assistant waits for you to type.

An agent can increasingly:

inspect the repository understand the task create a plan modify multiple files execute commands run tests inspect errors make additional changes repeat the process

That is incredibly powerful.

But giving an agent more autonomy also increases the potential impact of mistakes.

This means our engineering workflows need stronger safety mechanisms:

### Automated tests

AI should not be trusted simply because it says:

> "Tests passed."

The tests themselves need to be meaningful.

### Code review

Large AI-generated changes should be broken into reviewable units.

### Git

Small commits and clean checkpoints become increasingly valuable when agents can make large changes quickly.

### CI/CD

Automated checks become a feedback mechanism between the developer and the agent.

### Security scanning

AI-generated dependencies, permissions, authentication logic and infrastructure configuration require careful validation.

### Observability

Production systems need logs, metrics and tracing so that failures can be detected rather than guessed.

AI doesn't eliminate engineering discipline.

It increases the value of engineering discipline.

## AI as a multiplier

Google's DORA research provides another useful perspective.

Its 2025 State of AI-assisted Software Development describes AI primarily as an amplifier: it can magnify an organization's existing strengths and weaknesses, with the biggest returns coming from the underlying organizational system rather than simply adopting a tool.

This is perhaps the best way to think about AI.

AI is a multiplier.

If you have:

Good architecture + strong tests + good engineering practices + AI

you can potentially move extremely fast.

But:

Poor architecture + weak tests + unclear requirements + AI

can produce technical debt at machine speed.

AI doesn't automatically fix the engineering process.

It can accelerate whatever process already exists.

## So, are AI coding agents making developers better?

My answer is:

### They can, but only if developers change how they work.

If I use AI simply to avoid learning:

No.

If I blindly copy generated code:

No.

If I stop understanding the systems I build:

Definitely not.

But if I use AI to:

explore unfamiliar technologies investigate bugs generate test cases compare architectural approaches explain unfamiliar code automate repetitive implementation review code identify edge cases prototype ideas learn new APIs investigate documentation automate development workflows

then AI becomes something much more valuable.

It becomes a learning and engineering multiplier.

## My approach: AI should increase my responsibility, not reduce it

Personally, I don't want AI to make me a developer who can produce more code.

I want it to make me a developer who can solve better problems.

My ideal workflow looks something like this:

### 1. Understand the problem

Before asking AI to implement anything, I need to understand what I'm actually trying to solve.

### 2. Define the constraints

Performance.

Security.

Scalability.

Maintainability.

Cost.

User experience.

Infrastructure.

### 3. Plan with AI

I can use AI to challenge assumptions, explore alternatives and identify edge cases.

### 4. Let the agent implement

This is where AI can save enormous amounts of time.

### 5. Test aggressively

Unit tests.

Integration tests.

End-to-end tests.

Manual verification.

Static analysis.

### 6. Review the result

I should be able to explain the code.

If I can't explain it, I shouldn't blindly ship it.

### 7. Learn from the implementation

This is the part I think developers sometimes forget.

Don't just accept the answer.

Ask:

Why did the AI choose this approach?

Would I design it differently?

What are the trade-offs?

What happens at scale?

What happens when this fails?

That is where AI can actually make you a better engineer.

## The future developer may look very different

I don't think the future belongs to developers who refuse to use AI.

I also don't think it belongs to developers who blindly delegate everything to AI.

The strongest engineers will probably sit somewhere in between.

They will understand:

Software engineering + AI systems + system design + verification + domain knowledge

They won't necessarily write every line themselves.

Instead, they will orchestrate increasingly capable systems while remaining accountable for the outcome.

The skill will shift from:

> "I can write this code."

to:

> "I can define the problem, direct the system, evaluate the result and build something reliable."

That is a much higher-level skill.

## The most important developer skill may become judgment

We often talk about AI replacing programmers.

I think that's the wrong framing.

The more interesting possibility is that AI changes what programming work looks like.

Typing becomes cheaper.

Code generation becomes cheaper.

Prototyping becomes cheaper.

Experimentation becomes cheaper.

But:

Good decisions are still expensive.

Knowing what to build.

Knowing what not to build.

Knowing when an abstraction is unnecessary.

Knowing when an architecture will fail.

Knowing when generated code is dangerous.

Knowing when an AI answer is wrong.

Knowing what needs testing.

Knowing what should never be automated.

Those are engineering skills.

And they become more valuable as AI becomes more capable.

## Final thought

AI coding agents are undoubtedly becoming powerful.

They can make developers faster.

They can reduce repetitive work.

They can accelerate experimentation.

They can help us learn.

They can even allow a small team to accomplish things that previously required a much larger engineering organization.

But more code is not the same thing as better software.

And faster development is not automatically better engineering.

The real advantage will come from developers who can combine AI's speed with human judgment.

So perhaps the question isn't:

> "Will AI replace developers?"

Maybe the better question is:

> "What kind of developer will be most valuable when writing code is no longer the hardest part of software development?"

My answer:

The developer who can think.

The developer who can verify.

The developer who understands systems.

The developer who knows when to trust AI, and when not to.

And most importantly:

The developer who uses AI as a force multiplier without outsourcing their engineering judgment to it.

### What do you think?

Are AI coding agents making developers genuinely better engineers?

Or are they primarily making us faster at producing code?

I'd especially like to hear from senior engineers, engineering managers, architects, and developers working with AI agents in production.

Where have you seen the biggest productivity gains?

And where has AI actually created more work?

### References and further reading

- Stack Overflow: [2025 Developer Survey: AI](https://survey.stackoverflow.co/2025/ai)
- METR: [Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)
- METR: [2026 Developer Productivity Experiment Update](https://metr.org/blog/2026-02-24-uplift-update/)
- Microsoft Research: [The Impact of AI on Developer Productivity: Evidence from GitHub Copilot](https://www.microsoft.com/en-us/research/publication/the-impact-of-ai-on-developer-productivity-evidence-from-github-copilot/)
- GitHub: [Quantifying GitHub Copilot's Impact on Developer Productivity](https://github.blog/news-insights/research/research-quantifying-github-copilots-impact-on-developer-productivity-and-happiness/)
- Google Cloud / DORA: [State of AI-assisted Software Development 2025](https://dora.dev/dora-report-2025/)
- Addy Osmani: [My LLM Coding Workflow Going Into 2026](https://addyosmani.com/blog/ai-coding-workflow/)
- Addy Osmani: [Agentic Code Review](https://addyosmani.com/blog/agentic-code-review/)
- Martin Fowler: [Some Thoughts on LLMs and Software Development](https://martinfowler.com/articles/202508-ai-thoughts.html)
- Thoughtworks: [How Much Faster Can Coding Assistants Really Make Software Delivery?](https://www.thoughtworks.com/en-gb/insights/blog/generative-ai/how-faster-coding-assistants-software-delivery)
`,
  },
];

const words = (text) => text.trim().split(/\s+/).filter(Boolean).length;

export const publishedArticles = articles
  .filter((a) => a.body.trim() && a.published)
  .map((a) => ({ ...a, minutes: Math.max(1, Math.round(words(a.body) / 220)) }))
  .sort((a, b) => b.published.localeCompare(a.published));

export const getArticle = (slug) => publishedArticles.find((a) => a.slug === slug);

export const formatDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
