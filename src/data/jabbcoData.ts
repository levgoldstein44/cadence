import { subDays, addDays, subMonths } from "date-fns";

export type AccountType = "dealer" | "fleet" | "auction" | "independent";
export type TouchpointType = "call" | "email" | "meeting" | "site-visit" | "other";

export interface RelationshipNote {
  id: string;
  date: string;
  type: TouchpointType;
  summary: string;
  details?: string;
}

export interface JabbcoCustomer {
  id: string;
  name: string;
  company: string;
  role: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  accountType: AccountType;
  lastContactDate: string;
  nextFollowUpDate: string;
  relationshipNotes?: string;
  touchpoints: RelationshipNote[];
}

export interface JabbcoSupplier {
  id: string;
  name: string;
  city: string;
  state: string;
  primaryContact: string;
  role: string;
  phone: string;
  email: string;
  website?: string;
  products: string;
  lastContactDate: string;
  nextFollowUpDate: string;
  relationshipNotes?: string;
  touchpoints: RelationshipNote[];
}

export const JABBCO_BRAND = {
  name: "CD Jabbco",
  tagline: "car hauling equipment",
  phone: "(555) 482-0194",
  email: "sales@cdjabbco.com",
  website: "https://cdjabbco.com",
} as const;

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  dealer: "Dealer",
  fleet: "Fleet",
  auction: "Auction",
  independent: "Independent",
};

export const TOUCHPOINT_LABELS: Record<TouchpointType, string> = {
  call: "Phone call",
  email: "Email",
  meeting: "Meeting",
  "site-visit": "Site visit",
  other: "Other",
};

const today = new Date();

export const initialJabbcoCustomers: JabbcoCustomer[] = [
  {
    id: "j1",
    name: "Rick Delgado",
    company: "Sunbelt Transport Sales",
    role: "Owner",
    phone: "(704) 555-0142",
    email: "rick.delgado@sunbelttransport.com",
    city: "Charlotte",
    state: "NC",
    accountType: "dealer",
    lastContactDate: subDays(today, 8).toISOString(),
    nextFollowUpDate: addDays(today, 5).toISOString(),
    relationshipNotes: "Looking at a 9-car stinger for Q3. Price-sensitive — follow up on Cottrell quote vs. Sun Country.",
    touchpoints: [
      {
        id: "n1",
        date: subDays(today, 8).toISOString(),
        type: "call",
        summary: "Discussed stinger options and lead times",
        details: "Wants delivery before fall auction season. Asked about financing through CD Jabbco.",
      },
      {
        id: "n2",
        date: subDays(today, 22).toISOString(),
        type: "meeting",
        summary: "Lot visit — walked two units on the yard",
        details: "Compared wedge vs. stinger configuration. Wife handles books — include her on next email.",
      },
    ],
  },
  {
    id: "j2",
    name: "Angela Morris",
    company: "Capital City Motors",
    role: "General Manager",
    phone: "(202) 555-0198",
    email: "a.morris@capcitymotors.com",
    city: "Washington",
    state: "DC",
    accountType: "dealer",
    lastContactDate: subDays(today, 3).toISOString(),
    nextFollowUpDate: addDays(today, 12).toISOString(),
    relationshipNotes: "Repeat buyer. NET-30 on parts. Strong referral source for East Coast dealers.",
    touchpoints: [
      {
        id: "n3",
        date: subDays(today, 3).toISOString(),
        type: "email",
        summary: "Sent updated spec sheet for 7-car wedge",
        details: "Replied asking about trade-in on their older unit.",
      },
    ],
  },
  {
    id: "j3",
    name: "Tommy Nguyen",
    company: "FleetLine Logistics",
    role: "Fleet Director",
    phone: "(713) 555-0167",
    email: "t.nguyen@fleetlinerentals.com",
    city: "Houston",
    state: "TX",
    accountType: "fleet",
    lastContactDate: subDays(today, 35).toISOString(),
    nextFollowUpDate: subDays(today, 4).toISOString(),
    relationshipNotes: "Overdue check-in — contract renewal conversation for multi-unit order.",
    touchpoints: [
      {
        id: "n4",
        date: subDays(today, 35).toISOString(),
        type: "call",
        summary: "Left voicemail on renewal pricing",
        details: "No callback yet. Try reaching assistant Maria first.",
      },
    ],
  },
  {
    id: "j4",
    name: "Sandra Cole",
    company: "Midwest Auto Brokers",
    role: "Owner",
    phone: "(317) 555-0133",
    email: "sandra@midwestautobrokers.com",
    city: "Indianapolis",
    state: "IN",
    accountType: "independent",
    lastContactDate: subDays(today, 14).toISOString(),
    nextFollowUpDate: addDays(today, 18).toISOString(),
    relationshipNotes: "Refers west-coast buyers. Interested in co-marketing with CD Jabbco at regional shows.",
    touchpoints: [
      {
        id: "n5",
        date: subDays(today, 14).toISOString(),
        type: "meeting",
        summary: "Lunch — discussed Louisville expo booth",
        details: "She'll intro us to two Kentucky dealers if we sponsor coffee at her panel.",
      },
      {
        id: "n6",
        date: subMonths(today, 2).toISOString(),
        type: "call",
        summary: "Intro call after referral from Angela Morris",
      },
    ],
  },
  {
    id: "j5",
    name: "James Whitaker",
    company: "Premier Automotive Group",
    role: "VP of Operations",
    phone: "(615) 555-0181",
    email: "jwhitaker@premierauto.com",
    city: "Nashville",
    state: "TN",
    accountType: "dealer",
    lastContactDate: subDays(today, 45).toISOString(),
    nextFollowUpDate: subDays(today, 10).toISOString(),
    relationshipNotes: "Luxury segment — wants enclosed options. Decision maker is slow; stay patient.",
    touchpoints: [
      {
        id: "n7",
        date: subDays(today, 45).toISOString(),
        type: "site-visit",
        summary: "Demo day at their facility",
        details: "Brought Sun Country enclosed spec. CFO attended briefly — budget cycle opens in September.",
      },
    ],
  },
];

export const initialJabbcoSuppliers: JabbcoSupplier[] = [
  {
    id: "s1",
    name: "Cottrell",
    city: "Gainesville",
    state: "GA",
    primaryContact: "Mike Patterson",
    role: "Regional Sales Manager",
    phone: "(770) 555-0201",
    email: "m.patterson@cottrelltrailers.com",
    website: "https://www.cottrelltrailers.com",
    products: "Car haulers, stingers, wedges — primary OEM partner",
    lastContactDate: subDays(today, 6).toISOString(),
    nextFollowUpDate: addDays(today, 8).toISOString(),
    relationshipNotes: "Main build partner. Strong on custom specs and Southeast delivery. Ask Mike about Q3 allocation before quoting Sunbelt.",
    touchpoints: [
      {
        id: "sn1",
        date: subDays(today, 6).toISOString(),
        type: "call",
        summary: "Confirmed 9-car stinger lead time — 10–12 weeks",
        details: "Can prioritize if we place order by end of month. Send Rick Delgado quote after internal margin review.",
      },
      {
        id: "sn2",
        date: subDays(today, 20).toISOString(),
        type: "email",
        summary: "Received updated 2026 price sheet",
        details: "Steel surcharge up 3%. Hold old pricing on open quotes through June 15.",
      },
      {
        id: "sn3",
        date: subMonths(today, 1).toISOString(),
        type: "meeting",
        summary: "Factory tour with Mike — met engineering team",
        details: "Discussed enclosed prototype for luxury dealer segment. Follow up in Q4.",
      },
    ],
  },
  {
    id: "s2",
    name: "Sun Country Trailers",
    city: "Phoenix",
    state: "AZ",
    primaryContact: "Diane Reyes",
    role: "Account Executive",
    phone: "(602) 555-0188",
    email: "d.reyes@suncountrytrailers.com",
    website: "https://www.suncountrytrailers.com",
    products: "Enclosed haulers, aluminum wedges, West Coast inventory",
    lastContactDate: subDays(today, 11).toISOString(),
    nextFollowUpDate: addDays(today, 4).toISOString(),
    relationshipNotes: "Go-to for enclosed units and faster West Coast freight. Diane is responsive — cc her on Premier Automotive follow-ups.",
    touchpoints: [
      {
        id: "sn4",
        date: subDays(today, 11).toISOString(),
        type: "email",
        summary: "Enclosed 3-car spec for James Whitaker demo",
        details: "Diane sent photos and build sheet. Need to schedule second site visit with CFO present.",
      },
      {
        id: "sn5",
        date: subDays(today, 28).toISOString(),
        type: "call",
        summary: "Quarterly partnership check-in",
        details: "Reviewed co-op marketing budget. Sun Country willing to split booth cost at Vegas show.",
      },
    ],
  },
];

export const jabbcoCustomers = initialJabbcoCustomers;
