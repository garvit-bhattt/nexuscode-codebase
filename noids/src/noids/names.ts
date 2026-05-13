/**
 * Indian Human Name Generator for Noids
 * Generates realistic Indian names from across the country with regional diversity
 */

const FIRST_NAMES_MALE = [
  // North India (Hindi belt)
  'Aarav', 'Arjun', 'Vikram', 'Rohit', 'Rahul', 'Amit', 'Karan', 'Ankit',
  'Suraj', 'Vivek', 'Nikhil', 'Gaurav', 'Deepak', 'Ajay', 'Rajesh', 'Manish',
  'Harish', 'Sanjay', 'Kuldeep', 'Dhruv', 'Pranav', 'Aditya', 'Shivam', 'Tushar',
  // South India
  'Venkatesh', 'Suresh', 'Ramesh', 'Karthik', 'Vijay', 'Ashwin', 'Balaji', 'Ganesh',
  'Krishna', 'Mani', 'Ravi', 'Senthil', 'Murugan', 'Dinesh', 'Pradeep', 'Naveen',
  'Siddharth', 'Arun', 'Harish', 'Manoj', 'Girish', 'Sathish', 'Tamilarasan',
  // West India (Maharashtrian / Gujarati)
  'Prathamesh', 'Omkar', 'Yash', 'Tejas', 'Atharva', 'Shreyas', 'Harshal', 'Akash',
  'Devang', 'Hardik', 'Nirav', 'Parth', 'Mitul', 'Krunal', 'Jigar', 'Dhruv',
  // East India (Bengali / Odia)
  'Sourav', 'Debashish', 'Subhajit', 'Arnab', 'Sandip', 'Aniket', 'Soumyadip',
  'Bishal', 'Anirban', 'Ritesh', 'Suman', 'Tarun', 'Piyush', 'Biplob',
  // Punjab / Haryana
  'Gurpreet', 'Harpreet', 'Manpreet', 'Jaspreet', 'Navjot', 'Arshdeep', 'Simranjit',
  'Jasveer', 'Kulwant', 'Daljeet', 'Parminder', 'Ranjit', 'Satinder',
];

const FIRST_NAMES_FEMALE = [
  // North India
  'Priya', 'Anjali', 'Neha', 'Pooja', 'Sneha', 'Divya', 'Kavya', 'Riya',
  'Swati', 'Shreya', 'Ananya', 'Sonia', 'Meera', 'Sunita', 'Rekha', 'Seema',
  'Deepika', 'Nisha', 'Kajal', 'Aarti', 'Mansi', 'Sakshi', 'Tanvi', 'Aisha',
  // South India
  'Lakshmi', 'Padma', 'Kavitha', 'Anitha', 'Gayathri', 'Revathi', 'Meenakshi',
  'Kalpana', 'Nandini', 'Shruthi', 'Pavithra', 'Sangeetha', 'Saranya', 'Varsha',
  'Hema', 'Shobha', 'Vimala', 'Chitra', 'Radha', 'Sudha', 'Nalini', 'Swetha',
  // West India
  'Isha', 'Khushi', 'Mahi', 'Vrinda', 'Drishti', 'Rutuja', 'Sayali', 'Supriya',
  'Madhura', 'Ankita', 'Amruta', 'Pallavi', 'Shilpa', 'Manisha', 'Komal', 'Dipali',
  // East India
  'Puja', 'Mala', 'Srabani', 'Debjani', 'Sumana', 'Tanushri', 'Suparna', 'Sanchita',
  // Punjab
  'Gurjeet', 'Harjeet', 'Navneet', 'Rajinder', 'Jaswinder', 'Paramjit', 'Sukhdeep',
];

const LAST_NAMES = [
  // North India / UP / Bihar
  'Sharma', 'Singh', 'Gupta', 'Verma', 'Yadav', 'Mishra', 'Tiwari', 'Dubey',
  'Pandey', 'Srivastava', 'Chaturvedi', 'Agarwal', 'Bansal', 'Goel', 'Jain',
  // South India
  'Krishnamurthy', 'Narasimhan', 'Venkataraman', 'Subramaniam', 'Iyer', 'Iyengar',
  'Reddy', 'Naidu', 'Pillai', 'Nair', 'Menon', 'Varma', 'Rao', 'Kulkarni',
  'Hegde', 'Shetty', 'Bhat', 'Pai', 'Kamath', 'Prabhu', 'Gowda', 'Kumar',
  // West India
  'Patel', 'Shah', 'Desai', 'Mehta', 'Shah', 'Parikh', 'Modi', 'Trivedi',
  'Thakkar', 'Dave', 'Joshi', 'Solanki', 'Chauhan', 'Patil', 'Jadhav', 'Shinde',
  // East India
  'Chatterjee', 'Mukherjee', 'Banerjee', 'Ghosh', 'Das', 'Roy', 'Sen', 'Bose',
  'Chakraborty', 'Dey', 'Mondal', 'Mandal', 'Mahato', 'Sahoo', 'Panda',
  // Punjab / Haryana
  'Gill', 'Grewal', 'Dhillon', 'Sidhu', 'Sandhu', 'Chana', 'Bajwa', 'Kang',
  'Brar', 'Sekhon', 'Randhawa', 'Virk', 'Sohal', 'Kalsi',
  // Rajasthan
  // Northeast
  'Borah', 'Gogoi', 'Barua', 'Dutta', 'Hazarika', 'Thakur',
];

const BIOS = [
  'DSA Enthusiast from {city} | Code. Sleep. Repeat.',
  'Student at {college} | Learning Python & C++',
  'Passionate about Algorithms and Problem Solving',
  'Software Engineer Aspirant | Daily LeetCode practice',
  'Exploring the world of Competitive Programming',
  'Lover of clean code and efficient algorithms',
  'Consistent learner and problem solver',
  'From {city} | Aspiring Full Stack Developer',
];

const COLLEGES = ['IIT Delhi', 'NSUT', 'DTU', 'NIT Trichy', 'BITS Pilani', 'VIT Vellore', 'IIT Bombay', 'IIIT Hyderabad'];
const CITIES = ['Bangalore', 'Delhi', 'Mumbai', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Ahmedabad'];

export interface NoidIdentity {
  username: string;       // Used for login
  displayName: string;    // Arjun Sharma
  email: string;
  password: string;
  realName: string;
  bio: string;
  skillLevel: 'Beginner' | 'Intermediate' | 'Expert';
}

let nameCounter = 0;

export function generateIndianNoidIdentity(): NoidIdentity {
  const isMale = Math.random() > 0.35; // 65% male, 35% female
  const firstNames = isMale ? FIRST_NAMES_MALE : FIRST_NAMES_FEMALE;
  
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  
  nameCounter++;
  const patterns = [
    () => `${firstName.toLowerCase()}.${lastName.toLowerCase()}`,
    () => `${firstName.toLowerCase()}_${lastName.toLowerCase()}`,
    () => `${firstName.toLowerCase()}${lastName.toLowerCase()}${Math.floor(Math.random() * 99)}`,
    () => `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${Math.floor(1990 + Math.random() * 15)}`,
  ];
  const pattern = patterns[Math.floor(Math.random() * patterns.length)];
  let username = pattern();
  
  // Ensure some uniqueness if counter is high, but keep it subtle
  if (nameCounter > 50) {
    username += Math.floor(Math.random() * 100);
  }
  
  const displayName = `${firstName} ${lastName}`;
  const email = `${username}@nexuscode.in`;
          const password = username;
  
  const city = CITIES[Math.floor(Math.random() * CITIES.length)];
  const college = COLLEGES[Math.floor(Math.random() * COLLEGES.length)];
  const bioTemplate = BIOS[Math.floor(Math.random() * BIOS.length)];
  const bio = bioTemplate.replace('{city}', city).replace('{college}', college);
  
  const skillRand = Math.random();
  const skillLevel = skillRand > 0.8 ? 'Expert' : (skillRand > 0.4 ? 'Intermediate' : 'Beginner');

  return {
    username,
    displayName,
    email,
    password,
    realName: displayName,
    bio,
    skillLevel
  };
}
