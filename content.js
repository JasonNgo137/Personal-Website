// EVERYTHING YOU'LL WANT TO EDIT LIVES HERE. Save, then refresh the page.
export default {
  name: "Jason Ngo",
  fullName: "Jason Thinh Bao Ngo",   // the big greeting at the top
  // Where the "Contact me" buttons send people. This is public. Leave it empty ("") to hide the buttons.
  email: "jasonngo072803@gmail.com",
  // Your short description. One string per paragraph.
  bio: [
    "I’m a Computer Science student at the University of Georgia, graduating in fall 2027. Right now I’m really interested in Rust. A lot of people I admire code in it, and I want to learn to use it for everything.",
    "I also really love esports, and I’ve worked behind the scenes as a tournament referee. I speak English and Vietnamese.",
  ],

  // Jobs, school, clubs, shown in this order. "skills" links each entry to the skills list below.
  // Entries are small by default. Add  size: "big"  for school or an internship, or  size: "medium"  for in between.
  experience: [
    { size: "big", title: "BS in Computer Science", place: "University of Georgia, Athens, GA", dates: "2025 to present", details: [
      "Expected graduation: fall 2027.",
      "Coursework: Systems Programming, Software Development (CSCI 1302), Data Structures.",
    ], skills: ["Java", "C", "C++"] },
    { size: "medium", title: "Hackathon participant", place: "Deadlock Night Shift hackathon", dates: "December 2026", details: [
      "Built Gravekeeper, a community Discord bot, as a one-person team with help from Claude.",
      "Worked through several challenges, and learned how to design an app’s architecture and how to create and manage its data storage.",
    ], skills: ["Python", "discord.py", "SQLite", "Problem solving"] },
    { title: "Student Assistant, Dining Services", place: "Joe Frank Harris Commons, UGA", dates: "August 2026 to present", details: ["Cook and rotate through several positions, working with the team to keep the food we serve safe."], skills: ["Teamwork", "Organization"] },
    { title: "Tournament referee and event staff", place: "Esport Engine, Atlanta, GA", dates: "May 2026", details: ["Point of contact between tournament directors and professional players at a four-day event."], skills: ["Communication", "Organization", "Teamwork"] },
    { title: "Undergraduate studies", place: "University of North Georgia", dates: "2022 to 2024", details: ["Completed coursework before transferring to UGA."], skills: [] },
    { title: "Deli clerk", place: "Publix, Gainesville, GA", dates: "May to November 2022", details: ["Helped customers and worked with the team in a fast-paced environment."], skills: ["Communication", "Customer service", "Teamwork"] },
  ],

  // Rename the groups and skills. Spell each skill the same way everywhere.
  skills: {
    "Code": ["Java", "C", "C++", "Python", "HTML and CSS"],
    "Tools and data": ["discord.py", "SQLite", "APIs", "Git and GitHub"],
    "Working with people": ["Communication", "Teamwork", "Customer service", "Organization", "Problem solving"],
  },

  // Certifications. Put each picture (PNG or JPG) in the certs folder and name it in "image".
  // "url" is optional: a link where people can verify it. An empty list hides the section.
  certifications: [
    { name: "Certification one", issuer: "Who issued it", date: "Year", image: "certs/placeholder.svg", url: "" },
    { name: "Certification two", issuer: "Who issued it", date: "Year", image: "certs/placeholder.svg", url: "" },
    { name: "Certification three", issuer: "Who issued it", date: "Year", image: "certs/placeholder.svg", url: "" },
  ],

  projects: [
    {
      name: "Gravekeeper",
      summary: "A community-driven Discord bot I built for the Deadlock Night Shift hackathon as a one-person team, with help from Claude. Members earn XP and points by chatting, joining voice and playing Deadlock, then climb ranks and spend points in a shop. It checks logged games against match data, and runs its own leaderboard website.",
      skills: ["Python", "discord.py", "SQLite", "APIs", "HTML and CSS", "Git and GitHub"],
      url: "https://github.com/JasonNgo137/gravekeeper",
    },
  ],

  // The "Side quests" list under About me. Add, remove or reorder as you like.
  hobbies: [
    { name: "Gaming", note: "Halo Infinite and Deadlock online, and strategy games like Total War: Warhammer, RimWorld and Bannerlord. I love being part of the gaming community, especially esports." },
    { name: "Team Liquid", note: "It started with StarCraft II, watching TaeJa and TLO. I got really into the team in 2018, right before their historic 2019 in League and CS:GO, and that CS:GO run was insane to watch. I used to yell “Stewie2K!” while pushing smokes in Critical Ops on my phone." },
    { name: "Legend of the Galactic Heroes", note: "I watched it in high school and had a blast. It’s a very old anime, but I love the space opera, the battles and the characters. Yang Wen-li is my favorite character of all time." },
  ],

  // Blog posts. Write each one in posts/<slug>.md, then add a line here. Dates are year-month-day.
  // They sort themselves by date. The home page shows the newest 3 titles, and blog.html shows them all.
  posts: [
    { slug: "buildingGraveKeeper", title: "Building Gravekeeper", date: "2026-12-28", summary: "The Discord bot I made for the Deadlock Night Shift hackathon." },
    { slug: "hello", title: "Hello, and welcome aboard", date: "2026-12-28", summary: "Who I am, why there’s a spaceship, and what I’ll write about." },
  ],

  // Links with an empty url stay hidden.
  links: [
    { label: "GitHub", url: "https://github.com/JasonNgo137" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/jason-ngo-b43a8520a/" },
  ],
};
