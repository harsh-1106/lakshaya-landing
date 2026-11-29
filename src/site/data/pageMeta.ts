// Titles and summaries for the content pages. Plain data (no React), so the Next.js server
// can use it for <title> / <meta description>; the page modules spread it into their PAGES maps.

export interface PageMetaEntry {
  title: string;
  lead: string;
}

export const PAGE_META: Record<string, PageMetaEntry> = {
  "/about/meaning": { title: "Meaning of 'Lakshaya'", lead: "A Sanskrit word meaning “aim” or “objective”." },
  "/about": { title: "Overview", lead: "A new age co-educational school in Ahmedabad — an abode of learning and a centre of wisdom." },
  "/about/welcome": { title: "Welcome Address", lead: "A note to every parent considering Lakshaya for their child." },
  "/about/motto": { title: "Our Motto", lead: "Jnanam Paramam Dhyeyam — Knowledge is the supreme goal." },
  "/about/beliefs": { title: "Our Beliefs", lead: "Every child is born potentially gifted." },
  "/about/logo": { title: "Our Logo", lead: "The understandings of the heart, as well as the understandings of the head." },
  "/about/founder": { title: "Founder", lead: "An initiative of the Agrawal Group, Ahmedabad." },
  "/curriculum/objectives": { title: "Objectives & Framework", lead: "Developmentally focused — the developmental stage and need of every child at its core." },
  "/curriculum/researched-curriculum": { title: "Researched Curriculum", lead: "The Lakshaya Programme — built on research into early brain development." },
  "/curriculum/areas-of-development": { title: "Areas of Development", lead: "Nurturing every kind of intelligence a child is born with." },
  "/curriculum/learning-beyond-lessons": { title: "Learning Beyond Lessons", lead: "Explore, discover and learn by doing." },
  "/people/advisory": { title: "Advisory", lead: "The people who guide Lakshaya’s vision." },
  "/people/faculty": { title: "Faculty", lead: "Highly qualified, well-trained — and with a love for children." },
  "/people/parent-teacher-interactions": { title: "Parent-Teacher Interactions", lead: "Understanding the child from all perspectives." },
  "/people/parent-events": { title: "Parent Events", lead: "Share school life with your child." },
  "/people/parent-workshops": { title: "Parent Workshops", lead: "The art of parenting, with eminent professionals." },
  "/people/parent-portal": { title: "Parent Portal", lead: "Easy online access — anywhere, anytime." },
  "/facility/environment": { title: "Environment", lead: "Friendly, eye catching and imagination inspiring." },
  "/facility/counselling": { title: "Counselling", lead: "Healthy social, emotional and educational growth." },
  "/facility/amenities": { title: "Amenities", lead: "Library, nutrition and healthcare — designed around children." },
  "/policies/general": { title: "General Policy", lead: "Late arrival, attendance and library services." },
  "/policies/transport": { title: "Transport Rule", lead: "Transport service rules & regulations." },
  "/policies/discipline": { title: "Discipline Policy", lead: "Acts of indiscipline and the corrective measures that follow." },
  "/policies/houses-and-clubs": { title: "House and Club Details", lead: "Nehru, Gandhi, Bose and Tagore houses — and eight clubs." },
  "/policies/code-of-conduct": { title: "Code of Conduct", lead: "The school is judged by the conduct of its students." },
  "/policies/uniform": { title: "Uniform Details", lead: "Pre-primary and primary uniform." },
  "/updates/activity-schedule": { title: "Activity Schedule", lead: "Activity Schedule 2016-2017 and upcoming schedules." },
  "/updates/circulars": { title: "Circulars", lead: "Notices and circulars from the school." },
  "/updates/careers": { title: "Career With Us", lead: "Join a team for whom teaching is life’s calling." },
  "/updates/results": { title: "Results", lead: "Examination results." },
  "/updates/food-menu": { title: "Food Menu", lead: "Nutritious, balanced and farm fresh." },
  "/updates/leaving-certificate": { title: "Leaving Certificate", lead: "Search and download issued leaving certificates." },
};
