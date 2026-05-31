export const accounts = [
  { id: 1, name: "Checking", type: "bank", balance: 4820.5, color: "#00e9e9" },
  { id: 2, name: "Savings", type: "bank", balance: 18430.0, color: "#00ff54" },
  {
    id: 3,
    name: "Visa Platinum",
    type: "credit",
    balance: -2340.8,
    color: "#ff3b30",
  },
  {
    id: 4,
    name: "Brokerage",
    type: "investment",
    balance: 31200.0,
    color: "#ffcc00",
  },
];

export const netWorth = {
  total: 52109.7,
  assets: 54450.5,
  liabilities: 2340.8,
  monthChange: 1420.3,
  monthChangePct: 2.8,
};

export const transactions = [
  {
    id: 1,
    name: "Whole Foods",
    category: "Groceries",
    amount: -87.43,
    icon: "fa-shopping-cart",
    color: "#00e9e9",
  },
  {
    id: 2,
    name: "Paycheck",
    category: "Income",
    amount: 3200.0,
    icon: "fa-briefcase",
    color: "#00ff54",
  },
  {
    id: 3,
    name: "Netflix",
    category: "Entertainment",
    amount: -15.99,
    icon: "fa-play",
    color: "#e50914",
  },
  {
    id: 4,
    name: "Shell Gas",
    category: "Transport",
    amount: -62.1,
    icon: "fa-gas-pump",
    color: "#ffcc00",
  },
  {
    id: 5,
    name: "Amazon",
    category: "Shopping",
    amount: -134.2,
    icon: "fa-box",
    color: "#ff9900",
  },
  {
    id: 6,
    name: "Gym",
    category: "Health",
    amount: -45.0,
    icon: "fa-dumbbell",
    color: "#30d158",
  },
];

export const budgets = [
  { category: "Groceries", spent: 340, limit: 500, color: "#00e9e9" },
  { category: "Dining", spent: 210, limit: 250, color: "#ff9900" },
  { category: "Transport", spent: 180, limit: 200, color: "#ffcc00" },
  { category: "Entertainment", spent: 60, limit: 100, color: "#bf5af2" },
  { category: "Shopping", spent: 420, limit: 400, color: "#ff3b30" },
];

export const goals = [
  { name: "Emergency Fund", saved: 8000, target: 10000, color: "#00ff54" },
  { name: "Vacation", saved: 1200, target: 3000, color: "#00e9e9" },
  { name: "New Car", saved: 5500, target: 20000, color: "#ffcc00" },
];

export const calendarEvents = {
  today: [
    { time: "9:00 – 10:00", title: "Team Standup" },
    { time: "12:00 – 13:00", title: "Budget Review" },
    { time: "19:00 – 20:00", title: "Gym Session" },
  ],
  tomorrow: [
    { time: "10:00 – 11:30", title: "Client Meeting" },
    { time: "13:00 – 14:00", title: "Design Review" },
    { time: "16:00 – 17:00", title: "1:1 with Manager" },
    { time: "20:00 – 22:00", title: "Dinner Party" },
  ],
};

export const tasks = {
  shopping: [
    { title: "Milk", checked: true },
    { title: "Bread & cheese", checked: false },
    { title: "Beer & wine", checked: false },
    { title: "Veggies", checked: true },
  ],
  todo: [
    { title: "Pay credit card", checked: false },
    { title: "File taxes", checked: false },
    { title: "Renew insurance", checked: true },
    { title: "Call dentist", checked: false },
    { title: "Review investments", checked: false },
  ],
  longterm: [
    { title: "Build emergency fund", checked: false },
    { title: "Max out 401k", checked: false },
    { title: "Buy a house", checked: false },
  ],
};

export const news = [
  {
    source: "WSJ",
    title: "Fed holds rates steady amid inflation concerns",
    desc: "The Federal Reserve kept its benchmark interest rate unchanged, signaling a cautious approach to monetary policy as inflation remains above target.",
    time: "2h ago",
  },
  {
    source: "Bloomberg",
    title: "S&P 500 hits record high as tech stocks surge",
    desc: "Technology stocks led a broad market rally today, pushing the S&P 500 to a new all-time high. Investors cheered strong earnings from major firms.",
    time: "3h ago",
  },
  {
    source: "Reuters",
    title: "Bitcoin crosses $90,000 as institutional demand grows",
    desc: "The cryptocurrency surged past a key resistance level as major financial institutions announced expanded crypto exposure.",
    time: "4h ago",
  },
  {
    source: "CNBC",
    title: "Housing market shows signs of cooling after rate pause",
    desc: "Mortgage applications fell for the third consecutive week as potential buyers remain sidelined by elevated prices and borrowing costs.",
    time: "5h ago",
  },
  {
    source: "FT",
    title: "Global supply chains stabilize as shipping costs drop",
    desc: "Freight rates have returned to near pre-pandemic levels, offering relief to retailers and manufacturers heading into the holiday season.",
    time: "6h ago",
  },
  {
    source: "Axios",
    title: "Electric vehicle sales slow in Q3 despite incentives",
    desc: "Major automakers reported lower-than-expected EV deliveries as consumers cite high prices and limited charging infrastructure.",
    time: "7h ago",
  },
];

export const weatherData = {
  location: "San Francisco",
  country: "US",
  temp: { high: 68, low: 54 },
  condition: "Partly Cloudy",
  wind: "12 mph",
  humidity: "72%",
  precip: "15%",
  today: [
    { period: "Morning", icon: "fa-cloud-sun", temp: 58 },
    { period: "Afternoon", icon: "fa-sun", temp: 68 },
    { period: "Evening", icon: "fa-cloud", temp: 61 },
  ],
  forecast: [
    { day: "Tue", icon: "fa-sun", high: 72, low: 55 },
    { day: "Wed", icon: "fa-cloud-sun", high: 66, low: 52 },
    { day: "Thu", icon: "fa-cloud-rain", high: 59, low: 48 },
    { day: "Fri", icon: "fa-cloud-rain", high: 57, low: 47 },
    { day: "Sat", icon: "fa-cloud-sun", high: 63, low: 51 },
    { day: "Sun", icon: "fa-sun", high: 70, low: 54 },
  ],
};
