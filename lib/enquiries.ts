import { db } from "@/lib/db";

const enquiryListSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  message: true,
  confirmedAt: true,
  createdAt: true,
} as const;

export async function listEnquiries(take = 100) {
  return db.enquiry.findMany({
    orderBy: { createdAt: "desc" },
    take,
    select: enquiryListSelect,
  });
}

export async function listOpenEnquiries(take = 8) {
  return db.enquiry.findMany({
    where: { confirmedAt: null },
    orderBy: { createdAt: "desc" },
    take,
    select: enquiryListSelect,
  });
}

export async function countOpenEnquiries() {
  return db.enquiry.count({ where: { confirmedAt: null } });
}
