import type { Post } from "./types";

export const antidepressants: Post = {
  slug: "do-antidepressants-work",
  title: "Do antidepressants work, and are they addictive?",
  description: "What trials say about how well antidepressants work, how long they take, side effects, withdrawal and how to stop safely, with sources.",
  answer: [
    "They work better than a dummy pill for adults with moderate to severe depression, but not for everyone. A very large review pooled 522 trials with 116,477 people, and all 21 medicines it looked at beat placebo. {cipriani}",
    "They don't cause the craving or the need for ever bigger doses that people usually mean by addiction. Your body does get used to them, though, so stopping can cause withdrawal symptoms. Never stop suddenly or without talking to your doctor. {nhs-antidepressants}",
  ],
  numbers: [
    { value: "21 of 21", label: "antidepressants worked better than placebo for adults with major depression {cipriani}" },
    { value: "Up to 8 weeks", label: "for an antidepressant to work fully {nhs-antidepressants}" },
    { value: "31% vs 17%", label: "had symptoms after stopping an antidepressant, compared with stopping a placebo {henssler}" },
    { value: "18% vs 41%", label: "relapsed when they stayed on an antidepressant, compared with changing to placebo {geddes}" },
  ],
  urgent: "If you've started or changed an antidepressant and have thoughts of suicide or of hurting yourself, contact your doctor straight away, or emergency services if you're in danger.",
  sections: [
    {
      q: "Do antidepressants really work?",
      a: [
        "Yes, for many people, and the average benefit is modest. In that review of 522 trials, all 21 antidepressants were more likely than placebo to cut symptoms by at least half over about 8 weeks. {cipriani}",
        "The odds of that were between 1.37 and 2.13 times higher than with placebo, depending on the medicine. {cipriani} The reviewers rated the certainty of the evidence from moderate to very low. {cipriani}",
        "Averages hide a lot. Some people feel much better, some feel a little better, and some feel nothing except side effects. Nobody can tell you in advance which you'll be.",
      ],
    },
    {
      q: "Do I need an antidepressant?",
      a: [
        "Not always. WHO says antidepressants are not needed for mild depression. For moderate and severe depression they can be combined with talking therapy. {who-depression}",
        "It's a decision to make with your doctor. Things that matter are how bad it is, what has helped before, other illnesses and medicines, pregnancy, and what you want.",
      ],
    },
    {
      q: "Is therapy or medicine better for depression?",
      a: [
        "They work about equally well, and together they work better. In a review of 101 studies with 11,910 people, mostly with moderate to severe depression, people were about 25% more likely to improve with both than with medicine alone, and 27% more likely than with therapy alone. {cuijpers20}",
        "There was no clear difference between therapy alone and medicine alone. {cuijpers20} People were less likely to stick with medicine alone than with the other two. {cuijpers20}",
      ],
    },
    {
      q: "How long do antidepressants take to work?",
      a: [
        "Usually 1 to 2 weeks to start, and up to 8 weeks to work fully. {nhs-antidepressants}",
        "Some change can come early. A review of 28 trials found that people taking SSRIs, the most used type, had begun to improve more than those on placebo by the end of the first week, and that the improvement went on for at least 6 weeks. {taylor}",
        "Side effects often come before the benefit. That's a hard stretch, and it's when many people give up. Call your doctor in that time instead of deciding alone.",
      ],
    },
    {
      q: "Are antidepressants addictive?",
      a: [
        "Not in the way that alcohol, nicotine or opioids are. People don't usually crave them or need more and more to get the same effect.",
        "But the body adapts, and coming off can be uncomfortable. If someone told you \"they're not addictive\" and you then had withdrawal symptoms, you didn't imagine it. Both things are true.",
      ],
    },
    {
      q: "What are antidepressant withdrawal symptoms?",
      a: [
        "They can include: {nhs-antidepressants}",
        [
          "dizziness, headaches, feeling sick or sweating",
          "trouble sleeping, or strange dreams",
          "feeling anxious, tearful, irritable or low",
          "a feeling like small electric shocks in the head",
        ],
        "They usually begin within a few days and last a few weeks. For some people they are severe, or go on for months or longer. {nhs-antidepressants}",
        "Some feel like the depression coming back. {nhs-antidepressants} Symptoms that start within days, and feel new to you, point more to withdrawal. Your doctor can help you tell.",
      ],
    },
    {
      q: "How many people get withdrawal symptoms?",
      a: [
        "Experts give different answers. A review of 79 studies found symptoms in 31% of people who stopped an antidepressant, and in 17% of people who stopped a placebo. {henssler}",
        "The authors conclude that the medicine itself is to blame in about 15%, or one in six to seven people. Severe symptoms happened in about 2.8%. {henssler}",
        "The NHS puts it more strongly, and says most people will get some symptoms while they come off. {nhs-antidepressants} Longer use and higher doses may make it more likely to be difficult. {nhs-antidepressants}",
      ],
    },
    {
      q: "How do I stop taking antidepressants safely?",
      a: [
        "Slowly, and with your doctor. You agree on a plan to lower the dose step by step, usually over several weeks or months. {nhs-antidepressants}",
        [
          "Choose a calm time, if you can.",
          "Tell someone close to you, so they can notice changes.",
          "Keep a short diary of doses and symptoms.",
          "If it gets too hard, call your doctor. You may need smaller steps, or to go back to the last dose for a while. {nhs-antidepressants}",
        ],
        "Missing doses for a few days counts as stopping. Refill in time, and pack enough when you travel.",
      ],
    },
    {
      q: "How long should I stay on antidepressants?",
      a: [
        "Usually for at least 6 months after you feel better. {nhs-antidepressants} Some people who have had several episodes take them for longer.",
        "Staying on them lowers the risk of relapse. Across 31 trials, 18% of people who continued had a relapse, against 41% of those switched to placebo. {geddes}",
        "In a newer trial in the UK, 478 people on long-term treatment who felt well enough to think about stopping were followed for a year. Of those who stayed on, 39% relapsed. Of those who stopped, it was 56%. {lewis} Looked at the other way, 44% of those who stopped did not relapse in that year.",
      ],
    },
    {
      q: "Which antidepressant works best?",
      a: [
        "There's no single best one. The different types generally work about as well as each other, and the bigger differences are in side effects and in who can take them. {nhs-antidepressants}",
        "SSRIs usually come first, because their side effects are easier to manage and they're less likely to cause serious harm in an overdose. {nhs-antidepressants} What worked for you before, or for a close relative, can also help your doctor choose.",
      ],
    },
    {
      q: "What if the first antidepressant doesn't work?",
      a: [
        "That's common, and it doesn't mean that nothing will. Your doctor may raise the dose, change the medicine, add talking therapy or look at the diagnosis again.",
        "Before changing, they'll want to know whether you took it every day and for long enough, since it can take up to 8 weeks to work fully. {nhs-antidepressants} In trials, adding therapy to medicine also helped people whose depression hadn't responded to earlier treatment. {cuijpers20}",
      ],
    },
    {
      q: "Can I drink alcohol while taking antidepressants?",
      a: [
        "It's better not to. Alcohol can make your symptoms worse, or make you sleepy or dizzy. {nhs-antidepressants} With some antidepressants the mix is riskier than with others, so ask your doctor or pharmacist about yours.",
        "Don't skip your medicine so that you can drink. If cutting down is hard, say so. It's part of the same problem, and they can help with it.",
      ],
    },
    {
      q: "What are the side effects of antidepressants?",
      a: [
        "They depend on the medicine and the person. Common ones include feeling sick, an upset stomach, poor sleep or drowsiness, dizziness, sweating, and feeling agitated or emotionally numb. {nhs-antidepressants}",
        "Many ease after a couple of weeks, but some carry on. {nhs-antidepressants}",
        "Tell your doctor about them. A lower dose or a different medicine may suit you better. Read the leaflet too, since some side effects are rare but serious.",
      ],
    },
    {
      q: "Do antidepressants affect your sex life?",
      a: [
        "They can, and it's under-reported because it's awkward to say. In a review of studies that asked directly, problems with desire, arousal or orgasm affected from 25.8% to 80.3% of people, depending on the medicine. {serretti}",
        "Some antidepressants, including bupropion and mirtazapine, showed no clear difference from placebo. {serretti} For some people the problems continue after they stop. {nhs-antidepressants}",
        "Your doctor has heard this many times. It's a good reason to ask about other options.",
      ],
    },
    {
      q: "Do antidepressants increase the risk of suicide?",
      a: [
        "It depends on age. In 372 trials with 99,231 adults, suicidal behaviour was more likely on antidepressants than on placebo in people under 25, was about the same from 25 to 64, and was less likely from 65. {stone}",
        "It isn't common, but the risk of suicidal thoughts can be higher at the start, mostly in people aged 24 or under and in those who have had such thoughts before. {nhs-antidepressants} That's why your doctor should see you often in the first weeks.",
        "Untreated depression carries a risk of suicide too. Don't stop your medicine because of this section. Talk to your doctor today if you're worried.",
      ],
    },
    {
      q: "Is depression caused by low serotonin?",
      a: [
        "Probably not in any simple way. A broad review of the research found no consistent evidence that depression is caused by low serotonin. {moncrieff}",
        "That says something about the old explanation. It doesn't show that the medicines don't work, which is tested by comparing them with placebo. We know more about whether they help than about how.",
      ],
    },
    {
      q: "Will antidepressants change my personality?",
      a: [
        "They shouldn't make you a different person. Many people say they feel more like themselves once the depression lifts.",
        "Some do feel flat or emotionally numb. {nhs-antidepressants} If you can't cry or can't enjoy things on a medicine, say so. It may be the dose, the medicine or depression that hasn't lifted yet.",
      ],
    },
    {
      q: "What should I tell my doctor before starting?",
      a: [
        "Everything on this list, even if nobody asks:",
        [
          "any time in your life with very high energy, little sleep and racing thoughts, because an antidepressant alone can trigger mania in people with bipolar disorder",
          "thoughts of suicide, now or in the past",
          "other medicines, including painkillers and St John's wort {nhs-antidepressants}",
          "alcohol and drugs {nhs-antidepressants}",
          "pregnancy, breastfeeding or plans to have a baby {nhs-antidepressants}",
          "heart, liver, kidney or bleeding problems, epilepsy or glaucoma",
        ],
      ],
    },
  ],
  limits: [
    "Most trials last only about 8 weeks. In the review of 522 trials, 78% were paid for by drug companies. {cipriani}",
    "In trials where people switch to placebo, some of the \"relapses\" may be withdrawal symptoms. That can make staying on the medicine look better than it is.",
    "These figures are for adults. Antidepressants are used differently, and much more carefully, in children and teenagers.",
  ],
  mind: "feeling-nothing",
  related: ["am-i-depressed-or-just-sad", "when-should-i-see-a-psychiatrist", "does-online-therapy-work"],
  reviewed: true, written: "2026-12-27",
};
