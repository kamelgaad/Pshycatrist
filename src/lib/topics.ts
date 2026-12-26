export type Topic = {
  slug: string;
  /** What someone would say out loud. Shown on the homepage and as the page heading. */
  line: string;
  /** For search results. */
  title: string; description: string;
  feels: string; behind: string;
  /** One thing to do, and moments to do it. */
  today: readonly { do: string; when: readonly [string, string] }[];
  talk: string;
  /** Shown first, when waiting could be dangerous. */
  urgent?: string;
  /** True once a psychiatrist has read and approved the page. Until then the live site hides it. */
  reviewed?: boolean;
};

const SELF_HARM = "If you're thinking about ending your life or hurting yourself, call one of these numbers now. You don't need to be sure.";

export const ALL_TOPICS: readonly Topic[] = [
  {
    reviewed: true, slug: "cant-switch-off-at-night", line: "I can't switch my mind off at night",
    title: "Can't switch your mind off at night?", description: "Why thoughts get louder at bedtime, what may help tonight, and when to talk to a psychiatrist.",
    feels: "The day goes quiet and your head doesn't. You replay a conversation, plan tomorrow, check the time, and work out how little sleep is left.",
    behind: "Stress and worry often wait until there's nothing left to distract you. Late caffeine, long naps and changing bedtimes can add to it. So can anxiety, low mood and some medicines.",
    today: [
      { do: "Write down what's circling, with one next step for each. Then close the notebook.", when: ["Tonight, before bed", "As soon as it starts circling"] },
      { do: "If you're still awake after about 20 minutes, get up. Do something dull in low light until you feel sleepy.", when: ["Tonight, if I'm still awake", "The next bad night"] },
      { do: "Get up at your usual time, even after a bad night.", when: ["Tomorrow morning", "Every day this week"] },
    ],
    talk: "It has gone on for more than a few weeks, or your days are getting harder because of it. If you barely need sleep and feel unusually full of energy, talk to someone soon.",
  },
  {
    reviewed: true, slug: "tired-but-not-from-work", line: "I'm tired, but not from work",
    title: "Tired all the time, even after rest?", description: "When rest doesn't fix the tiredness: what can be behind it, what may help, and who to see.",
    feels: "You slept, and you still feel heavy. Small things like a shower or a reply take more than they should.",
    behind: "It can be your body: low iron, thyroid problems, poor sleep or an infection. It can also be stress, burnout or depression. It's often a bit of both.",
    today: [
      { do: "Pick one small thing and let it be enough for today.", when: ["Right now", "After my next meal"] },
      { do: "Get outside for ten minutes, ideally in the morning.", when: ["Tomorrow morning", "At lunch"] },
      { do: "Eat something and drink some water, even if you don't feel like it.", when: ["Right now", "At my next mealtime"] },
    ],
    talk: "It has lasted more than two weeks. See a doctor for a check-up too, because a simple blood test can rule a lot out.",
  },
  {
    reviewed: true, slug: "feeling-nothing", line: "I feel nothing lately",
    title: "Feeling numb or empty?", description: "What emotional numbness can mean, small things that may help, and when to talk to a psychiatrist.",
    feels: "Not sad, exactly. Just flat. Music, food and people you love seem to be behind glass.",
    behind: "Numbness can follow a long stretch of stress, a loss or a shock. It can be part of depression, and some medicines can cause it.",
    today: [
      { do: "Do one thing you used to like, for five minutes, without expecting to enjoy it.", when: ["This evening", "At the weekend"] },
      { do: "Sit near someone you trust. You don't have to explain.", when: ["Today", "This week"] },
      { do: "If you take a medicine and this started after it, tell the doctor who prescribed it. Don't stop it on your own.", when: ["Today", "Tomorrow morning"] },
    ],
    talk: "It has been there most days for two weeks or more, or you've stopped doing things that used to matter to you.",
    urgent: SELF_HARM,
  },
  {
    reviewed: true, slug: "snapping-at-people-i-love", line: "I keep snapping at people I love",
    title: "Snapping at people you love?", description: "Why irritability builds up, what may help in the moment, and when to get support.",
    feels: "It comes out before you can stop it. Then the guilt arrives, and you promise it won't happen again.",
    behind: "Anger is often what tiredness, worry or hurt looks like from the outside. Poor sleep, pain, alcohol, hormones, anxiety and depression can all shorten your fuse.",
    today: [
      { do: "When you feel it rise, say \"I need ten minutes\" and leave the room.", when: ["The next time I feel it rise", "The next time we argue"] },
      { do: "Go back and say sorry for the tone, without explaining it away.", when: ["Now", "When we're next alone"] },
      { do: "Notice what came first. Hunger, noise and no sleep are common ones.", when: ["Tonight, looking back", "The next time it happens"] },
    ],
    talk: "It's hurting your relationships or your work, or you feel you can't control it.",
    urgent: "If you're afraid you might hurt someone, or someone at home is hurting you, get to a safe place and call for help.",
  },
  {
    reviewed: true, slug: "heart-races-for-no-reason", line: "My heart races for no reason",
    title: "Heart racing for no reason?", description: "How a panic attack can feel, how to ride one out, and when a racing heart needs a doctor.",
    feels: "Your heart pounds, your chest feels tight, and part of you is sure that something terrible is about to happen. Then it passes, and you wait for the next one.",
    behind: "It may be a panic attack: your body's alarm going off without a fire. Caffeine, thyroid problems, low iron and heart rhythm problems can feel similar, so have it checked at least once.",
    today: [
      { do: "Breathe out for longer than you breathe in, for a few minutes.", when: ["Right now, to practise", "The next time it starts"] },
      { do: "Name five things you can see. It gives your mind something steady to hold.", when: ["Right now, to practise", "The next time it starts"] },
      { do: "Remind yourself that a panic attack peaks and passes, usually within minutes.", when: ["The next time it starts", "When I feel scared it will come back"] },
    ],
    talk: "It keeps happening, or you've started avoiding places in case it does.",
    urgent: "If you have chest pain, faint, or struggle to breathe, call for emergency help now. Don't assume it's panic.",
  },
  {
    reviewed: true, slug: "alone-around-people", line: "I feel alone, even around people",
    title: "Lonely, even around people?", description: "Why you can feel alone in a full room, small ways back, and when to talk to someone.",
    feels: "You laugh at the right moments and answer the messages. Still, nobody there knows how you really are.",
    behind: "Loneliness is about feeling known, not about how many people are near. A move, a break-up, a loss or a new role can bring it on. Low mood and social anxiety can keep it going.",
    today: [
      { do: "Send one honest message to one person. \"I've been a bit low\" is enough.", when: ["Right now", "This evening"] },
      { do: "Go somewhere you'll see the same faces each week.", when: ["This week", "Next week"] },
      { do: "Take a break from any feed that makes you feel further away.", when: ["For the rest of today", "This weekend"] },
    ],
    talk: "It comes with low mood most days, or you've begun to pull away from everyone.",
    urgent: SELF_HARM,
  },
  {
    reviewed: true, slug: "cant-focus", line: "I can't focus on anything",
    title: "Can't focus on anything?", description: "What can get in the way of concentration, what may help today, and when an ADHD assessment makes sense.",
    feels: "You read the same line four times. Ten tabs are open, nothing is finished, and the day is gone.",
    behind: "Poor sleep, stress, anxiety and depression all take attention away. If it has been this way since you were a child, ADHD is one possibility, and many adults find out late.",
    today: [
      { do: "Choose one task and make it smaller until it takes ten minutes.", when: ["Right now", "First thing tomorrow"] },
      { do: "Put your phone in another room while you do it.", when: ["Right now", "When I start my next task"] },
      { do: "Stop while it's going well, and write down where to start next.", when: ["The next time I work", "At the end of today"] },
    ],
    talk: "It's costing you at work, in your studies or at home, or it has been there for as long as you can remember.",
  },
  {
    reviewed: true, slug: "pretending-to-be-fine", line: "I say I'm fine. I'm not",
    title: "Saying you're fine when you're not?", description: "Why we hide how we feel, a first small step, and how to start talking about it.",
    feels: "You've got good at it. People even come to you with their problems. Keeping it up is its own kind of tired.",
    behind: "Maybe you don't want to be a burden, or it wasn't safe to say it before. Some people carry on working, smiling and coping with depression underneath.",
    today: [
      { do: "Finish this sentence on paper: \"What I haven't told anyone is...\"", when: ["Right now", "Tonight"] },
      { do: "Choose one person who gets the real answer next time they ask.", when: ["Today", "The next time someone asks"] },
      { do: "Say no to one thing this week.", when: ["Today", "The next time I'm asked"] },
    ],
    talk: "Any time. It doesn't have to get worse first.",
    urgent: SELF_HARM,
  },
];

/** The live site shows only pages a psychiatrist has checked. Locally you see the drafts too. */
export const TOPICS = process.env.NODE_ENV === "production" ? ALL_TOPICS.filter((t) => t.reviewed) : ALL_TOPICS;
