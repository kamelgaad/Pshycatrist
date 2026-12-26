import type { Post } from "./types";

export const cantSleep: Post = {
  slug: "why-cant-i-sleep-at-night",
  title: "Why can't I sleep at night, even when I'm tired?",
  description: "Why your mind races at bedtime, when bad sleep becomes insomnia, how much coffee costs you, and which treatment has the best evidence.",
  answer: [
    "Common causes are stress, anxiety or depression, noise, an uncomfortable room, and caffeine, alcohol or nicotine. {nhs-insomnia} After a while, worrying about sleep can keep you awake too.",
    "If it has gone on for 3 months or longer, it's called long-term insomnia. {nhs-insomnia} The treatment with the best evidence is a short course of therapy made for sleep, called CBT-I. It helped people fall asleep about 19 minutes faster on average. {trauer}",
  ],
  numbers: [
    { value: "852 million", label: "adults worldwide are estimated to have insomnia, or 16.2% {benjafield}" },
    { value: "415 million", label: "have severe insomnia, or 7.9% {benjafield}" },
    { value: "19 minutes", label: "faster to fall asleep, on average, after CBT-I {trauer}" },
    { value: "45 minutes", label: "less sleep a night, on average, after caffeine {gardiner}" },
    { value: "7 to 9 hours", label: "is what most adults need {nhs-insomnia}" },
  ],
  sections: [
    {
      q: "How many people have trouble sleeping?",
      a: [
        "About 852 million adults, or 16.2% of adults worldwide, are estimated to have insomnia. For 415 million of them it's severe. {benjafield}",
        "It's more common in women than in men at every age. {benjafield} Only 31 countries and territories had good figures of their own, so the rest is estimated from other places. {benjafield}",
      ],
    },
    {
      q: "Why does my mind race when I go to bed?",
      a: [
        "Bedtime is often the first quiet moment of the day, so everything you've put off thinking about arrives at once.",
        "Unfinished tasks seem to matter. In a sleep lab, 57 healthy young adults spent five minutes writing before bed. Those who wrote a to-do list for the next few days fell asleep faster than those who wrote about what they had already done, and the more specific the list, the faster they slept. {scullin}",
        "It's one small study of people who slept well, so treat it as something cheap to try.",
      ],
    },
    {
      q: "Do the things I worry about at night come true?",
      a: [
        "Mostly not, at least for people who worry a lot. In a study of 29 people with generalised anxiety disorder, 91.4% of the worries they wrote down did not come true. {lafreniere}",
        "The people who saw more of their worries turn out false also improved more in treatment. {lafreniere} You can test this yourself. Write a worry down with a date, and check it later.",
      ],
    },
    {
      q: "How many hours of sleep do I need?",
      a: [
        "Most adults need 7 to 9 hours, but it differs from person to person. {nhs-insomnia}",
        "If you're constantly tired during the day, you're probably not getting enough. {nhs-insomnia} If you sleep less than others and feel fine, you may simply need less.",
        "Sleep changes with age as well. In a review of sleep measurements in healthy people, adults slept less in total and spent more time awake at night as they got older. {ohayon}",
      ],
    },
    {
      q: "When is it insomnia?",
      a: [
        "When you regularly find it hard to fall asleep, wake several times, lie awake or wake too early, and feel tired or irritable the next day. {nhs-insomnia}",
        "Under 3 months, it's called short-term. At 3 months or longer, it's long-term. {nhs-insomnia} A few bad nights before an exam or after an argument are not insomnia, and they usually pass.",
      ],
    },
    {
      q: "What is the best treatment for insomnia?",
      a: [
        "CBT-I, which stands for cognitive behavioural therapy for insomnia. In a review of 20 trials, people fell asleep about 19 minutes faster and spent 26 minutes less awake during the night. {trauer}",
        "They didn't sleep much longer in total: about 8 minutes, which could be down to chance. {trauer} What changes is that the time in bed is spent asleep instead of waiting.",
        "A later review of 241 trials looked at which parts of it work: {furukawa}",
        [
          "Changing the thoughts that keep you alert, such as \"I'll be useless tomorrow\".",
          "Getting up when you can't sleep, and going back to bed only when you're sleepy.",
          "Limiting time in bed to about the time you really sleep, then slowly adding more. Do this with a professional, above all if you have bipolar disorder or epilepsy, or you drive for work.",
          "Learning to let thoughts come and go without wrestling with them.",
        ],
      ],
    },
    {
      q: "Does sleep hygiene work?",
      a: [
        "It's sensible, but it's rarely enough by itself. In that review of 241 trials, teaching sleep hygiene added almost nothing, and relaxation exercises might even have got in the way. {furukawa}",
        "So if you've bought the blackout curtains, put your phone away and still can't sleep, you haven't failed. You probably need the parts of CBT-I that change your timing and your thoughts.",
      ],
    },
    {
      q: "Can I do CBT-I online?",
      a: [
        "Yes. In a review of 11 trials with 1,460 people, online CBT-I improved sleep, with results similar to those found for face-to-face CBT-I. {zachariae}",
        "Having a person to support you helped. {zachariae} The larger, later review found that sessions in person with a therapist worked best. {furukawa} Online is a good choice if that's what you can get.",
      ],
    },
    {
      q: "How long before bed should I stop drinking coffee?",
      a: [
        "Nearly nine hours. A review of 24 studies worked out that a cup of coffee with about 107 mg of caffeine should be finished at least 8.8 hours before bed to protect your sleep. {gardiner}",
        "On average, caffeine cost people 45 minutes of sleep and made them take 9 minutes longer to fall asleep. {gardiner} If you sleep at 11 pm, that means your last cup is at about 2 pm. Tea, cola and energy drinks count too.",
      ],
    },
    {
      q: "Does alcohol help me sleep?",
      a: [
        "It may make you drowsy, but alcohol is one of the common causes of insomnia. {nhs-insomnia} Many people fall asleep faster after a drink, then wake in the early hours.",
        "If you need a drink to sleep, tell a doctor. If you drink heavily every day, don't stop all at once without medical advice, because withdrawal can be dangerous.",
      ],
    },
    {
      q: "Should I take sleeping pills?",
      a: [
        "Only with a doctor, and usually only for a short time. They can have serious side effects and you can become dependent on them, so in the UK they are now rarely prescribed, and then for a few days or weeks at most. {nhs-insomnia}",
        "Remedies from a pharmacy may help for a week or two, but they don't cure insomnia. {nhs-insomnia} If you already take sleeping pills every night, ask your doctor how to come off them safely. Don't stop suddenly.",
      ],
    },
    {
      q: "Can bad sleep cause depression or anxiety?",
      a: [
        "It's linked to both. In studies that followed people over time, those with insomnia had 2.83 times the odds of later having depression, and 3.23 times the odds of an anxiety disorder. {hertenstein}",
        "That doesn't prove that one causes the other. Poor sleep can also be an early sign of something that is already starting. Either way, it's worth treating your sleep and not just putting up with it.",
      ],
    },
    {
      q: "Why do I wake up at 3 am and can't get back to sleep?",
      a: [
        "Waking in the night is normal, and most people forget it by morning. It becomes a problem when you wake fully and begin to think.",
        "Alcohol, a full bladder, pain, a warm room and stress can all do it. Waking much too early, with a low mood that is worst in the morning, can also be a sign of depression.",
        "Try not to work out how many hours are left. If you're still awake after what feels like twenty minutes, get up, do something dull in dim light, and go back when you're sleepy.",
      ],
    },
    {
      q: "Is my phone keeping me awake?",
      a: [
        "It may be. The NHS suggests not using screens right before bed, because the blue light makes you more alert. {nhs-insomnia}",
        "What you do on it probably matters too. A work email or an argument in the comments wakes you up more than a dull video. If you use your phone as an alarm, put it where you have to stand up to reach it.",
      ],
    },
    {
      q: "Should I nap or sleep in after a bad night?",
      a: [
        "If you have insomnia, better not. The NHS advises against napping in the day and against sleeping in after a bad night. {nhs-insomnia}",
        "Both use up some of the sleepiness you need the next evening. It's different if you must drive or use machines: then a nap is safer than pushing on, and not driving is safer still.",
      ],
    },
    {
      q: "What can I do tonight?",
      a: [
        "Pick one or two of these. Doing all of them at once turns sleep into another job.",
        [
          "An hour or two before bed, write tomorrow's list. Make it specific.",
          "Go to bed when you're sleepy, not when the clock says so. {nhs-insomnia}",
          "If you're wide awake and frustrated, get up. Do something quiet in dim light, and go back when you feel sleepy.",
          "Turn the clock away.",
          "Get up at your usual time tomorrow, even after a bad night. {nhs-insomnia}",
        ],
      ],
    },
    {
      q: "When should I see a doctor about my sleep?",
      a: [
        "If better habits haven't helped, if it has gone on for months, or if it's making daily life hard. {nhs-insomnia}",
        [
          "Go sooner if you snore loudly and wake up gasping or choking. That can be sleep apnoea. {nhs-tired}",
          "Go sooner if you've hardly slept for days and feel full of energy, with fast thoughts. That can be a sign of mania. {who-bipolar}",
          "Don't drive when you feel sleepy. {nhs-insomnia}",
        ],
      ],
    },
  ],
  limits: [
    "The CBT-I results are averages. Some people gain a lot and some gain nothing.",
    "Most of the people in those trials had insomnia without other sleep or mental health conditions, so results may differ if you have one.",
    "The studies linking insomnia with depression show that they go together. They can't say how much one causes the other.",
  ],
  mind: "cant-switch-off-at-night",
  related: ["why-am-i-tired-all-the-time", "am-i-depressed-or-just-sad", "does-online-therapy-work"],
  reviewed: true, written: "2026-12-27",
};
