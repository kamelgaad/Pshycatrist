import type { Post } from "./types";

export const tired: Post = {
  slug: "why-am-i-tired-all-the-time",
  title: "Why am I tired all the time? Burnout, depression or something physical?",
  description: "How to tell burnout, depression and physical causes of tiredness apart, which tests to ask about, and what the research says helps.",
  answer: [
    "It can be any of the three, and they overlap. Among people who see a family doctor because they're tired, about 18.5% turn out to have depression, about 4.3% a serious physical illness and about 2.8% anaemia. {stadje}",
    "Burnout is about work that has been too much for too long. {who-burnout} If you've been tired for a few weeks and don't know why, see a doctor before you decide which one it is. {nhs-tired}",
  ],
  numbers: [
    { value: "1 in 5", label: "adults (20.4%) report general fatigue {yoon}" },
    { value: "1 in 10", label: "adults (10.1%) have had fatigue for more than 6 months {yoon}" },
    { value: "18.5%", label: "of people who see a doctor for tiredness have depression {stadje}" },
    { value: "0.6%", label: "of them turn out to have cancer {stadje}" },
    { value: "488 million", label: "people worked 55 hours or more a week in 2016 {pega}" },
  ],
  sections: [
    {
      q: "Is it normal to be tired all the time?",
      a: [
        "It's very common, and that isn't the same as being fine. Pooling 91 studies with 623,624 people, 20.4% of adults reported general fatigue and 10.1% had been tired for more than six months. {yoon}",
        "Women had higher odds of it than men, about 1.4 times. {yoon} Everyone is tired sometimes. Being tired for weeks without knowing why is a reason to ask. {nhs-tired}",
      ],
    },
    {
      q: "How can I tell burnout, depression and illness apart?",
      a: [
        "You can't for certain on your own, but the pattern gives clues.",
        {
          head: ["", "Burnout", "Depression", "A physical cause"],
          rows: [
            ["Where it shows", "At work, or in thoughts about work {who-burnout}", "Everywhere, also on days off", "Everywhere, whatever your mood"],
            ["What it feels like", "Drained, distant or cynical about the job, less effective {who-burnout}", "Low or empty, little pleasure, guilt, hopelessness {who-depression}", "Often with signs in the body, such as breathlessness, thirst or weight loss {nhs-tired}"],
            ["After real rest", "Often a bit better", "Often no better", "Often no better"],
            ["First step", "Change something at work, and talk to someone", "Talk to a doctor or psychiatrist", "See a doctor for a check-up"],
          ],
        },
        "The rows without a source are rules of thumb. Many people have two of these at the same time.",
      ],
    },
    {
      q: "What is burnout?",
      a: [
        "WHO describes it as the result of long-lasting stress at work that hasn't been managed. It has three parts: exhaustion, feeling distant from or cynical about your job, and getting less done. {who-burnout}",
        "It's listed as a problem of working life and not as a medical condition. {who-burnout} That doesn't make it imaginary. It means the cause sits in the work at least as much as in you.",
        "WHO keeps the word for work. {who-burnout} Many people use it for caring for children or parents too. The tiredness is just as real, whatever you call it.",
      ],
    },
    {
      q: "How many people have burnout?",
      a: [
        "Nobody knows, and you should doubt anyone who gives you a neat number. A review of 182 studies of doctors found at least 142 different definitions, and results from 0% to 80.5%. {rotenstein}",
        "What we can count is long hours. In 2016, about 488 million people, or 8.9% of the world's population, worked 55 hours or more a week. WHO and the International Labour Organization estimate that this led to 745,194 deaths from heart disease and stroke that year. {pega}",
      ],
    },
    {
      q: "Is burnout the same as depression?",
      a: [
        "Researchers disagree. One review found a clear link between them but concluded that they are different things. {koutsimani}",
        "Another team, reporting three studies of their own, found that the exhaustion part of burnout and depression overlapped so much that they questioned whether burnout is separate at all. {schonfeld}",
        "For you, the useful point is this. If you've lost interest in things outside work, feel worthless or think about dying, don't file it under burnout. Ask about depression.",
      ],
    },
    {
      q: "Can depression make you physically tired?",
      a: [
        "Yes. Feeling very tired and low in energy is one of its symptoms. {who-depression}",
        "Some people notice nothing else at first. In a WHO study in 14 countries, 69% of patients with major depression came to the doctor with only physical complaints. {simon} You can read more in [Am I depressed, or just sad?](/blogs/am-i-depressed-or-just-sad)",
      ],
    },
    {
      q: "What physical problems cause constant tiredness?",
      a: [
        "Common ones include: {nhs-tired}",
        [
          "Too little sleep, or insomnia.",
          "Sleep apnoea: loud snoring, with gasping or choking at night, and sleepiness by day.",
          "Iron deficiency anaemia: breathlessness, a pounding heart and pale skin.",
          "Diabetes: strong thirst, passing urine often and weight loss.",
          "An overactive thyroid: nervousness, restlessness and weak muscles.",
          "Infections, pregnancy, the menopause, and some medicines and treatments.",
        ],
        "An underactive thyroid and low vitamin B12 can do it too, and doctors often check for them.",
      ],
    },
    {
      q: "Could my tiredness be something serious?",
      a: [
        "It's unlikely, though worth checking. In studies from family doctors, 4.3% of people who came in because of tiredness had a serious physical illness, and 0.6% had cancer. {stadje}",
        "Patients who weren't tired had serious physical illness just as often. {stadje} Depression, on the other hand, was more common in the tired group. {stadje}",
        "See a doctor soon if you're also losing weight without trying, have a fever that won't go, are bleeding, are short of breath, or have found a new lump.",
      ],
    },
    {
      q: "What tests should I ask for?",
      a: [
        "Your doctor may suggest blood tests for anaemia, diabetes and an overactive thyroid. {nhs-tired} What makes sense depends on your story and the examination.",
        "Long lists of tests seldom help if nothing points to a cause. The reviewers suggest looking further only when the history or examination gives a reason, and paying attention to depression and stress. {stadje}",
        "Bring notes: when it began, how you sleep, your periods if you have them, every medicine and supplement, and how much you drink.",
      ],
    },
    {
      q: "Can burnout make you ill?",
      a: [
        "It's linked to illness. A review of studies that followed workers over time found that burnout came before problems such as type 2 diabetes, heart disease, long-lasting tiredness, insomnia and depressive symptoms. {salvagioni}",
        "Studies like these can't prove that burnout was the cause, and some of the results conflicted. {salvagioni}",
      ],
    },
    {
      q: "How do I recover from burnout?",
      a: [
        "Changing the work seems to matter more than changing yourself. Among doctors, changes made by the organisation reduced burnout more than programmes aimed at the person, although the benefits were small overall. {panagioti}",
        "Things that are worth raising with your manager:",
        [
          "Which tasks can stop, not only which can wait.",
          "Hours and shifts, and time when nobody can reach you.",
          "More say over how you do the work.",
          "What a good enough job looks like this month.",
        ],
        "A holiday helps for a while, but if you go back to the same load, the tiredness usually comes back too.",
      ],
    },
    {
      q: "How long does it take to recover from burnout?",
      a: [
        "There is no reliable number. Because researchers don't agree on what counts as burnout {rotenstein}, they can't agree on when it's over either.",
        "Clinicians often talk about months and not weeks for severe burnout. It tends to go in waves, so a bad week after three good ones doesn't mean you're back at the start. What usually decides it is whether the thing that wore you out has changed.",
      ],
    },
    {
      q: "Should I take time off work?",
      a: [
        "It can help if you can't function, can't sleep or are making unsafe mistakes. Talk to your doctor, who can also give you a medical certificate where that's needed.",
        "Use the first days to sleep and do very little. After that, plan the return before you go back: fewer hours at first, fewer tasks, and one person to go to when it gets too much. Time off without any change often ends where it began.",
      ],
    },
    {
      q: "Could it be chronic fatigue syndrome?",
      a: [
        "Possibly, if the exhaustion is extreme, has lasted at least 3 months, makes everyday things very hard, and comes with problems with memory and concentration. {nhs-tired} Doctors call it ME/CFS.",
        "A typical sign is feeling much worse a day or two after doing something small. If that's you, don't push through with exercise. See a doctor who will take it seriously and rule out other causes.",
      ],
    },
    {
      q: "Why am I still tired after a full night's sleep?",
      a: [
        "Your sleep may be broken without you knowing, as in sleep apnoea, or the tiredness may not come from sleep at all. Depression, illness, stress and some medicines can all cause it. {nhs-tired}",
        "Ask someone whether you snore or stop breathing in your sleep. If your nights are the problem, start with [Why can't I sleep at night?](/blogs/why-cant-i-sleep-at-night)",
      ],
    },
    {
      q: "When should I get help for tiredness?",
      a: [
        "See a doctor if you've been tired for a few weeks and don't know why, if it affects your daily life, or if you have other symptoms such as weight loss or a change in mood. {nhs-tired}",
        "If the physical checks are clear, that isn't the end of the search. It's a good moment to talk to a psychiatrist or psychologist.",
      ],
    },
  ],
  limits: [
    "The studies of tired patients come from family doctors, and different studies found quite different figures.",
    "Most burnout research is on doctors, nurses and teachers. It may not fit your job.",
    "There is no agreed test for burnout.",
  ],
  mind: "tired-but-not-from-work",
  related: ["am-i-depressed-or-just-sad", "why-cant-i-sleep-at-night", "when-should-i-see-a-psychiatrist"],
  reviewed: true, written: "2026-12-27",
};
