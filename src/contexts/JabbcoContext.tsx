import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { addDays } from "date-fns";
import {
  initialJabbcoCustomers,
  initialJabbcoSuppliers,
  JABBCO_BRAND,
  type AccountType,
  type JabbcoCustomer,
  type JabbcoSupplier,
  type RelationshipNote,
  type TouchpointType,
} from "@/data/jabbcoData";

const STORAGE_KEY = "cd-jabbco-demo-v2";

type DemoState = {
  customers: JabbcoCustomer[];
  suppliers: JabbcoSupplier[];
};

export type NewCustomerInput = {
  name: string;
  company: string;
  role: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  accountType: AccountType;
  relationshipNotes?: string;
  nextFollowUpDate: string;
};

export type NewSupplierInput = {
  name: string;
  city: string;
  state: string;
  primaryContact: string;
  role: string;
  phone: string;
  email: string;
  website?: string;
  products: string;
  relationshipNotes?: string;
  nextFollowUpDate: string;
};

export type LogNoteInput = {
  date: string;
  type: TouchpointType;
  summary: string;
  details?: string;
  nextFollowUpDate?: string;
};

type JabbcoContextValue = {
  customers: JabbcoCustomer[];
  suppliers: JabbcoSupplier[];
  getCustomer: (id: string) => JabbcoCustomer | undefined;
  getSupplier: (id: string) => JabbcoSupplier | undefined;
  addCustomer: (input: NewCustomerInput) => JabbcoCustomer;
  addSupplier: (input: NewSupplierInput) => JabbcoSupplier;
  updateCustomer: (id: string, input: Partial<JabbcoCustomer>) => void;
  updateSupplier: (id: string, input: Partial<JabbcoSupplier>) => void;
  logCustomerNote: (customerId: string, input: LogNoteInput) => void;
  logSupplierNote: (supplierId: string, input: LogNoteInput) => void;
  completeCustomerFollowUp: (customerId: string, days?: number) => void;
  completeSupplierFollowUp: (supplierId: string, days?: number) => void;
  resetDemo: () => void;
  scrapePayload: {
    business: typeof JABBCO_BRAND;
    updatedAt: string;
    customers: JabbcoCustomer[];
    suppliers: JabbcoSupplier[];
  };
};

const JabbcoContext = createContext<JabbcoContextValue | null>(null);

let nextCustomerNum = initialJabbcoCustomers.length + 1;
let nextSupplierNum = initialJabbcoSuppliers.length + 1;
let nextNoteNum = 200;

function initialState(): DemoState {
  return { customers: initialJabbcoCustomers, suppliers: initialJabbcoSuppliers };
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState();
    const parsed = JSON.parse(raw) as DemoState;
    if (!parsed.customers?.length) return initialState();
    return {
      customers: parsed.customers,
      suppliers: parsed.suppliers?.length ? parsed.suppliers : initialJabbcoSuppliers,
    };
  } catch {
    return initialState();
  }
}

export function JabbcoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(loadState);
  const [updatedAt, setUpdatedAt] = useState(() => new Date().toISOString());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    setUpdatedAt(new Date().toISOString());
  }, [state]);

  const { customers, suppliers } = state;

  const getCustomer = useCallback((id: string) => customers.find((c) => c.id === id), [customers]);
  const getSupplier = useCallback((id: string) => suppliers.find((s) => s.id === id), [suppliers]);

  const addCustomer = useCallback((input: NewCustomerInput): JabbcoCustomer => {
    const customer: JabbcoCustomer = {
      id: `j${nextCustomerNum++}`,
      name: input.name.trim(),
      company: input.company.trim(),
      role: input.role.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      city: input.city.trim(),
      state: input.state.trim().toUpperCase(),
      accountType: input.accountType,
      relationshipNotes: input.relationshipNotes?.trim() || undefined,
      lastContactDate: new Date().toISOString(),
      nextFollowUpDate: input.nextFollowUpDate,
      touchpoints: [],
    };
    setState((prev) => ({ ...prev, customers: [customer, ...prev.customers] }));
    return customer;
  }, []);

  const addSupplier = useCallback((input: NewSupplierInput): JabbcoSupplier => {
    const supplier: JabbcoSupplier = {
      id: `s${nextSupplierNum++}`,
      name: input.name.trim(),
      city: input.city.trim(),
      state: input.state.trim().toUpperCase(),
      primaryContact: input.primaryContact.trim(),
      role: input.role.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      website: input.website?.trim() || undefined,
      products: input.products.trim(),
      relationshipNotes: input.relationshipNotes?.trim() || undefined,
      lastContactDate: new Date().toISOString(),
      nextFollowUpDate: input.nextFollowUpDate,
      touchpoints: [],
    };
    setState((prev) => ({ ...prev, suppliers: [supplier, ...prev.suppliers] }));
    return supplier;
  }, []);

  const updateCustomer = useCallback((id: string, input: Partial<JabbcoCustomer>) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === id ? { ...c, ...input, id: c.id, touchpoints: input.touchpoints ?? c.touchpoints } : c,
      ),
    }));
  }, []);

  const updateSupplier = useCallback((id: string, input: Partial<JabbcoSupplier>) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) =>
        s.id === id ? { ...s, ...input, id: s.id, touchpoints: input.touchpoints ?? s.touchpoints } : s,
      ),
    }));
  }, []);

  const appendNote = (note: LogNoteInput): RelationshipNote => ({
    id: `n${nextNoteNum++}`,
    date: note.date,
    type: note.type,
    summary: note.summary.trim(),
    details: note.details?.trim() || undefined,
  });

  const logCustomerNote = useCallback((customerId: string, input: LogNoteInput) => {
    const entry = appendNote(input);
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => {
        if (c.id !== customerId) return c;
        return {
          ...c,
          touchpoints: [entry, ...c.touchpoints],
          lastContactDate: input.date,
          nextFollowUpDate: input.nextFollowUpDate ?? c.nextFollowUpDate,
        };
      }),
    }));
  }, []);

  const logSupplierNote = useCallback((supplierId: string, input: LogNoteInput) => {
    const entry = appendNote(input);
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) => {
        if (s.id !== supplierId) return s;
        return {
          ...s,
          touchpoints: [entry, ...s.touchpoints],
          lastContactDate: input.date,
          nextFollowUpDate: input.nextFollowUpDate ?? s.nextFollowUpDate,
        };
      }),
    }));
  }, []);

  const completeCustomerFollowUp = useCallback((customerId: string, days = 30) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, nextFollowUpDate: addDays(new Date(), days).toISOString() } : c,
      ),
    }));
  }, []);

  const completeSupplierFollowUp = useCallback((supplierId: string, days = 30) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId ? { ...s, nextFollowUpDate: addDays(new Date(), days).toISOString() } : s,
      ),
    }));
  }, []);

  const resetDemo = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(initialState());
    nextCustomerNum = initialJabbcoCustomers.length + 1;
    nextSupplierNum = initialJabbcoSuppliers.length + 1;
  }, []);

  const scrapePayload = useMemo(
    () => ({ business: JABBCO_BRAND, updatedAt, customers, suppliers }),
    [customers, suppliers, updatedAt],
  );

  const value = useMemo<JabbcoContextValue>(
    () => ({
      customers,
      suppliers,
      getCustomer,
      getSupplier,
      addCustomer,
      addSupplier,
      updateCustomer,
      updateSupplier,
      logCustomerNote,
      logSupplierNote,
      completeCustomerFollowUp,
      completeSupplierFollowUp,
      resetDemo,
      scrapePayload,
    }),
    [
      customers,
      suppliers,
      getCustomer,
      getSupplier,
      addCustomer,
      addSupplier,
      updateCustomer,
      updateSupplier,
      logCustomerNote,
      logSupplierNote,
      completeCustomerFollowUp,
      completeSupplierFollowUp,
      resetDemo,
      scrapePayload,
    ],
  );

  return <JabbcoContext.Provider value={value}>{children}</JabbcoContext.Provider>;
}

export function useJabbco() {
  const ctx = useContext(JabbcoContext);
  if (!ctx) throw new Error("useJabbco must be used within JabbcoProvider");
  return ctx;
}
