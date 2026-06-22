import { subDays, addDays, subMonths } from 'date-fns';

export type RelationshipType = "mentor" | "peer" | "advisee" | "advisor" | "colleague" | "collaborator";
export type CadenceType = "monthly" | "quarterly" | "bi-annual";
export type MeetingType = "in-person" | "virtual";

export interface Meeting {
  id: string;
  date: string;
  type: MeetingType;
  notes: string;
}

export interface Connection {
  id: string;
  name: string;
  role: string;
  company: string;
  relationshipType: RelationshipType;
  lastMeetingDate: string;
  nextFollowUpDate: string;
  cadence: CadenceType;
  /** Extra text scanned for birthdays / anniversaries on the pulse calendar (demo). */
  relationshipNotes?: string;
  linkedinUrl?: string;
  education?: string;
  /** Demo-only: optional “how close it feels” from a logged chat */
  demoUserBondRating?: number;
  meetings: Meeting[];
}

const today = new Date();

export const mockConnections: Connection[] = [
  {
    id: "1",
    name: "Elena Rostova",
    role: "VP of Product",
    company: "Acme Corp",
    relationshipType: "mentor",
    lastMeetingDate: subDays(today, 45).toISOString(),
    nextFollowUpDate: subDays(today, 5).toISOString(), // Overdue
    cadence: "monthly",
    relationshipNotes:
      "Birthday April 18. Wedding anniversary June 7. Daughter Maya's birthday November 3.",
    linkedinUrl: "https://www.linkedin.com/in/elena-rostova-demo",
    education: "MBA, Stanford Graduate School of Business · BS Economics, Yale",
    demoUserBondRating: 8,
    meetings: [
      {
        id: "m1",
        date: subDays(today, 45).toISOString(),
        type: "in-person",
        notes: "Discussed Q3 strategy and managing cross-functional teams. Advised to focus more on delegation."
      },
      {
        id: "m2",
        date: subMonths(today, 2).toISOString(),
        type: "virtual",
        notes: "Initial intro and alignment on mentorship goals."
      }
    ]
  },
  {
    id: "2",
    name: "Marcus Chen",
    role: "Senior Engineer",
    company: "Nexus",
    relationshipType: "colleague",
    lastMeetingDate: subDays(today, 12).toISOString(),
    nextFollowUpDate: addDays(today, 15).toISOString(), // Upcoming
    cadence: "monthly",
    relationshipNotes: "Partner anniversary — remember 9/14 each year.",
    meetings: [
      {
        id: "m3",
        date: subDays(today, 12).toISOString(),
        type: "in-person",
        notes: "Coffee chat about the new architecture proposal. Agreed on key interfaces."
      }
    ]
  },
  {
    id: "3",
    name: "Sarah Jenkins",
    role: "Director of Engineering",
    company: "TechFlow",
    relationshipType: "peer",
    lastMeetingDate: subMonths(today, 4).toISOString(),
    nextFollowUpDate: addDays(today, 45).toISOString(), // Far out
    cadence: "bi-annual",
    meetings: [
      {
        id: "m4",
        date: subMonths(today, 4).toISOString(),
        type: "virtual",
        notes: "Caught up on industry trends and hiring challenges in the current market."
      },
      {
        id: "m5",
        date: subMonths(today, 10).toISOString(),
        type: "in-person",
        notes: "Met at the annual tech conference."
      }
    ]
  },
  {
    id: "4",
    name: "David Kim",
    role: "Founder",
    company: "DesignCo",
    relationshipType: "collaborator",
    lastMeetingDate: subDays(today, 80).toISOString(),
    nextFollowUpDate: subDays(today, 10).toISOString(), // Overdue
    cadence: "quarterly",
    meetings: [
      {
        id: "m6",
        date: subDays(today, 80).toISOString(),
        type: "virtual",
        notes: "Reviewed early wireframes for the new project."
      }
    ]
  },
  {
    id: "5",
    name: "Alex Patel",
    role: "Product Manager",
    company: "Innovate Inc",
    relationshipType: "advisee",
    lastMeetingDate: subDays(today, 20).toISOString(),
    nextFollowUpDate: addDays(today, 10).toISOString(), // Upcoming
    cadence: "monthly",
    meetings: [
      {
        id: "m7",
        date: subDays(today, 20).toISOString(),
        type: "virtual",
        notes: "Career planning and resume review. Suggested focusing on metrics in achievements."
      },
      {
        id: "m8",
        date: subDays(today, 50).toISOString(),
        type: "virtual",
        notes: "Discussed transitioning from engineering to product management."
      }
    ]
  },
  {
    id: "6",
    name: "Jordan Lee",
    role: "CTO",
    company: "StartupX",
    relationshipType: "advisor",
    lastMeetingDate: subMonths(today, 2).toISOString(),
    nextFollowUpDate: addDays(today, 30).toISOString(), // Upcoming
    cadence: "quarterly",
    meetings: [
      {
        id: "m9",
        date: subMonths(today, 2).toISOString(),
        type: "in-person",
        notes: "Deep dive into scaling challenges and organizational design."
      }
    ]
  },
  {
    id: "7",
    name: "Priya Sharma",
    role: "Designer",
    company: "Creative Studio",
    relationshipType: "peer",
    lastMeetingDate: subDays(today, 5).toISOString(),
    nextFollowUpDate: addDays(today, 85).toISOString(), // Far out
    cadence: "quarterly",
    meetings: [
      {
        id: "m10",
        date: subDays(today, 5).toISOString(),
        type: "in-person",
        notes: "Quick lunch to discuss the new design system rollout."
      },
      {
        id: "m11",
        date: subMonths(today, 3).toISOString(),
        type: "virtual",
        notes: "Feedback session on the new prototype."
      }
    ]
  },
  {
    id: "8",
    name: "Michael Chang",
    role: "Marketing Lead",
    company: "GrowthGen",
    relationshipType: "colleague",
    lastMeetingDate: subMonths(today, 6).toISOString(),
    nextFollowUpDate: subDays(today, 30).toISOString(), // Overdue
    cadence: "quarterly",
    meetings: [
      {
        id: "m12",
        date: subMonths(today, 6).toISOString(),
        type: "virtual",
        notes: "Aligned on the go-to-market strategy for Q4."
      }
    ]
  }
];
