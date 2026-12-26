import type { Post } from "./types";

export const online: Post = {
  slug: "does-online-therapy-work",
  title: "Does online therapy work as well as seeing someone in person?",
  description: "What trials say about video, chat and online psychiatry compared with meeting in person, who it doesn't suit and how to choose.",
  answer: [
    "For many people, yes. A review of 32 trials that compared psychiatric treatment at a distance with treatment in person found no overall difference in how much symptoms improved. {hagi}",
    "The evidence is strongest for video, and for depression, anxiety and post-traumatic stress. {fernandez} It's thinner for chat, and online care is not the right place for an emergency.",
  ],
  numbers: [
    { value: "26 comparisons", label: "with 2,290 people found no overall difference in symptoms between remote and in-person treatment {hagi}" },
    { value: "56 studies", label: "of live video therapy showed large improvement from start to finish {fernandez}" },
    { value: "24 articles", label: "on one-to-one text chat found it better than waiting, and about equal to usual care {hoermann}" },
    { value: "0.29", label: "psychiatrists for every 100,000 people in India, compared with 10.54 in the United States, both in 2016 {who-psychiatrists}" },
  ],
  urgent: "Online sessions are not for emergencies. If you or someone else is in danger, use the numbers here.",
  sections: [
    {
      q: "Is online therapy as effective as face-to-face therapy?",
      a: [
        "On average, yes, for the conditions that have been studied most. A review found 32 trials covering 11 conditions. Where their results could be combined, symptoms improved about as much either way, and people were about as likely to stay in treatment. {hagi}",
        "It wasn't the same for every condition. Remote care did slightly better for depression. In-person care did better for eating disorders, though that rests on a single study. {hagi}",
        "A review of less common conditions came to a similar result, with no significant differences in 12 trials. {greenwood}",
      ],
    },
    {
      q: "Does therapy over video call work?",
      a: [
        "Yes. A review of live video therapy found large improvements from start to finish, better results than being on a waiting list, and hardly any difference from therapy in person. {fernandez}",
        "The results were best for CBT, and for anxiety, depression and post-traumatic stress. {fernandez} When the reviewers allowed for studies that may never have been published, the improvement was smaller but still there. {fernandez}",
      ],
    },
    {
      q: "Does therapy by text or chat work?",
      a: [
        "It looks promising, with less evidence behind it. A review of 24 articles on one-to-one live chat found it did better than being on a waiting list, and about as well as usual care such as counselling in person or by phone. {hoermann}",
        "The review is from 2017, the studies were very different from each other, and some used trained volunteers and not clinicians. {hoermann} So we can say chat helps many people. We can't yet say it equals video for every condition.",
      ],
    },
    {
      q: "Should I choose chat or video?",
      a: [
        "Choose the one in which you'll say the most. That isn't scientific, but it matters, because nobody can help with something you leave out.",
        {
          head: ["", "Chat may suit you if", "Video may suit you if"],
          rows: [
            ["Privacy", "Someone might overhear you", "You have a room to yourself"],
            ["Words", "Writing comes easier than speaking", "Talking comes easier than typing"],
            ["Being seen", "You'd rather not be looked at", "You want to see a face"],
            ["What it's for", "A first conversation, or something hard to say aloud", "A first full assessment, or complex symptoms"],
            ["Connection", "Your internet is slow", "Your internet is steady"],
          ],
        },
        "A psychiatrist learns a lot from your face, voice and movement. If they need to see you, they may ask for video or a visit in person.",
      ],
    },
    {
      q: "Does online therapy work for anxiety and panic?",
      a: [
        "The results for anxiety are good. In the review of live video therapy, anxiety was one of the three problems with the largest improvements, next to depression and post-traumatic stress. {fernandez}",
        "It also takes away a hurdle. If leaving the house or sitting in a waiting room is what frightens you, a first session at home can get you started. For some fears, the plan will still include going out and facing them step by step.",
      ],
    },
    {
      q: "Do people drop out of online treatment more often?",
      a: [
        "Not overall. Across 27 comparisons with 3,341 people, about as many left remote treatment as left treatment in person. {hagi}",
        "Single studies pointed in both directions: fewer people dropped out online in one on mild memory problems, and more in one on substance use. {hagi} If you notice that you're cancelling often, tell the person treating you. It may be the format, the time or the topic.",
      ],
    },
    {
      q: "Can a psychiatrist diagnose me online?",
      a: [
        "Often, yes. A review of 35 studies compared assessments by phone or video with assessments in person, and found good agreement for conditions including depression, bipolar disorder, post-traumatic stress and social anxiety. {vandermerwe}",
        "Most of that work tested structured interviews. Only seven of the studies looked at ordinary first consultations, and several were small. {vandermerwe}",
        "Some things need a visit, such as a physical examination, your weight and blood pressure, and blood tests.",
      ],
    },
    {
      q: "Can I get a prescription from an online psychiatrist?",
      a: [
        "That depends on the law where you live, the medicine, and what the psychiatrist finds. Some medicines can't be prescribed online.",
        "Be careful with any service that promises you a certain medicine before anyone has talked to you. A good psychiatrist may decide against medicine, or ask to see you in person first.",
      ],
    },
    {
      q: "Can I really connect with someone through a screen?",
      a: [
        "Most people can. The bond between you and the person helping you is called the therapeutic alliance. A review of nine studies of people with depression or anxiety found that it was about as strong online as in person. {zhou}",
        "In one of the studies, people whose treatment was not live rated the bond lower in week 2, and by week 8 the difference had gone. {zhou} So if the first session feels strange, that's common. Give it one or two more.",
      ],
    },
    {
      q: "Is online treatment better for some problems?",
      a: [
        "The results differ by problem. For insomnia, a review of 11 trials found online CBT about as good as face to face {zachariae}, while a larger and later review found that sessions in person with a therapist worked best. {furukawa}",
        "For schizophrenia and bipolar disorder, the review of less common conditions found no trials it could include. {greenwood} That means we don't know, and it doesn't mean that it fails.",
      ],
    },
    {
      q: "Who should not use online therapy?",
      a: [
        "Anyone in immediate danger needs local emergency help first. Care in person is usually a better start if:",
        [
          "you might act on thoughts of suicide or of harming someone",
          "you're seeing or hearing things, or feel sure that people are plotting against you {nhs-psychosis}",
          "you're losing weight fast or fainting because of an eating disorder",
          "you're coming off heavy use of alcohol or sedatives",
          "someone at home hurts you, or watches your phone",
        ],
        "Online care can still be part of the plan later.",
      ],
    },
    {
      q: "Why do people choose online care?",
      a: [
        "For many, there's nobody nearby. WHO's figures show how uneven it is.",
        {
          head: ["Country", "Psychiatrists per 100,000 people", "Year"],
          rows: [
            ["Norway {who-psychiatrists}", "48.04", "2016"],
            ["Canada {who-psychiatrists}", "14.68", "2017"],
            ["Australia {who-psychiatrists}", "13.53", "2015"],
            ["United States {who-psychiatrists}", "10.54", "2016"],
            ["Singapore {who-psychiatrists}", "4.19", "2016"],
            ["United Arab Emirates {who-psychiatrists}", "1.65", "2016"],
            ["India {who-psychiatrists}", "0.29", "2016"],
          ],
        },
        "These figures are about a decade old, and are the most recent in that open data set. Other people choose it to save travel, to fit it around work or children, or because it's easier to start from home.",
      ],
    },
    {
      q: "Is online therapy private?",
      a: [
        "It can be, and it's fair to ask before you book. Good questions are: who can read my messages, are calls recorded, where is my data kept, and what happens in an emergency?",
        "Do your part as well. Use headphones, your own device and a lock on your phone. If you share a home, a parked car or a walk can work. You can read how we handle it on our [privacy page](/privacy).",
      ],
    },
    {
      q: "Is talking to an AI chatbot the same as online therapy?",
      a: [
        "No. In online therapy or psychiatry, a trained person listens, takes responsibility for your care and can act if you're in danger. A chatbot can't examine you, can't prescribe, may be confidently wrong, and doesn't have a doctor's duty to keep your secrets.",
        "Some people find it useful for sorting their thoughts or preparing what to say. If you use one, don't change a medicine because of what it tells you, and don't rely on it in a crisis.",
      ],
    },
    {
      q: "How do I get the most out of an online session?",
      a: [
        "Treat it like an appointment, and not like another call.",
        [
          "Test your camera, sound and internet ten minutes before.",
          "Write down the two things you most want to say.",
          "Have your medicines and doses in front of you.",
          "Tell them where you are, in case you need local help.",
          "Leave ten minutes afterwards before you go back to work.",
          "If the call drops, wait and rejoin. It happens to everyone.",
        ],
      ],
    },
    {
      q: "How can I check that an online psychiatrist is real?",
      a: [
        "Ask for their full name, qualifications and registration number, and check it with the medical council of their country or state. A real psychiatrist won't mind.",
        "Walk away from anyone who promises a cure, won't tell you their name, or pushes you to pay for a long package before you've met.",
      ],
    },
  ],
  limits: [
    "Trials take people who agreed to online care and had the internet for it, so results may be better than for everyone.",
    "\"No difference found\" isn't proof that two things are the same, above all when studies are small.",
    "Much of the research is on therapy with a set number of sessions. Less is known about long-term psychiatric care online.",
  ],
  mind: "pretending-to-be-fine",
  related: ["when-should-i-see-a-psychiatrist", "how-common-are-mental-health-problems", "do-antidepressants-work"],
  reviewed: true, written: "2026-12-27",
};
