import type { Post } from "./types";

export const lonely: Post = {
  slug: "why-do-i-feel-lonely-around-people",
  title: "Why do I feel lonely even when I'm around people?",
  description: "Loneliness is about the gap between the connection you have and the one you want. How common it is, what it does to health and what helps.",
  answer: [
    "Because loneliness isn't about how many people are near you. It's the painful feeling of a gap between the connection you want and the connection you have. {who-social} You can feel it in a marriage, an office or a full house.",
    "About 1 in 6 people worldwide are affected by it. {who-social} It can ease, and the approaches that seem to help most work on how we think about other people as well as on how often we see them. {masi}{lasgaard}",
  ],
  numbers: [
    { value: "1 in 6", label: "people worldwide are affected by loneliness {who-social}" },
    { value: "17 to 21%", label: "of people aged 13 to 29 feel lonely, with the highest rates among teenagers {who-social}" },
    { value: "24% vs 11%", label: "feel lonely in low-income and in high-income countries {who-social}" },
    { value: "871,000", label: "deaths a year are linked to loneliness {who-social}" },
    { value: "280", label: "studies of ways to reduce loneliness were pooled in the largest recent review {lasgaard}" },
  ],
  sections: [
    {
      q: "What is the difference between being alone and being lonely?",
      a: [
        "Being alone is a fact about who is around. Loneliness is a feeling about what is missing. WHO calls the first social isolation, meaning too few connections, and the second loneliness. {who-social}",
        "You can live alone and feel close to people. You can also sit at a family dinner and feel that nobody there knows you.",
      ],
    },
    {
      q: "Why do I feel alone when I have friends and family?",
      a: [
        "Often because the contact doesn't reach the part of you that needs it. Nobody is doing anything wrong, and something is still missing.",
        "These are common reasons:",
        [
          "You talk every day, but only about tasks, work or the children.",
          "You're the one who listens, so nobody asks about you.",
          "You hide what is really going on, so the kindness you get goes to the person you pretend to be.",
          "Something changed, such as a move, a loss, a baby or a new job, and people around you haven't caught up.",
          "You're depressed or anxious, and that puts glass between you and everyone else.",
        ],
        "If the third one sounds familiar, read [Saying you're fine when you're not?](/mind/pretending-to-be-fine)",
      ],
    },
    {
      q: "How common is loneliness?",
      a: [
        "About 1 in 6 people in the world are affected, according to WHO's 2025 report. {who-social}",
        "Studies give very different numbers depending on where and how they ask. In a review of data from 113 countries, 9.2% of teenagers in South-East Asia and 14.4% in the Eastern Mediterranean region were lonely. {surkalim}",
        "Among older adults in Europe, it went from 5.2% in the north to 21.3% in the east. {surkalim}",
      ],
    },
    {
      q: "Who feels lonely the most?",
      a: [
        "Young people, and people in poorer countries. WHO reports 17 to 21% of those aged 13 to 29, with the highest rates among teenagers. {who-social}",
        "About 24% of people in low-income countries feel lonely, against about 11% in high-income countries. {who-social} The picture of loneliness as something for old people in rich cities doesn't match these numbers.",
        "Poor health, low income, less education and living alone all make it more likely. {who-social}",
      ],
    },
    {
      q: "Are we lonelier than we used to be?",
      a: [
        "We don't know. The review of 113 countries looked at this and found too little evidence to say how loneliness has changed over time. {surkalim}",
        "You'll often read about a \"loneliness epidemic\". Loneliness is common and it matters, but the claim that it's rising everywhere goes further than the data.",
      ],
    },
    {
      q: "Is loneliness bad for your health?",
      a: [
        "It's linked to worse health. WHO connects loneliness with more than 871,000 deaths a year, and with a higher risk of stroke, heart disease and diabetes. {who-social}",
        "In a review of studies that followed people over time, loneliness went with a 26% higher likelihood of dying during the study, social isolation with 29% and living alone with 32%. {holt15}",
        "Please read those as averages over large groups. Poor health also makes people lonely, so not all of this is caused by loneliness. The hopeful side of the same research is that people with stronger relationships were 50% more likely to survive. {holt10}",
      ],
    },
    {
      q: "Can loneliness cause depression?",
      a: [
        "It probably adds to the risk. Adults who were often lonely had about 2.33 times the odds of developing depression later, compared with people who weren't. {mann}",
        "The studies varied, so the exact size is uncertain. {mann} It works the other way as well: depression makes you pull back, and pulling back makes you lonelier. If you've also stopped enjoying things, read [Am I depressed, or just sad?](/blogs/am-i-depressed-or-just-sad)",
      ],
    },
    {
      q: "Can you be lonely in a relationship or marriage?",
      a: [
        "Yes. Sharing a home isn't the same as feeling known. You can love someone, run a household with them well, and still miss being asked how you are.",
        "Start small and say it as a wish. \"I miss talking to you. Can we have twenty minutes tonight without phones?\" is easier to hear than \"You never listen\".",
        "If you feel lonely because your partner controls who you see, checks your phone or frightens you, that's something else. Please talk to someone outside the relationship.",
      ],
    },
    {
      q: "Does social media make you lonelier?",
      a: [
        "It depends on how you use it. WHO's report lists digital technologies among the possible causes, and asks for care about too much screen time and bad experiences online, mostly for young people. {who-social}",
        "A useful test is how you feel ten minutes after you put the phone down. Writing to a friend and scrolling through strangers' holidays are both \"social media\", and they don't leave you in the same place.",
      ],
    },
    {
      q: "Does loneliness affect school and work?",
      a: [
        "It's linked to both. WHO reports that teenagers who felt lonely were 22% more likely to get lower grades, and that lonely adults may find it harder to find or keep a job. {who-social}",
        "Schools and employers have a part in this. A lunch break that people really take together does more than a poster about wellbeing.",
      ],
    },
    {
      q: "Is it my fault that I'm lonely?",
      a: [
        "No. Loneliness has many causes, including health, money, where you live and what your neighbourhood offers. {who-social}",
        "It may help to think of it like hunger. It tells you that you need something. It isn't a verdict on whether people like you.",
      ],
    },
    {
      q: "What helps with loneliness?",
      a: [
        "Psychological approaches seem to help most. A review of 280 studies found that programmes to reduce loneliness had a small to moderate effect, and that it lasted for the one to six months that people were followed. {lasgaard}",
        "An earlier review found the same thing in its best trials: working on unhelpful thoughts about other people did more than simply creating chances to meet. {masi}",
        "That fits the feeling of being lonely in a crowd. When you expect to be rejected, you watch for signs of it, you share less, and others see someone who wants to be left alone. The newer review rates its own evidence as low or very low in certainty, so this is the best guess we have so far. {lasgaard}",
      ],
    },
    {
      q: "Will people mind if I reach out after a long time?",
      a: [
        "Probably less than you fear. In a series of experiments, people underestimated how much others liked hearing from them. {liu}",
        "The gap was larger when the message was a surprise, and when the two people weren't very close. {liu} So the friend you haven't written to for two years may be happier to hear from you than you expect.",
        "You don't need a reason. \"I saw this and thought of you. How are you?\" is enough.",
      ],
    },
    {
      q: "What can I do this week if I feel lonely?",
      a: [
        "Go for one deeper contact before ten more shallow ones.",
        [
          "Send one message to someone you miss.",
          "Give one honest answer when somebody asks how you are.",
          "Ask a question you really want the answer to.",
          "Go to the same place at the same time each week. A class, a prayer group, a team or a volunteer shift all work, because closeness needs repetition.",
          "Put your phone away while you're with someone. {who-social}",
          "Notice the thought \"they don't want me here\", and ask what you really saw that proves it.",
        ],
      ],
    },
    {
      q: "Am I lonely, or just an introvert?",
      a: [
        "Introverts tend to need less company, and time alone feels good to them. Loneliness hurts, however much company you have.",
        "If you avoid people because being judged frightens you, that may be social anxiety. It's one of the anxiety disorders, and it can be treated. {who-anxiety}",
      ],
    },
    {
      q: "When should I talk to someone about loneliness?",
      a: [
        "When it has lasted for months, when you've begun to avoid people, or when it comes with low mood, worry, poor sleep or more drinking.",
        "A session won't replace friends. It can help you find out what stands between you and other people, and it's a place to say things as they are. If you ever feel that others would be better off without you, get help the same day.",
      ],
    },
  ],
  limits: [
    "Loneliness is measured by asking people, and languages and cultures ask in different ways. Comparing countries is rough.",
    "Health studies follow people over time. They can't fully separate loneliness from illness, money or other things that go with it.",
    "Most of the studies of what helps are small, or are easy to bias.",
  ],
  mind: "alone-around-people",
  related: ["am-i-depressed-or-just-sad", "how-common-are-mental-health-problems", "does-online-therapy-work"],
  reviewed: true, written: "2026-12-27",
};
