export const FIRST_NAMES = [
  "Aditi", "Anand", "Anjali", "Arjun", "Arvind", "Asha", "Bhavana", "Chandran",
  "Deepa", "Deepak", "Divya", "Ganesh", "Geeta", "Gopal", "Hari", "Hema",
  "Indira", "Ishwar", "Jaya", "Kamala", "Kavitha", "Krishnan", "Lakshmi", "Madhavi",
  "Mahesh", "Meera", "Mohan", "Nandini", "Narayan", "Nirmala", "Padma", "Prakash",
  "Priya", "Radha", "Raghavan", "Rajesh", "Rama", "Ramesh", "Ravi", "Rekha",
  "Sadhana", "Sanjay", "Saraswati", "Sathya", "Shanti", "Sharada", "Shiva", "Sita",
  "Sowmya", "Srinivas", "Subramaniam", "Sudha", "Sunita", "Suresh", "Uma", "Vasudha",
  "Venkatesh", "Vidya", "Vijay", "Vimala",
] as const;

export const LAST_NAMES = [
  "Aiyar", "Bhat", "Chandrasekaran", "Desai", "Ganapathy", "Hegde", "Iyengar",
  "Iyer", "Joshi", "Kamath", "Krishnamurthy", "Kulkarni", "Menon", "Nair",
  "Pillai", "Rao", "Reddy", "Sharma", "Shastri", "Shenoy", "Sundaram", "Varma",
  "Venkataraman",
] as const;

export const CITIES = [
  "Chennai", "Bengaluru", "Coimbatore", "Pune", "Hyderabad", "Mysuru", "Madurai",
  "Thrissur", "Nagpur", "Vadodara",
] as const;

export const COURSE_TEXTS = [
  { title: "Bhagavad Gita", years: 4 },
  { title: "Tattva Bodha", years: 1 },
  { title: "Upadesa Sara", years: 1 },
  { title: "Atma Bodha", years: 1 },
  { title: "Vivekachudamani", years: 2 },
  { title: "Kena Upanishad", years: 1 },
  { title: "Katha Upanishad", years: 2 },
] as const;

export const QUESTION_PROMPTS = [
  "Could you please explain the meaning of this verse in simpler terms?",
  "How does this teaching apply to daily life and work?",
  "What is the difference between the two concepts explained in this class?",
  "Could you please repeat the explanation of the third point discussed?",
  "Is there a recommended way to practice what was taught in this session?",
  "How should a beginner approach this topic without prior background?",
  "Could you clarify the Sanskrit term used in this class with an example?",
  "What is the correct attitude to hold while studying this text?",
  "How does this section relate to the earlier chapters we studied?",
  "Could you suggest how to explain this idea to a family member at home?",
  "Is this teaching meant to be understood literally or symbolically?",
  "What should we focus on the most while revising this class?",
  "How can one stay consistent with study alongside daily responsibilities?",
  "Could you please clarify the order of topics for the next few classes?",
  "What is the significance of the opening verse in this text?",
  "How is this concept different from what is commonly understood outside these teachings?",
  "Could you explain why this text begins with this particular teaching?",
  "What is the practical benefit of understanding this portion clearly?",
  "Could you share a simple example to help remember this teaching?",
  "How should one handle doubts that come up during self-study?",
  "Is there a suggested order to study the texts offered by the school?",
  "Could you explain how this class connects with the overall course?",
] as const;

export function fullName(first: string, last: string): string {
  return `${first} ${last}`;
}
