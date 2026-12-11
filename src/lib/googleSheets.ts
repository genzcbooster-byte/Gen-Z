import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  updateDoc,
  getDocs,
  collection,
  query,
  orderBy,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, (firebaseConfig as any).firestoreDatabaseId);

// Configure Google Auth Provider with necessary scopes
export const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.addScope('https://www.googleapis.com/auth/drive.file');

let isSigningIn = false;
let cachedAccessToken: string | null = null;

// ============================================================================
// DATA TYPES (100% aligned with firebase-blueprint.json & firestore.rules)
// ============================================================================

export interface StudentApplicationRecord {
  id: string;
  fullName: string;
  age: string;
  email: string;
  collegeName: string;
  collegeYear: string;
  subjects?: string;
  whatsapp: string;
  instagram?: string;
  city: string;
  superpower: string;
  heardAboutUs?: string;
  whyJoin?: string;
  communities?: string[];
  verticalInterest?: string;
  collegeSocietyRole?: string;
  source?: string;
  submittedAt: string;
  synced: boolean;
}

export interface BrandInquiryRecord {
  id: string;
  companyName: string;
  contactName: string;
  workEmail: string;
  phone: string;
  campaignType: string;
  budgetRange: string;
  targetCities: string[];
  timeline?: string;
  brief?: string;
  website?: string;
  source?: string;
  status: 'new' | 'contacted' | 'proposal_sent' | 'won' | 'archived';
  submittedAt: string;
  synced: boolean;
}

export type VerticalKey = 'talent_artist' | 'travel_trips' | 'city_experiences' | 'career_connect';

export interface VerticalWaitlistRecord {
  id: string;
  vertical: VerticalKey;
  fullName: string;
  email: string;
  whatsapp: string;
  city: string;
  collegeName?: string;
  instagram?: string;
  portfolioUrl?: string;
  talentCategory?: string;
  preferredDestination?: string;
  roleType?: string;
  skills?: string;
  whyJoin?: string;
  source?: string;
  status: 'pending' | 'approved' | 'waitlisted' | 'rejected';
  submittedAt: string;
  synced: boolean;
}

export interface SponsorshipRequestRecord {
  id: string;
  collegeName: string;
  city: string;
  contactName: string;
  roleInCollege: string;
  whatsapp: string;
  email: string;
  expectedFootfall: string;
  eventName: string;
  eventDate: string;
  sponsorshipType?: string;
  notes?: string;
  source?: string;
  status: 'new' | 'reviewing' | 'matched' | 'closed';
  submittedAt: string;
  synced: boolean;
}

// ============================================================================
// AUTHENTICATION HELPERS
// ============================================================================

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // Still allow Firestore-only Organizer access when signed in even if Sheets OAuth token expired
        if (onAuthSuccess) onAuthSuccess(user, '');
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    cachedAccessToken = credential?.accessToken || '';
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error('Sign-in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = () => cachedAccessToken;

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

// ============================================================================
// GOOGLE SHEETS HELPERS
// ============================================================================

export const findSpreadsheet = async (accessToken: string): Promise<string | null> => {
  if (!accessToken) return null;
  try {
    const q = encodeURIComponent(
      "name = 'Genzverse Applications' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false"
    );
    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (!response.ok) return null;
    const data = await response.json();
    return data.files && data.files.length > 0 ? data.files[0].id : null;
  } catch (error) {
    console.error('Error finding spreadsheet:', error);
    return null;
  }
};

export const createSpreadsheet = async (accessToken: string): Promise<string> => {
  const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title: 'Genzverse Applications' },
      sheets: [
        { properties: { title: 'Applications' } },
        { properties: { title: 'BrandInquiries' } },
        { properties: { title: 'VerticalWaitlists' } },
        { properties: { title: 'SponsorshipRequests' } },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Spreadsheet creation failed: ${await response.text()}`);
  }

  const sheetData = await response.json();
  const spreadsheetId = sheetData.spreadsheetId;

  const headers = [
    'ID',
    'Full Name',
    'Age',
    'Email ID',
    'College Name',
    'College Year',
    'Subjects / Role',
    'WhatsApp/Phone',
    'Instagram ID',
    'City',
    'Communities',
    'Superpower',
    'Heard About Us',
    'Why Join',
    'Submitted At',
  ];

  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Applications!A1:O1?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [headers] }),
    }
  );

  return spreadsheetId;
};

export const appendApplication = async (
  accessToken: string,
  spreadsheetId: string,
  formData: StudentApplicationRecord
): Promise<boolean> => {
  try {
    const row = [
      formData.id,
      formData.fullName,
      formData.age,
      formData.email,
      formData.collegeName,
      formData.collegeYear,
      formData.subjects || 'N/A',
      formData.whatsapp,
      formData.instagram || 'N/A',
      formData.city || 'N/A',
      (formData.communities || []).join(', ') || 'Main Community',
      formData.superpower,
      formData.heardAboutUs || 'Website',
      formData.whyJoin || 'N/A',
      formData.submittedAt,
    ];

    const response = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Applications!A:O:append?valueInputOption=USER_ENTERED`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [row] }),
      }
    );

    return response.ok;
  } catch (error) {
    console.error('Error appending application:', error);
    return false;
  }
};

// ============================================================================
// FIRESTORE CRUD — ALL 4 GENZVERSE COLLECTIONS
// ============================================================================

const stripUndefined = <T extends Record<string, any>>(obj: T): T => {
  const clean: Record<string, any> = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== undefined) clean[k] = v;
  });
  return clean as T;
};

const fetchCollectionOrdered = async <T>(collectionName: string): Promise<T[]> => {
  try {
    const q = query(collection(db, collectionName), orderBy('submittedAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as T);
  } catch (error) {
    console.error(`Error fetching ordered ${collectionName}:`, error);
    try {
      const snap = await getDocs(collection(db, collectionName));
      return snap.docs.map((d) => d.data() as T);
    } catch (err2) {
      console.error(`Fallback fetch failed for ${collectionName}:`, err2);
      throw err2;
    }
  }
};

// 1. Student Applications
export const saveApplicationToFirestore = async (
  formData: StudentApplicationRecord
): Promise<boolean> => {
  const docRef = doc(db, 'applications', formData.id);
  await setDoc(docRef, stripUndefined({ ...formData, synced: false }));
  return true;
};

export const fetchApplicationsFromFirestore = () =>
  fetchCollectionOrdered<StudentApplicationRecord>('applications');

export const markApplicationAsSyncedInFirestore = async (id: string): Promise<boolean> => {
  const docRef = doc(db, 'applications', id);
  await updateDoc(docRef, { synced: true });
  return true;
};

// 2. B2B Brand Inquiries
export const saveBrandInquiryToFirestore = async (
  inquiry: BrandInquiryRecord
): Promise<boolean> => {
  const docRef = doc(db, 'brand_inquiries', inquiry.id);
  await setDoc(docRef, stripUndefined({ ...inquiry, status: 'new', synced: false }));
  return true;
};

export const fetchBrandInquiriesFromFirestore = () =>
  fetchCollectionOrdered<BrandInquiryRecord>('brand_inquiries');

export const updateBrandInquiryStatus = async (
  id: string,
  status: BrandInquiryRecord['status']
): Promise<boolean> => {
  await updateDoc(doc(db, 'brand_inquiries', id), { status });
  return true;
};

// 3. New Verticals Waitlist / Onboarding (Talent, Travel, City Experiences, Career Connect)
export const saveVerticalWaitlistToFirestore = async (
  entry: VerticalWaitlistRecord
): Promise<boolean> => {
  const docRef = doc(db, 'vertical_waitlists', entry.id);
  await setDoc(docRef, stripUndefined({ ...entry, status: 'pending', synced: false }));
  return true;
};

export const fetchVerticalWaitlistsFromFirestore = () =>
  fetchCollectionOrdered<VerticalWaitlistRecord>('vertical_waitlists');

export const updateVerticalWaitlistStatus = async (
  id: string,
  status: VerticalWaitlistRecord['status']
): Promise<boolean> => {
  await updateDoc(doc(db, 'vertical_waitlists', id), { status });
  return true;
};

// 4. College Fest / Stall Sponsorship Requests
export const saveSponsorshipRequestToFirestore = async (
  request: SponsorshipRequestRecord
): Promise<boolean> => {
  const docRef = doc(db, 'sponsorship_requests', request.id);
  await setDoc(docRef, stripUndefined({ ...request, status: 'new', synced: false }));
  return true;
};

export const fetchSponsorshipRequestsFromFirestore = () =>
  fetchCollectionOrdered<SponsorshipRequestRecord>('sponsorship_requests');

export const updateSponsorshipRequestStatus = async (
  id: string,
  status: SponsorshipRequestRecord['status']
): Promise<boolean> => {
  await updateDoc(doc(db, 'sponsorship_requests', id), { status });
  return true;
};

// ============================================================================
// ZERO-FRICTION CSV EXPORT UTILITY (Works even without Google Sheets OAuth)
// ============================================================================

export const exportRecordsToCSV = (rows: Record<string, any>[], filename: string) => {
  if (!rows.length) return;
  const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const escapeCell = (val: any) => {
    const str = Array.isArray(val) ? val.join('; ') : String(val ?? '');
    // Prevent CSV formula injection (=, +, -, @)
    const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const csvContent = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
