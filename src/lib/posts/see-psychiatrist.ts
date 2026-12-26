import type { Post } from "./types";

export const seePsychiatrist: Post = {
  slug: "when-should-i-see-a-psychiatrist",
  title: "When should I see a psychiatrist, and what happens in the first session?",
  description: "Signs it's time to go, psychiatrist or psychologist, what they ask, whether you'll be given medicine, and how long most people wait.",
  answer: [
    "See one when how you feel has lasted for weeks, gets in the way of your life, or frightens you. You don't need to be in crisis, and you don't need to know what's wrong.",
    "A psychiatrist is a medical doctor who specialises in mental health. They can look at both the mental and the physical side, make a diagnosis, offer talking therapy and prescribe medicine. {apa} The first session is mostly questions and your answers.",
  ],
  numbers: [
    { value: "1 to 14 years", label: "is the typical delay before people with a mood disorder first get help, depending on the country {wang}" },
    { value: "3 to 30 years", label: "is the typical delay for anxiety disorders {wang}" },
    { value: "63.8%", label: "of people who saw that they needed care wanted to handle it alone {andrade}" },
    { value: "13", label: "mental health workers for every 100,000 people worldwide {who-services}" },
  ],
  urgent: "If you might act on thoughts of suicide or of hurting someone, don't wait for an appointment.",
  sections: [
    {
      q: "What are the signs that I should see a psychiatrist?",
      a: [
        "Any one of these is enough:",
        [
          "You've felt low, anxious or empty for two weeks or more, and it isn't lifting.",
          "You can't work, study, sleep, eat or be with people as you used to.",
          "You have panic attacks, or your life is shrinking because you avoid things.",
          "You drink or take something to get through the day.",
          "You've tried therapy or your family doctor, and it hasn't been enough.",
          "You already take a medicine for your mental health and have questions about it.",
          "Your moods swing from very high energy with little sleep to very low.",
          "People who love you are worried.",
        ],
        "If none fits, but you keep wondering whether to go, that's a good enough reason to ask once.",
      ],
    },
    {
      q: "When is it an emergency?",
      a: [
        "Get help now, and not at your next appointment, if you might harm yourself or someone else, or can't keep yourself safe.",
        "Also get medical help straight away for psychosis, which means losing some contact with reality. Signs include hearing or seeing things others don't, holding beliefs nobody else shares, and thoughts and speech that become confused. {nhs-psychosis} Early treatment can work better. {nhs-psychosis}",
      ],
    },
    {
      q: "What is the difference between a psychiatrist and a psychologist?",
      a: [
        "A psychiatrist is a medical doctor and can prescribe medicine. A psychologist has advanced training in psychology and treats people with talking therapy. {apa}",
        {
          head: ["", "Psychiatrist", "Psychologist"],
          rows: [
            ["Training", "Medical school, then several years of psychiatry {apa}", "An advanced degree in psychology {apa}"],
            ["Can diagnose", "Yes {apa}", "Yes, in the United States {apa}"],
            ["Talking therapy", "Yes, though how much varies {apa}", "Yes, usually the main part of the work {apa}"],
            ["Medicine", "Yes {apa}", "In most places, no"],
            ["Medical tests", "Can order them {apa}", "No. Some do psychological testing {apa}"],
          ],
        },
        "This describes the United States. Titles, training and rules differ from country to country.",
      ],
    },
    {
      q: "Should I see a psychiatrist or a psychologist first?",
      a: [
        "Either is a good start, and many people see both. A psychiatrist makes more sense first if your symptoms are severe, if you may need medicine, if you have physical illnesses too, or if nobody is sure what's going on.",
        "A psychologist may be a better first step if you mainly want therapy for something specific. For depression, therapy and medicine together work better than either one alone. {cuijpers20}",
      ],
    },
    {
      q: "What happens in the first session with a psychiatrist?",
      a: [
        "You talk, and they ask questions to understand what's happening and what you want. You usually won't be asked to tell your whole life story.",
        "They may ask about:",
        [
          "what brought you, when it began and what makes it better or worse",
          "sleep, appetite, energy, concentration and mood",
          "worries, fears, and anything odd you've noticed",
          "alcohol, drugs, medicines and physical health",
          "family, work, money, and who is there for you",
          "mental health problems in your family",
          "whether you've had thoughts of hurting yourself",
        ],
        "They ask everyone the last one. Answering yes doesn't get you into trouble. It lets them help you properly.",
        "At the end, they should tell you what they think, what they aren't sure of and what you could do next. Sometimes a diagnosis takes more than one session.",
      ],
    },
    {
      q: "How should I prepare for my first appointment?",
      a: [
        "Ten minutes and a sheet of paper are enough. Write down:",
        [
          "the main problem in one sentence, and when it began",
          "two or three examples from the past month",
          "what you've already tried, and whether it helped",
          "every medicine and supplement you take, with the dose",
          "allergies, illnesses and recent test results",
          "the one question you don't want to leave without asking",
        ],
        "If you have nothing written down, go anyway. The preparation is for your comfort, and nobody will mark it.",
      ],
    },
    {
      q: "Do I need a referral to see a psychiatrist?",
      a: [
        "That depends on the country and on who pays. In some places you can book directly. In others, the public health service or your insurance asks for a letter from a family doctor first.",
        "It's still worth telling your family doctor, if you have one. Physical illnesses and medicines can affect your mood, and it helps when the people who treat you know about each other.",
      ],
    },
    {
      q: "What should I say if I don't know where to start?",
      a: [
        "Say that. \"I don't know where to start\" is one of the most common first lines, and they'll take it from there.",
        "If you'd like something ready, finish one of these before you go:",
        [
          "\"I decided to come because...\"",
          "\"The thing I haven't told anyone is...\"",
          "\"If this worked, my days would...\"",
        ],
        "You can read it from your phone. You can also say \"I'm not ready to talk about that yet\".",
      ],
    },
    {
      q: "Will I be sent to hospital if I say I have suicidal thoughts?",
      a: [
        "Usually not. Many people have such thoughts, and talking about them is part of ordinary care. The psychiatrist will ask how strong they are, whether you have a plan and what keeps you safe, and will make a safety plan with you.",
        "Hospital is for times when you can't be kept safe any other way. The rules differ between countries. If this fear is what keeps you from going, say that first, and ask how it works.",
      ],
    },
    {
      q: "Will a psychiatrist put me on medicine?",
      a: [
        "Not automatically. Psychiatrists use talking therapy, medicine and other treatments, depending on what you need. {apa} For mild depression, WHO says antidepressants are not needed. {who-depression}",
        "If they suggest a medicine, you can ask what it's for, what happens without it, what the side effects are, how long you'd take it and how you'd stop. You can take time to decide. [Do antidepressants work?](/blogs/do-antidepressants-work) goes through the evidence.",
      ],
    },
    {
      q: "Does seeing a psychiatrist mean I'm crazy or weak?",
      a: [
        "No. It means that you have a health problem, or want to find out whether you do. Nearly 1 in 7 people in the world live with a mental health condition. {who-mental}",
        "The fear is common. A review of 144 studies found that stigma puts people off seeking help, and that being found out was the worry people named most. {clement} You decide who you tell.",
      ],
    },
    {
      q: "Is what I tell a psychiatrist confidential?",
      a: [
        "In general, yes. Doctors have a duty to keep what you say private. There are limits: they may have to act if your life or someone else's is in danger, or if the law requires it, for example when a child is at risk.",
        "The rules depend on the country. It's fine to begin with: \"Before I start, what would you have to share, and with whom?\"",
      ],
    },
    {
      q: "Will treatment work?",
      a: [
        "It helps many people, and it can take more than one try. In trials of talking therapy for depression, 41% of people improved by at least half within about two months, compared with 17% of those who got usual care. {cuijpers21}",
        "So more than half didn't improve that much with the first treatment. {cuijpers21} A good psychiatrist expects this, checks how you're doing and changes the plan. If you've tried something once and it didn't help, that isn't the final word.",
      ],
    },
    {
      q: "Why do people wait so long to get help?",
      a: [
        "Many don't think they need it. In a study of 24 countries, that was the most common reason of all. Among those who did see that they needed treatment, 63.8% wanted to handle it on their own. {andrade}",
        "The waiting adds up. Among people who did get help in the end, the typical delay for mood disorders ranged from 1 to 14 years between countries. For anxiety disorders it was 3 to 30 years. {wang}",
        "Handling it yourself and asking for help can go together. You still do the work. You just have someone with you who has seen this before.",
      ],
    },
    {
      q: "How many sessions will I need?",
      a: [
        "It depends on the problem. Treatment can take a few sessions over a week or two, or many sessions over years. {apa}",
        "One session can be enough to get an opinion and a plan. Ask at the end: \"What would you suggest next, and when will we know if it's working?\"",
      ],
    },
    {
      q: "What if I don't feel comfortable with my psychiatrist?",
      a: [
        "Say so if you can, or ask to see someone else. Not every person fits every person, and a good psychiatrist won't take it personally.",
        "Give an awkward first session some room, because talking about yourself to a stranger is odd. But if you feel judged, rushed or unsafe, trust that and change.",
      ],
    },
    {
      q: "How do I help someone who won't see a psychiatrist?",
      a: [
        "Start with what you've seen and not with a diagnosis. \"You haven't been sleeping, and I miss you\" opens more doors than \"You need help\".",
        [
          "Listen more than you advise.",
          "Offer something practical: look for an appointment together, or sit nearby while they talk.",
          "Suggest one session and not a whole course.",
          "Ask directly about suicide if you're worried. If they say yes, or you believe they're in danger, stay with them and call for help.",
        ],
      ],
    },
  ],
  limits: [
    "The figures on delays and barriers come from surveys done in the 2000s. Things may have changed since then, for better or worse.",
    "The description of a first session is general. Every psychiatrist works a little differently.",
  ],
  mind: "pretending-to-be-fine",
  related: ["does-online-therapy-work", "how-common-are-mental-health-problems", "do-antidepressants-work"],
  reviewed: true, written: "2026-12-27",
};
