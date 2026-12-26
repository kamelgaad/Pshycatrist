import type { Post } from "./types";

export const adhd: Post = {
  slug: "do-i-have-adhd-as-an-adult",
  title: "Do I have ADHD as an adult, or do I just struggle to focus?",
  description: "What sets adult ADHD apart from stress, poor sleep or your phone, how common it is, why online tests mislead and how it is assessed.",
  answer: [
    "Trouble focusing is common and has many causes. ADHD is more likely when it goes back to childhood, usually before age 12 {nhs-adhd}, shows up in more than one part of your life, and really costs you something.",
    "About 2.58% of adults worldwide have ADHD that began in childhood. {song} A video or an online quiz can't tell you whether you're one of them. A full assessment can.",
  ],
  numbers: [
    { value: "2.58%", label: "of adults, about 140 million people, had ADHD that began in childhood in 2020 {song}" },
    { value: "6.76%", label: "had ADHD symptoms, whether or not they began in childhood {song}" },
    { value: "52 of 100", label: "popular TikTok videos about ADHD were misleading {yeung}" },
    { value: "About 95%", label: "of young people who first screened positive for late ADHD did not have it after a careful assessment {sibley}" },
    { value: "4 years", label: "later: how much older women were than men when they were diagnosed or treated, in Stockholm {skoglund}" },
  ],
  sections: [
    {
      q: "What are the signs of ADHD in adults?",
      a: [
        "There are two groups of signs. Most people with ADHD have some of both. {nhs-adhd}",
        "Trouble with attention: {nhs-adhd}",
        [
          "being easily distracted, or forgetting things",
          "finding it hard to organise your time",
          "struggling to follow instructions or finish tasks",
          "often losing things such as keys, wallet or phone",
        ],
        "Restlessness and impulsiveness: {nhs-adhd}",
        [
          "feeling restless, or having a lot of energy",
          "talking a lot, or interrupting",
          "deciding quickly without thinking about what follows",
        ],
        "Nearly everyone recognises something in a list like this. What counts is how many, how strong, since when, and what they cost you.",
      ],
    },
    {
      q: "How do I know if it's ADHD or something else?",
      a: [
        "Look at when it started. ADHD begins in childhood, even if nobody noticed. If your focus was fine until last year, something else is more likely.",
        {
          head: ["Possible cause", "A clue"],
          rows: [
            ["ADHD", "It has been there since childhood, in more than one part of life"],
            ["Poor sleep", "Focus is worse after bad nights and better after good ones"],
            ["Anxiety", "Your mind is busy with worries {who-anxiety}"],
            ["Depression", "It came with low mood and loss of interest {who-depression}"],
            ["Burnout", "It's mostly about work, and it came on slowly"],
            ["Alcohol, cannabis or other drugs", "It began or got worse with use"],
          ],
        },
        "These are clues and not a test. ADHD also often comes together with depression, anxiety or addiction {nhs-adhd}, so it can be more than one.",
      ],
    },
    {
      q: "How common is ADHD in adults?",
      a: [
        "Around 2 to 3 in 100 adults. A worldwide review estimated 2.58% for ADHD that began in childhood, or about 140 million adults in 2020. {song}",
        "Surveys in 20 places, run with WHO, found something similar: 2.8% on average, from 3.6% in high-income countries to 1.4% in low- and lower-middle-income countries. {fayyad}",
        "If you count everyone with enough symptoms now, whenever they started, it's 6.76%. {song} That gap is one reason why numbers online disagree.",
      ],
    },
    {
      q: "Can ADHD start in adulthood?",
      a: [
        "It's doubtful. Most of the time, what looks like new ADHD in an adult is something else, or ADHD that nobody saw earlier.",
        "One study followed 239 people without childhood ADHD from about age 10 to 24. About 95% of those who screened positive on a symptom checklist were ruled out after a full assessment. {sibley}",
        "Among those with real difficulties, the most common reason for ruling it out was that the problems appeared only during heavy substance use. {sibley} The study was small, and other researchers still argue that late-starting ADHD exists.",
      ],
    },
    {
      q: "Are online ADHD tests and TikTok videos reliable?",
      a: [
        "Not for a diagnosis. Researchers who checked 100 of the most popular TikTok videos about ADHD judged 52 of them misleading, 27 personal stories and 21 useful. {yeung}",
        "A later study of 125 videos found that 50.4% were misleading. {sieferle} In more than a third of the comments the researchers read, people saw themselves in the behaviour. {sieferle}",
        "Recognising yourself is a fair reason to ask a professional. It isn't an answer yet, because much of what these videos show is part of ordinary life.",
      ],
    },
    {
      q: "Why are women often diagnosed later?",
      a: [
        "One reason may be that women more often have the inattentive kind, which is harder to spot than restlessness. {nhs-adhd}",
        "In a study of 85,330 people with ADHD in Stockholm, women were 23.5 years old on average when they were first diagnosed or given ADHD medicine. Men were 19.6. {skoglund}",
        "The women also had more other mental health conditions, both before and after. {skoglund} If you've been treated for anxiety or depression for years and focus has always been a problem, it's reasonable to ask about ADHD.",
      ],
    },
    {
      q: "I did well at school. Can I still have ADHD?",
      a: [
        "Yes. Good marks don't rule it out. Some people get by on being bright, on last-minute panic, or on a parent who organised everything, and it falls apart when life gets less structured.",
        "Tell the assessor how you got those marks, and what it took. Doing homework at 2 am every night is information.",
      ],
    },
    {
      q: "Can I have ADHD without being hyperactive?",
      a: [
        "Yes. Some people only have signs of the inattentive type. {nhs-adhd} They may look dreamy, forgetful or disorganised, and as children they were often called lazy or told they weren't trying.",
        "In adults, restlessness can also move inside: a mind that won't settle, or feeling unable to relax, in someone who sits quite still.",
      ],
    },
    {
      q: "Does ADHD go away as you get older?",
      a: [
        "For some people it fades. Worldwide, ADHD becomes less common with age. {song} In surveys of 20 populations, 57.0% of people who'd had ADHD as children still had it as adults. {fayyad}",
        "Fewer symptoms can also mean that you found a job and a way of living that fit you. If a promotion, a baby or working from home brings it all back, that's a common moment to ask for help.",
      ],
    },
    {
      q: "Is adult ADHD overdiagnosed?",
      a: [
        "Probably both over- and underdiagnosed, in different people. In the surveys run with WHO, few adults with ADHD had looked for treatment in any country, and those who did mostly went for other conditions. {fayyad}",
        "At the same time, quick checklists catch many people who don't have it. {sibley} A careful assessment protects you from both mistakes: from being missed, and from taking a medicine you don't need.",
      ],
    },
    {
      q: "What happens at an adult ADHD assessment?",
      a: [
        "A specialist such as a psychiatrist asks about your symptoms, whether they began in childhood, how school went, your health and any other mental health problems. {nhs-adhd}",
        "They may want to speak to someone who knows you well. {nhs-adhd} There's no blood test or brain scan that can diagnose it.",
        "It helps to bring:",
        [
          "old school reports, if you have them",
          "examples from work, home, money and relationships",
          "a parent, partner or friend who remembers, if you want",
          "a list of your medicines, and an honest account of alcohol and drugs",
        ],
      ],
    },
    {
      q: "What is the treatment for ADHD in adults?",
      a: [
        "Medicine has the best evidence for the main symptoms in the short term. In a review of 113 trials with 14,887 adults, stimulants and atomoxetine were the only treatments that helped according to both the patients and the clinicians. {ostinelli}",
        "More people dropped out with atomoxetine than with placebo. The medicines didn't clearly improve quality of life, and there is little evidence about long-term use. {ostinelli}",
        "Therapy and skills training helped by some measures and not by others. {ostinelli} Not everyone needs or wants medicine. {nhs-adhd} A specialist has to start it and keep an eye on it. {nhs-adhd}",
      ],
    },
    {
      q: "Should I try a friend's ADHD medicine to see if it works?",
      a: [
        "No. Stimulants can raise your heart rate and blood pressure, and they can be risky with some heart conditions, with bipolar disorder or psychosis, and with other medicines. In many countries it's also illegal.",
        "It wouldn't answer the question either. Stimulants can make people without ADHD feel more alert too.",
      ],
    },
    {
      q: "What can I do now to focus better?",
      a: [
        "Change your surroundings before you blame your willpower. These are safe to try whether or not you have ADHD:",
        [
          "Put your phone in another room for one task.",
          "Make the task smaller until it takes ten minutes.",
          "Write instructions down instead of holding them in your head.",
          "Work next to someone else, in person or on a call.",
          "Move your body. A large review found that exercise gave a small boost to planning and self-control, and more for people with ADHD. {singh}",
          "Fix your sleep first if it's short. Start with [Why can't I sleep at night?](/blogs/why-cant-i-sleep-at-night)",
        ],
      ],
    },
    {
      q: "When should I ask for an assessment?",
      a: [
        "When these problems affect your work, studies or relationships {nhs-adhd}, and you can trace them back to when you were young.",
        "If you can't, still ask for help. The cause may be anxiety, depression or poor sleep, and those can be treated as well.",
      ],
    },
  ],
  limits: [
    "Estimates of adult ADHD depend on the questions asked and on people remembering their childhood.",
    "The Stockholm study covers one region with public healthcare. The age gap may be different where you live.",
    "The TikTok studies judged small samples of videos at one point in time.",
  ],
  mind: "cant-focus",
  related: ["why-cant-i-sleep-at-night", "why-am-i-tired-all-the-time", "when-should-i-see-a-psychiatrist"],
  reviewed: true, written: "2026-12-27",
};
