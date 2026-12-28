// EVERYTHING YOU'LL WANT TO EDIT LIVES HERE. Save, then refresh the page.
export default {
  name: "Jason",
  // Your short description. One string per paragraph.
  bio: [
    "I’m a Computer Science student at the University of Georgia, graduating in fall 2027. Lately I’ve been building Gravekeeper, a Discord bot for the Deadlock community.",
    "I’ve also worked on the event side of competitive gaming, as a tournament referee. I speak English and Vietnamese.",
  ],

  // Jobs, school, clubs. Newest first. "skills" links each entry to the skills list below.
  experience: [
    { title: "Solo hackathon developer", place: "Deadlock Night Shift hackathon", dates: "December 2026", details: [
      "Entered on my own and built Gravekeeper, a community Discord bot, from start to finish.",
      "Worked through several challenges without a team to lean on.",
      "Learned how to design an app’s architecture, and how to create and manage its data storage.",
    ], skills: ["Python", "discord.py", "SQLite", "Problem solving"] },
    { title: "Student worker, dining hall", place: "Joe Frank Harris Commons, University of Georgia", dates: "August 2026 to present", details: [
      "Cook eggs, burgers and other food, and rotate through several different positions each day.",
      "Work with other students and staff to make sure the food we serve is safe.",
    ], skills: ["Teamwork", "Organization"] },
    { title: "Tournament referee and event staff", place: "Esport Engine, Atlanta, GA", dates: "May 2026", details: [
      "Was a point of contact between tournament directors and professional players at a four-day event.",
      "Passed on instructions and updates, and helped players with event procedures.",
    ], skills: ["Communication", "Organization", "Teamwork"] },
    { title: "BS in Computer Science", place: "University of Georgia, Athens, GA", dates: "2025 to present", details: ["Expected graduation: fall 2027."], skills: [] },
    { title: "Undergraduate studies", place: "University of North Georgia, Gainesville, GA", dates: "2022 to 2024", details: ["Completed coursework before transferring to the University of Georgia."], skills: [] },
    { title: "Deli clerk", place: "Publix, Gainesville, GA", dates: "May to November 2022", details: ["Helped customers and worked with the team in a fast-paced environment."], skills: ["Communication", "Customer service", "Teamwork"] },
  ],

  // Rename the groups and skills. Spell each skill the same way everywhere.
  skills: {
    "Code": ["Python", "HTML and CSS"],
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
      summary: "A community-driven Discord bot I built solo for the Deadlock Night Shift hackathon. Members earn XP and points by chatting, joining voice and playing Deadlock, then climb ranks and spend points in a shop. It checks logged games against match data, and runs its own leaderboard website.",
      skills: ["Python", "discord.py", "SQLite", "APIs", "HTML and CSS", "Git and GitHub"],
      url: "https://github.com/JasonNgo137/gravekeeper",
    },
  ],

  // The "Off duty" list under About me. Add, remove or reorder as you like.
  hobbies: [
    { name: "Team Liquid", note: "Add a line: when you started watching, or the match you still bring up." },
    { name: "Legend of the Galactic Heroes", note: "Add a line: your favorite character, or why it stuck with you." },
    { name: "Another hobby", note: "Add a line about it." },
  ],

  // Each post is a file at posts/<slug>.md. Newest first.
  posts: [
    { slug: "building-this-site", title: "How this site works", date: "2026-12-27", summary: "How to add a post." },
  ],

  // Links with an empty url stay hidden.
  links: [
    { label: "GitHub", url: "https://github.com/JasonNgo137" },
    { label: "LinkedIn", url: "" },
    { label: "Email", url: "" },   // "mailto:you@example.com"
  ],
};
