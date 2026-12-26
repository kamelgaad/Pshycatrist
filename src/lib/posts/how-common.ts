import type { Post } from "./types";

export const howCommon: Post = {
  slug: "how-common-are-mental-health-problems",
  title: "How common are mental health problems? Am I the only one?",
  description: "Nearly 1 in 7 people worldwide live with a mental health condition. The numbers by condition, age, sex and country, with a source for each.",
  answer: [
    "You are not the only one. In 2023, nearly 1 in 7 people in the world, about 1.2 billion, were living with a mental health condition. {who-mental}",
    "Over a whole life it is closer to half of us. Surveys in 29 countries put the chance of having at least one by age 75 at 46.4% for men and 53.1% for women. {mcgrath}",
  ],
  numbers: [
    { value: "1.2 billion", label: "people living with a mental health condition in 2023, nearly 1 in 7 {who-mental}" },
    { value: "470 million", label: "people with an anxiety disorder in 2023 {who-anxiety}" },
    { value: "322 million", label: "people with depression in 2023 {who-depression}" },
    { value: "About half", label: "of people can expect to have at least one mental health condition by age 75 {mcgrath}" },
    { value: "27.6%", label: "of people with an anxiety disorder get any treatment {who-anxiety}" },
  ],
  sections: [
    {
      q: "How many people in the world have a mental health problem?",
      a: [
        "About 1.2 billion people, or nearly 1 in 7, had a mental health condition in 2023, according to the World Health Organization. {who-mental}",
        "This is how it breaks down. One person can have more than one condition, so the rows can overlap.",
        {
          head: ["Condition", "People worldwide, 2023", "Source"],
          rows: [
            ["Anxiety disorders", "470 million", "{who-mental}"],
            ["Depression", "322 million", "{who-mental}"],
            ["Bipolar disorder", "36 million", "{who-mental}"],
            ["Schizophrenia", "27 million", "{who-mental}"],
            ["Eating disorders", "18 million", "{who-mental}"],
          ],
        },
      ],
    },
    {
      q: "What is the most common mental health problem?",
      a: [
        "Anxiety disorders are the most common. About 5.8% of the world's population has one at any given time. {who-anxiety}",
        "Depression comes next among the conditions in the table above. About 5.2% of adults have it: 4.1% of men and 6.2% of women. {who-depression}",
        "Both are more than having a bad week. A diagnosis depends on how strong the feelings are, how long they last and how much they get in the way. We go through that in [Am I depressed, or just sad?](/blogs/am-i-depressed-or-just-sad)",
      ],
    },
    {
      q: "What are the chances I will have a mental health problem in my life?",
      a: [
        "Roughly one in two. In a study of 156,331 people in 29 countries, the estimated risk of having at least one of 13 conditions by age 75 was 46.4% for men and 53.1% for women. {mcgrath}",
        "When people were asked about their life so far, 28.6% of men and 29.8% of women had already had one. {mcgrath} The figure for age 75 is higher because it also counts the years still ahead of them.",
        "It includes milder conditions and ones that pass. It does not mean that half of us become seriously ill.",
      ],
    },
    {
      q: "At what age do mental health problems usually start?",
      a: [
        "Often in the teens. New cases peak at around age 15, and half of the people who ever have a condition have their first by about 19 for men and 20 for women. {mcgrath}",
        "A separate review of 192 studies found that 34.6% of conditions began before age 14, 48.4% before 18 and 62.5% before 25. {solmi}",
        "Turn that last figure around and more than a third begin after 25. A first episode at 35 or 60 is not strange, and it is not too late to do something about it.",
      ],
    },
    {
      q: "Are mental health problems more common in women than in men?",
      a: [
        "Overall the difference is small, but it depends on the condition. Across 29 countries, 28.6% of men and 29.8% of women had already had one in their lives. {mcgrath}",
        "Depression is about 1.5 times more common in women. {who-depression} Among men, alcohol use disorder and depression were the two most common conditions in those surveys. {mcgrath}",
        "Men may also be less likely to ask for help. A review of 144 studies with 90,189 people found that stigma put some groups off more than others, and men and young people were among them. {clement}",
      ],
    },
    {
      q: "Are mental health problems increasing?",
      a: [
        "The harm they cause has gone up. Between 2010 and 2023, the health lost to anxiety disorders rose by an estimated 62.8% and to depression by 26.3%, after allowing for changes in the age of the population. {gbd}",
        "Two cautions. This measures years of healthy life lost, which is not the same as the number of people affected. And the estimates are wide: the true rise for anxiety could be anywhere from 34.0% to 107.5%. {gbd}",
      ],
    },
    {
      q: "How common are mental health problems in India?",
      a: [
        "India's National Mental Health Survey, with 34,802 interviews, found that 10.56% of adults had a mental health condition at the time and 13.67% had had one at some point. That is nearly 150 million people. {gautham}",
        "It also found a treatment gap of 84.5%. {gautham} In other words, more than 8 in 10 people who had a condition were not getting treatment for it.",
        "India had about 0.29 psychiatrists for every 100,000 people in 2016, the most recent year in WHO's open data. {who-psychiatrists} That works out at one for roughly 340,000 people.",
      ],
    },
    {
      q: "How many psychiatrists are there in each country?",
      a: [
        "The gap between countries is enormous. In WHO's open data, Norway had about 48 psychiatrists for every 100,000 people and India fewer than one. {who-psychiatrists}",
        {
          head: ["Country", "Psychiatrists per 100,000 people", "Year"],
          rows: [
            ["Norway {who-psychiatrists}", "48.04", "2016"],
            ["Canada {who-psychiatrists}", "14.68", "2017"],
            ["Germany {who-psychiatrists}", "13.20", "2015"],
            ["United States {who-psychiatrists}", "10.54", "2016"],
            ["Brazil {who-psychiatrists}", "3.16", "2016"],
            ["South Africa {who-psychiatrists}", "1.52", "2016"],
            ["India {who-psychiatrists}", "0.29", "2016"],
          ],
        },
        "These figures are about ten years old and countries count in different ways, so use them for scale and not as an exact ranking.",
      ],
    },
    {
      q: "How many people die by suicide each year?",
      a: [
        "About 746,000 people, according to WHO. Close to three quarters of these deaths, 73%, happen in low- and middle-income countries. {who-suicide}",
        "Among people aged 15 to 29 it is the second leading cause of death. {who-suicide} Many suicides happen in a moment of crisis, when someone can no longer cope with what life has put on them. {who-suicide}",
        "A crisis can pass, and suicide can be prevented. {who-suicide} If this is about you or someone you love, talk to somebody today.",
      ],
    },
    {
      q: "How many people with a mental health problem get help?",
      a: [
        "Most do not. Only 27.6% of people with an anxiety disorder receive any treatment. {who-anxiety}",
        "For depression, a review of studies from 84 countries estimated that 33% of people used a mental health service in high-income countries, and 8% in low- and lower-middle-income countries. {moitra} The ranges around both figures are wide, because poorer countries have little data.",
        "Care that is good enough is rarer still. In a survey of 21 countries, 16.5% of people who had depression in the past year got treatment that met a minimum standard. {thornicroft}",
      ],
    },
    {
      q: "Why don't people get help?",
      a: [
        "Often because they don't think they need it. In a study of 24 countries, that was the most common reason of all. Among people who did see that they needed treatment, the most common reason was wanting to handle it alone, at 63.8%. {andrade}",
        "Other reasons are outside their control. Around the world there are about 13 mental health workers for every 100,000 people, and governments spend a median of 2% of their health budgets on mental health. {who-services}",
        "So people wait. Among those who did eventually get help, the typical delay ranged from 1 to 14 years for mood disorders and from 3 to 30 years for anxiety disorders, depending on the country. {wang}",
      ],
    },
    {
      q: "Do most people with anxiety know they need help?",
      a: [
        "Fewer than half do. Across 21 countries, 41.3% of people who'd had an anxiety disorder in the past year felt that they needed care. {alonso}",
        "Only 9.8% got treatment that was possibly adequate. {alonso} Long-lasting worry is easy to mistake for your personality, above all if you can't remember being without it.",
      ],
    },
    {
      q: "If it's so common, does that mean it isn't serious?",
      a: [
        "No. Common only means you have company. It says nothing about how much it hurts, or whether you deserve help.",
        "Help does make a difference. Across 228 trials of talking therapy for depression, 41% of people improved by at least half within about two months, compared with 17% of people who got usual care. {cuijpers21} That is far from everyone, so if the first thing you try doesn't work, that is a reason to try another and not a sign that nothing will.",
      ],
    },
    {
      q: "What should I do if I think I'm one of them?",
      a: [
        "Tell one person who can help. That can be a doctor, a psychiatrist, a psychologist or someone you trust who will help you find one.",
        [
          "Write down what you have noticed, when it started and what it stops you from doing.",
          "Say the hardest part first. You can read it out if that's easier.",
          "If you're not sure who to see, read [When should I see a psychiatrist?](/blogs/when-should-i-see-a-psychiatrist)",
        ],
      ],
    },
  ],
  limits: [
    "Most of these figures come from surveys that ask people about their symptoms and memories. People forget, and some don't want to say.",
    "Poorer countries have fewer studies, so worldwide figures lean on estimates.",
    "Different surveys count different conditions, which is why a worldwide figure and a country's own figure don't always match.",
  ],
  urgent: "If you're thinking about suicide or feel unsafe, please don't read on alone. Someone can talk to you now.",
  mind: "pretending-to-be-fine",
  related: ["am-i-depressed-or-just-sad", "when-should-i-see-a-psychiatrist", "why-do-i-feel-lonely-around-people"],
  reviewed: true, written: "2026-12-27",
};
