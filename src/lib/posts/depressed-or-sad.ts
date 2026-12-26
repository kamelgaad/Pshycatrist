import type { Post } from "./types";

export const depressedOrSad: Post = {
  slug: "am-i-depressed-or-just-sad",
  title: "Am I depressed, or just sad?",
  description: "How sadness and depression differ, the symptoms, how long an episode lasts, whether it goes away by itself and what helps, with sources.",
  answer: [
    "Sadness usually eases and lets other feelings in. Depression is a low mood, or a loss of interest in things you used to enjoy, for most of the day, nearly every day, for at least two weeks. It comes with other symptoms and gets in the way of daily life. {who-depression}",
    "No article can tell you which one you have. If this has lasted two weeks or more, or it scares you, talk to a doctor or a psychiatrist.",
  ],
  numbers: [
    { value: "322 million", label: "people worldwide had depression in 2023 {who-depression}" },
    { value: "5.2%", label: "of adults have depression: 4.1% of men and 6.2% of women {who-depression}" },
    { value: "2 weeks", label: "is the shortest time a depressive episode lasts, by definition {who-depression}" },
    { value: "3 months", label: "is the typical length of an episode, in a Dutch population study {spijker}" },
    { value: "41% vs 17%", label: "improved by at least half with talking therapy, compared with usual care {cuijpers21}" },
  ],
  urgent: "Thoughts of suicide or of hurting yourself can be part of depression. You don't have to wait for an appointment to get help with them.",
  sections: [
    {
      q: "What is the difference between sadness and depression?",
      a: [
        "Mostly how long it lasts, how much of your life it touches, and whether anything still feels good.",
        {
          head: ["", "Sadness", "Depression"],
          rows: [
            ["How long", "Often eases after a short time {nhs-depression}", "Most of the day, nearly every day, for at least two weeks {who-depression}"],
            ["Enjoyment", "Good moments still get through", "Pleasure and interest fade, even in things you loved {who-depression}"],
            ["Why", "Usually tied to something that happened", "May follow a loss or stress, or come with no obvious reason {nhs-depression}"],
            ["Daily life", "Hard, but it mostly keeps going", "Work, study, home or relationships suffer {who-depression}"],
          ],
        },
        "The line is not always clear, and you don't need to be on the right side of it to ask for help.",
      ],
    },
    {
      q: "What are the symptoms of depression?",
      a: [
        "The two main ones are a low, irritable or empty mood, and losing interest or pleasure in things. {who-depression}",
        "Other symptoms can come with them: {who-depression}",
        [
          "trouble concentrating",
          "a lot of guilt, or feeling worthless",
          "feeling hopeless about the future",
          "thoughts about dying or suicide",
          "sleeping badly",
          "changes in appetite or weight",
          "feeling very tired, with little energy",
        ],
        "Having some of these does not prove you have depression. Thyroid problems, some medicines, alcohol and other conditions can look similar, which is one reason to see a doctor.",
      ],
    },
    {
      q: "Can depression cause physical symptoms?",
      a: [
        "Yes, and for many people that's the part they notice. In a WHO study at 15 clinics in 14 countries, 69% of patients with major depression had come in reporting only physical symptoms. {simon}",
        "The range between clinics was wide, from 45% to 95%. {simon} Tiredness, aches and pains, poor sleep, and a loss of appetite or sex drive can all be part of it. {nhs-depression}",
        "If your body has been complaining for weeks and the tests come back normal, mention your mood too. Your doctor may not think to ask.",
      ],
    },
    {
      q: "Can I be depressed if nothing is wrong in my life?",
      a: [
        "Yes. Depression can start after something hard, such as a loss, but it can also come for no obvious reason. {nhs-depression}",
        "It grows out of a mix of social, psychological and biological factors. {who-depression} A family history makes it more likely. {nhs-depression} Having a good job or a kind family does not rule it out, and it doesn't make you ungrateful.",
      ],
    },
    {
      q: "Can I be depressed and still go to work and laugh?",
      a: [
        "Yes. Depression can be mild, moderate or severe, depending on the symptoms and how much they affect your life. {who-depression}",
        "Some people keep working, answering messages and making jokes, and it costs them everything they have. If you get through the day and then have nothing left, that counts. You may recognise yourself in [Saying you're fine when you're not?](/mind/pretending-to-be-fine)",
      ],
    },
    {
      q: "How long does depression last?",
      a: [
        "Often a few months, though it varies a lot. In a study that followed people in the Netherlands, half had recovered within 3 months, 63% within 6 months and 76% within 12 months. {spijker}",
        "Nearly 20% had not recovered after two years. {spijker} More severe depression was more likely to last, which is a good reason to get help early.",
      ],
    },
    {
      q: "Will depression go away on its own?",
      a: [
        "Sometimes. A review estimated that 23% of adults with untreated depression get better within 3 months, 32% within 6 months and 53% within a year. {whiteford}",
        "Those people probably had milder depression than average, and the authors warn that the figures may not hold for severe depression. {whiteford}",
        "A year is a long time to feel like this. For mild depression, a doctor may suggest waiting a little while keeping an eye on you. {nhs-depression} That is different from waiting alone.",
      ],
    },
    {
      q: "If I get better, will it come back?",
      a: [
        "It may, and often it doesn't. In studies of the general population, about 35% of people had another episode within 15 years. {hardeveld}",
        "Among people treated by specialists, who tend to be more unwell, it was 85% over the same time. {hardeveld} The strongest warning signs were having had several episodes before and still having some symptoms after getting better. {hardeveld} So it's worth treating depression until it has really lifted, and making a plan for spotting it early next time.",
      ],
    },
    {
      q: "Is it grief or depression?",
      a: [
        "Grief can bring deep sadness, poor sleep and tears for a long time, and for most people it is not an illness. It often comes in waves, with memories and warmth in between.",
        "For some it stays stuck. A review of 14 studies estimated that about 9.8% of adults who lost someone to a non-violent death had prolonged grief disorder. {lundorff} The authors ask for caution, because the studies differed a lot. {lundorff}",
        "You can also have both. If many months have passed and you still can't live your days, or you feel worthless or want to die, please talk to someone now.",
      ],
    },
    {
      q: "I feel low after having a baby. Is that depression?",
      a: [
        "It might be, and it's common. Worldwide, more than 10% of women who are pregnant or have just given birth have depression. {who-depression}",
        "Many mothers are tearful for a few days after the birth, and that usually passes. If it lasts two weeks or more, or you feel nothing for the baby, tell your doctor or midwife. It can be treated, and it doesn't make you a bad mother.",
        "Get emergency help if you see or hear things others don't, feel very confused, or have thoughts of harming yourself or the baby. This is rare, and it needs care the same day.",
      ],
    },
    {
      q: "Is feeling depressed a normal part of getting older?",
      a: [
        "No. About 5.4% of adults aged 70 and over have depression, which is close to the 5.2% for all adults. {who-depression} Most older people don't have it.",
        "It can be missed, because tiredness, poor sleep and forgetting things get blamed on age. Someone who has stopped enjoying what they always enjoyed deserves the same attention at 75 as at 25.",
      ],
    },
    {
      q: "Can an online test tell me if I'm depressed?",
      a: [
        "It can tell you whether to talk to someone. It can't diagnose you. Questionnaires such as the PHQ-9 ask how often you've had each symptom in the past two weeks and add up a score.",
        "Grief, illness or a bad month can raise the score, and a low score can miss people who play things down. Take the result with you to a doctor or psychiatrist, as a way to start talking.",
      ],
    },
    {
      q: "Would my doctor notice if I was depressed?",
      a: [
        "Not always, so say it out loud. Pooling 41 studies, family doctors correctly spotted depression in 47.3% of the patients who had it. {mitchell}",
        "Seeing the same person over several months made it more accurate than a single visit. {mitchell} You could start with one sentence: \"I've felt low for a month, and I'm not enjoying anything.\"",
      ],
    },
    {
      q: "What helps with depression?",
      a: [
        "Talking therapy is the first treatment to consider. For moderate or severe depression it can be combined with an antidepressant. For mild depression, medicines are not needed. {who-depression}",
        [
          "Talking therapy: 41% of people improved by at least half, against 17% with usual care. About a third became free of depression. More than half did not improve that much, so it's fine to change course. {cuijpers21}",
          "Movement: across 73 trials, exercise may ease symptoms moderately. The evidence is of low certainty. {clegg}",
          "Early help: therapy also reduced symptoms for up to 12 months in people whose symptoms were below the line for a diagnosis. {harrer}",
          "Small steps: keep some contact with people, keep regular times for meals and sleep, and cut down on alcohol. {who-depression}",
        ],
        "For medicines, read [Do antidepressants work?](/blogs/do-antidepressants-work)",
      ],
    },
    {
      q: "How do I tell someone I think I'm depressed?",
      a: [
        "Keep it short, and say what you want from them. You don't have to explain why you feel this way.",
        [
          "To a friend: \"I haven't been okay for a while. Can you just listen?\"",
          "To a partner: \"It isn't about you. I think I may be depressed, and I want to get help.\"",
          "To a doctor: \"I've had these symptoms for three weeks. Here's a list.\"",
        ],
        "A message counts. If the first person reacts badly, that says something about them and not about you. Try another.",
      ],
    },
    {
      q: "When should I get help?",
      a: [
        "If you've felt this way for two weeks, if it's getting in the way of your life, or if you simply can't carry it alone any more.",
        "Tell them if you have ever had days of very high energy, fast thoughts and little need for sleep. That can point to bipolar disorder {who-depression}, which is treated differently.",
        "Get help today if you're thinking about suicide, hearing or seeing things others don't, or no longer eating or drinking.",
      ],
    },
  ],
  limits: [
    "The recovery figures come from particular groups of people. They describe a crowd and can't predict what will happen to you.",
    "Trials of therapy and exercise can't hide from people which treatment they got, which can make results look better than they are.",
  ],
  mind: "feeling-nothing",
  related: ["do-antidepressants-work", "why-am-i-tired-all-the-time", "when-should-i-see-a-psychiatrist"],
  reviewed: true, written: "2026-12-27",
};
