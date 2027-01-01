"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  ShieldAlert,
  Trash2,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ScamIllustrationCard } from "@/components/ScamIllustrationCard";
import { apiRequest } from "@/lib/api";
import { formatDateTime, formatINR } from "@/lib/format";
import { Transaction, TrustedContact, VerificationRequest } from "@/lib/types";

function TrustedContactsContent() {
  const searchParams = useSearchParams();
  const preselectedTxId = searchParams.get("txId") || "";

  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Add contact form
  const [contactName, setContactName] = useState("");
  const [relationship, setRelationship] = useState("Family Member");
  const [contactDetails, setContactDetails] = useState("");
  const [addingContact, setAddingContact] = useState(false);

  // Verification request form
  const [selectedTxId, setSelectedTxId] = useState(preselectedTxId);
  const [selectedContactId, setSelectedContactId] = useState("");
  const [note, setNote] = useState("");
  const [sendingReq, setSendingReq] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [tcRes, txRes] = await Promise.all([
        apiRequest<{
          contacts: TrustedContact[];
          verification_requests: VerificationRequest[];
        }>("/trusted-contacts"),
        apiRequest<{ transactions: Transaction[] }>("/transactions/history"),
      ]);
      setContacts(tcRes.contacts);
      setRequests(tcRes.verification_requests);
      setTransactions(txRes.transactions);
      if (tcRes.contacts.length > 0) {
        setSelectedContactId((prev) => prev || tcRes.contacts[0].id);
      }
      if (txRes.transactions.length > 0) {
        setSelectedTxId((prev) => prev || preselectedTxId || txRes.transactions[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load trusted contacts.");
    } finally {
      setLoading(false);
    }
  }, [preselectedTxId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setAddingContact(true);
    try {
      await apiRequest<{ contact: TrustedContact }>("/trusted-contacts", {
        method: "POST",
        body: JSON.stringify({
          contact_name: contactName.trim(),
          relationship: relationship.trim(),
          contact_details: contactDetails.trim(),
        }),
      });
      setContactName("");
      setContactDetails("");
      setSuccess("Trusted contact added to your safety network.");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add contact.");
    } finally {
      setAddingContact(false);
    }
  };

  const handleDeleteContact = async (id: string) => {
    setError(null);
    try {
      await apiRequest(`/trusted-contacts/${id}`, { method: "DELETE" });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove contact.");
    }
  };

  const handleSendVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!selectedTxId || !selectedContactId) {
      setError("Please select both a simulated transaction and a trusted contact.");
      return;
    }
    setSendingReq(true);
    try {
      const res = await apiRequest<{ message: string }>(
        "/trusted-contacts/verification-requests",
        {
          method: "POST",
          body: JSON.stringify({
            transaction_id: selectedTxId,
            trusted_contact_id: selectedContactId,
            note: note.trim() || undefined,
          }),
        }
      );
      setNote("");
      setSuccess(res.message);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send verification request.");
    } finally {
      setSendingReq(false);
    }
  };

  const handleUpdateRequestStatus = async (
    id: string,
    status: "approved" | "flagged" | "cancelled"
  ) => {
    setError(null);
    try {
      await apiRequest(`/trusted-contacts/verification-requests/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update request status.");
    }
  };

  const statusBadge = (status: VerificationRequest["status"]) => {
    const map = {
      pending: "bg-amber-50 text-amber-800 border-amber-200",
      approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
      flagged: "bg-red-50 text-red-800 border-red-200",
      cancelled: "bg-slate-100 text-slate-700 border-slate-200",
    }[status];
    return (
      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${map}`}>
        {status}
      </span>
    );
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="grid gap-6 rounded-2xl border border-navy-200 bg-navy-900 p-6 text-white md:grid-cols-3 md:items-center shadow-lg">
          <div className="md:col-span-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 border border-emerald-400/30">
              Break the Isolation Tactic
            </span>
            <h1 className="mt-2.5 text-2xl font-bold">Trusted Contact Verification</h1>
            <p className="mt-1 text-sm text-slate-300">
              Scammers tell victims not to inform family so they stay frightened and isolated.
              Add trusted family members or friends you can consult before completing an unusual
              or pressured payment.
            </p>
          </div>
          <ScamIllustrationCard
            src="/images/scam-police-video.png"
            alt="Fake police video call isolation tactic"
            badge="Verify With Family"
            aspect="wide"
            float
            tone="navy"
            className="border-navy-600 bg-navy-800/90"
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Add Trusted Contact */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-navy-900">
              <UserPlus className="h-5 w-5 text-navy-700" />
              Add Trusted Contact
            </div>

            <form onSubmit={handleAddContact} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Contact Name
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Relationship
                </label>
                <input
                  type="text"
                  required
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder="e.g. Sister, Father, Close Friend"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Phone Number or Email (Fictional for Demo)
                </label>
                <input
                  type="text"
                  required
                  value={contactDetails}
                  onChange={(e) => setContactDetails(e.target.value)}
                  placeholder="e.g. +91-98000-11111 / family@example.com"
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={addingContact} className="btn-primary w-full">
                {addingContact ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Adding...
                  </>
                ) : (
                  "Add to Safety Network"
                )}
              </button>
            </form>

            {/* Saved contacts list */}
            <div className="border-t border-slate-100 pt-4">
              <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Users className="h-3.5 w-3.5" />
                Your Trusted Contacts ({contacts.length})
              </h3>
              {loading ? (
                <p className="text-xs text-slate-500">Loading contacts...</p>
              ) : contacts.length === 0 ? (
                <p className="text-xs text-slate-500">No trusted contacts added yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {contacts.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          {c.contact_name}{" "}
                          <span className="text-xs font-normal text-slate-500">
                            · {c.relationship}
                          </span>
                        </p>
                        <p className="text-xs text-slate-600">{c.contact_details}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteContact(c.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700"
                        title="Remove contact"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Send Optional Verification Request */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-navy-900">
              <Send className="h-5 w-5 text-navy-700" />
              Request Optional Verification
            </div>
            <p className="text-xs text-slate-600">
              Send a consent-based verification request for any simulated transaction. You can
              simulate the contact&apos;s response below or cancel the payment simulation at any time.
            </p>

            <form onSubmit={handleSendVerification} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Select Simulated Transaction
                </label>
                <select
                  value={selectedTxId}
                  onChange={(e) => setSelectedTxId(e.target.value)}
                  className="input-field"
                >
                  {transactions.length === 0 ? (
                    <option value="">No transactions available</option>
                  ) : (
                    transactions.map((tx) => (
                      <option key={tx.id} value={tx.id}>
                        {tx.recipient_name} — {formatINR(tx.amount)} ({tx.risk_level})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Select Trusted Contact
                </label>
                <select
                  value={selectedContactId}
                  onChange={(e) => setSelectedContactId(e.target.value)}
                  className="input-field"
                >
                  {contacts.length === 0 ? (
                    <option value="">Add a trusted contact first</option>
                  ) : (
                    contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.contact_name} ({c.relationship})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Optional Note
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Someone claiming to be from a verification desk asked me to transfer funds."
                  className="input-field"
                />
              </div>

              <button
                type="submit"
                disabled={sendingReq || contacts.length === 0 || transactions.length === 0}
                className="btn-primary w-full"
              >
                {sendingReq ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending Request...
                  </>
                ) : (
                  "Send Verification Request (Simulated)"
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Verification Request History */}
        <div className="card overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-bold text-navy-900">Verification Request Status</h2>
            <p className="text-xs text-slate-500">
              In this demo, you can simulate your trusted contact reviewing, flagging, or cancelling the payment.
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {requests.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-slate-500">
                No verification requests yet.
              </div>
            ) : (
              requests.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-navy-900">
                        {req.transaction_recipient || "Simulated Payment"}
                      </span>
                      {req.transaction_amount && (
                        <span className="text-xs font-semibold text-slate-700">
                          {formatINR(req.transaction_amount)}
                        </span>
                      )}
                      {statusBadge(req.status)}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Sent to <strong>{req.contact_name || "Trusted Contact"}</strong> ·{" "}
                      {formatDateTime(req.created_at)}
                    </p>
                    {req.note && (
                      <p className="mt-1 text-xs italic text-slate-500">&ldquo;{req.note}&rdquo;</p>
                    )}
                  </div>

                  {req.status === "pending" && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleUpdateRequestStatus(req.id, "approved")}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Safe
                      </button>
                      <button
                        onClick={() => handleUpdateRequestStatus(req.id, "flagged")}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Flag as Scam
                      </button>
                      <button
                        onClick={() => handleUpdateRequestStatus(req.id, "cancelled")}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel Payment
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default function TrustedContactsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-navy-900" />
        </div>
      }
    >
      <TrustedContactsContent />
    </Suspense>
  );
}
