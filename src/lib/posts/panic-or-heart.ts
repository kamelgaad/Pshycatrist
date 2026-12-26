import type { Post } from "./types";

export const panicOrHeart: Post = {
  slug: "panic-attack-or-heart-attack",
  title: "Is it a panic attack or a heart attack?",
  description: "Why the two feel alike, when to call for emergency help, how long a panic attack lasts, how common they are and what treats them, with sources.",
  answer: [
    "You often can't tell from the feeling alone, and you shouldn't have to guess. Call your emergency number if you have sudden chest pain that doesn't go away, pain that spreads to your arm, neck, jaw, stomach or back, or chest pain with sweating, sickness, light-headedness or shortness of breath. {nhs-chest}",
    "If a doctor has checked your heart and these episodes keep coming, panic attacks are a likely enough cause to look into, and they can be treated.",
  ],
  numbers: [
    { value: "13.2%", label: "of adults in 25 countries had ever had a panic attack {dejonge}" },
    { value: "1.7%", label: "had ever had panic disorder {dejonge}" },
    { value: "Up to 25%", label: "of people who go to an emergency department with chest pain have panic disorder {huffman}" },
    { value: "5 to 20 minutes", label: "is how long most panic attacks last {nhs-panic}" },
  ],
  urgent: "Chest pain right now? Call your emergency number first and read later. If it turns out to be panic, you haven't wasted anyone's time.",
  sections: [
    {
      q: "When should I call for emergency help?",
      a: [
        "Call straight away if you have chest pain and any of these: {nhs-chest}",
        [
          "it came on suddenly and doesn't go away",
          "it feels like squeezing, pressure, burning or indigestion",
          "it spreads to your arm, neck, jaw, stomach or back",
          "you're sweating, feel sick or light-headed, or are short of breath",
        ],
        "Also call if you're struggling to breathe, or your lips or skin turn pale, blue or grey. {nhs-heart} Don't drive yourself to hospital. {nhs-heart}",
        "This applies even if you've had panic attacks before. If something feels different from your usual attacks, get it checked.",
      ],
    },
    {
      q: "What does a panic attack feel like?",
      a: [
        "A sudden rush of fear with strong physical symptoms, sometimes for no clear reason. {nhs-panic}",
        "People describe: {nhs-panic}",
        [
          "a racing heart, chest pain, or feeling short of breath",
          "sweating, shaking, hot flushes or chills",
          "dizziness, feeling faint, or a churning stomach",
          "tingling fingers, numbness, or a choking feeling",
          "feeling cut off from your body",
          "dread, or being sure you're about to die",
        ],
        "The fear of dying is one of the symptoms. It feels like proof, and it isn't.",
      ],
    },
    {
      q: "Why is it so hard to tell them apart?",
      a: [
        "Because they share many symptoms. Chest pain, sweating, nausea, dizziness and shortness of breath can happen in a panic attack {nhs-panic} and in a heart attack. {nhs-chest}",
        "You'll find lists online that say panic pain is sharp and heart pain is dull. Don't rely on them. Doctors use tests, including an ECG, which records the heart's rhythm, and blood tests, to find out whether it's a heart attack. {nhs-heart}",
      ],
    },
    {
      q: "How long does a panic attack last?",
      a: [
        "Most last between 5 and 20 minutes, and some have been reported to last up to an hour. {nhs-panic}",
        "You may feel tired and shaky afterwards. Pain that fades quickly can still be worth checking: see a doctor if you have chest pain that comes and goes, or that went away but still worries you. {nhs-chest}",
      ],
    },
    {
      q: "How often is chest pain caused by panic?",
      a: [
        "More often than most people think. A review of studies from 1970 to 2001 found that up to 25% of people who came to emergency departments with chest pain had panic disorder. {huffman}",
        "The same review says it often went unnoticed and untreated. {huffman} Someone hears \"your heart is fine\", goes home, and nobody explains what did happen.",
        "Most chest pain is not caused by a heart problem at all. {nhs-chest} Muscle strain, heartburn and chest infections are other common causes. {nhs-chest}",
      ],
    },
    {
      q: "Can a panic attack hurt me?",
      a: [
        "Panic attacks are frightening but not dangerous, and an attack won't cause you physical harm. {nhs-panic}",
        "What can harm you is assuming that every episode is panic when nobody has checked. Having panic attacks doesn't protect you from heart disease, and a person can have both.",
      ],
    },
    {
      q: "How common are panic attacks?",
      a: [
        "About 1 in 8 people have had at least one. In surveys of 142,949 adults in 25 countries, it was 13.2%. {dejonge}",
        "Of the people who'd had one, 66.5% had more than one, but only 12.8% met the criteria for panic disorder. {dejonge} So one panic attack doesn't mean you have a disorder.",
      ],
    },
    {
      q: "Why do I get panic attacks for no reason?",
      a: [
        "They can come without any obvious trigger. {nhs-panic}",
        "One common explanation is a loop. You notice something small in your body, such as a skipped beat. It scares you, fear makes your heart beat faster, and that seems to confirm the danger. After a few attacks, the fear of the next one can be enough to start it.",
        "Caffeine, sugary food and drinks, alcohol and smoking can make attacks worse. {nhs-panic}",
      ],
    },
    {
      q: "Is an anxiety attack the same as a panic attack?",
      a: [
        "People often use the two terms for the same thing. \"Panic attack\" has a clinical definition. \"Anxiety attack\" doesn't, and usually means anxiety that builds up over hours or days.",
        "Tell your doctor what happened and how fast it came on, and leave the name to them.",
      ],
    },
    {
      q: "What should I do during a panic attack?",
      a: [
        "If you know it's panic because a doctor has already ruled out other causes, try this: {nhs-panic}",
        [
          "Stay where you are, if it's safe.",
          "Breathe slowly and deeply.",
          "Tell yourself it will pass and that it isn't life-threatening.",
          "Think of something calm, or name things you can see around you.",
        ],
        "You don't have to make it stop. Letting it rise and fall is often easier than fighting it.",
      ],
    },
    {
      q: "How do I help someone who is having a panic attack?",
      a: [
        "First make sure it's safe to treat it as panic. If they have chest pain and haven't been checked for heart problems, or if you're unsure, call for emergency help.",
        "If they know it's panic:",
        [
          "Stay with them, and stay calm yourself.",
          "Speak in short sentences: \"I'm here. This will pass.\"",
          "Breathe slowly, so they can follow you.",
          "Ask what helps. Don't hold them unless they want it.",
          "Don't say \"calm down\" or \"it's nothing\". It is something to them.",
        ],
      ],
    },
    {
      q: "Can I have a panic attack in my sleep?",
      a: [
        "Yes. Some people wake up suddenly in full panic, with a racing heart and no memory of a dream. It's frightening, partly because there was nothing to set it off.",
        "Tell a doctor if it happens, because other things can wake you gasping too, such as sleep apnoea {nhs-tired}, acid reflux or a heart rhythm problem.",
      ],
    },
    {
      q: "Do I have panic disorder?",
      a: [
        "Doctors may diagnose it when panic attacks are regular and unexpected, and are followed by at least a month of worry about having more. {nhs-panic}",
        "Another sign is a shrinking life: you stop taking the bus, exercising or going out alone in case it happens again. That's worth getting help for, even if you're not sure of the name.",
      ],
    },
    {
      q: "Do panic attacks come with other mental health problems?",
      a: [
        "Often. Of the people who had ever had panic disorder, 80.4% had also had another mental health condition at some point. {dejonge}",
        "People with repeated panic attacks had about twice the odds of developing another condition later. {dejonge} A single attack didn't carry that link. {dejonge} It's a reason to get help for attacks that keep coming back, and to mention low mood or drinking as well.",
      ],
    },
    {
      q: "What is the best treatment for panic attacks?",
      a: [
        "Cognitive behavioural therapy (CBT) has the best support. A review of 136 trials found it worked better than usual care, and it was the only therapy that still did once the weakest trials were left out. {papola}",
        "Medicines can help too, often an antidepressant called an SSRI. They can take 2 to 4 weeks to start working and up to 8 weeks to work fully. {nhs-panic}",
        "If neither has helped, ask to see a psychiatrist or clinical psychologist. {nhs-panic}",
      ],
    },
    {
      q: "My heart tests were normal. Why am I still scared?",
      a: [
        "Because a normal test tells you what it isn't, and you still don't know what it is. Going back for the same test again and again tends to calm people for a short while only.",
        "Ask your doctor two things: \"Is there anything else you want to rule out?\" and \"Could this be panic, and who treats that?\" It can help to know that in one study of 375 people with low-risk chest pain and anxiety, 58% also scored high for depression. {dang} There is often more going on, and it can be treated.",
      ],
    },
  ],
  limits: [
    "The 25% figure comes from older studies, and those in outpatient heart clinics found higher rates. It describes groups of patients. It says nothing about the pain you have now.",
    "The study of 375 people chose only those who already had anxiety, so its numbers don't apply to everyone with chest pain.",
  ],
  mind: "heart-races-for-no-reason",
  related: ["when-should-i-see-a-psychiatrist", "do-antidepressants-work", "why-cant-i-sleep-at-night"],
  reviewed: true, written: "2026-12-27",
};
