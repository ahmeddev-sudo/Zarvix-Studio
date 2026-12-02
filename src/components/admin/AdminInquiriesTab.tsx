import React, { useMemo, useState } from 'react';
import { Calendar, Mail, Phone, Search, Trash2 } from 'lucide-react';
import type { InquiryItem, InquiryStatus } from '../../types/studio';
import { filterInquiries } from '../../utils/studioLogic';

interface AdminInquiriesTabProps {
  inquiries: InquiryItem[];
  authToken: string;
  onUpdated: (inquiries: InquiryItem[]) => void;
  notify: (msg: string) => void;
}

const STATUS_OPTIONS: InquiryStatus[] = ['New', 'In Progress', 'Completed'];

export const AdminInquiriesTab: React.FC<AdminInquiriesTabProps> = ({
  inquiries,
  authToken,
  onUpdated,
  notify,
}) => {
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(inquiries[0]?.id ?? null);

  const filtered = useMemo(
    () => filterInquiries(inquiries, statusFilter, searchQuery, dateFilter),
    [inquiries, statusFilter, searchQuery, dateFilter]
  );

  const selected = filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? null;

  const updateStatus = async (id: number, status: InquiryStatus) => {
    const res = await fetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as { inquiries?: InquiryItem[]; error?: string };
    if (res.ok && data.inquiries) {
      onUpdated(data.inquiries);
      notify(`Inquiry status updated to "${status}".`);
    } else {
      notify(data.error || 'Failed to update status.');
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/admin/inquiries/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = (await res.json()) as { inquiries?: InquiryItem[] };
    if (res.ok && data.inquiries) {
      onUpdated(data.inquiries);
      if (selectedId === id) setSelectedId(null);
      notify('Inquiry deleted.');
    }
  };

  const statusTone = (status: InquiryStatus) => {
    if (status === 'New') return 'text-[#BFEAFF] border-[#008CFF]/40 bg-[#071426]';
    if (status === 'In Progress') return 'text-amber-300 border-amber-500/40 bg-amber-950/30';
    return 'text-emerald-300 border-emerald-500/40 bg-emerald-950/30';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-white">Inquiry Management</h2>
        <p className="text-sm text-[#DCE5EF]/75">
          Review client project submissions, filter by date or status, and track progress.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#05080D] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter inquiries by status">
          {(['All', ...STATUS_OPTIONS] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === st
                  ? 'bg-[#008CFF] text-white'
                  : 'border border-white/15 bg-[#020305] text-[#DCE5EF]/80 hover:border-[#008CFF]/50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#DCE5EF]/50" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, email, service..."
              aria-label="Search inquiries"
              className="min-h-[38px] rounded-lg border border-white/15 bg-[#020305] pl-9 pr-3 text-xs text-white placeholder-[#DCE5EF]/45 focus:border-[#008CFF] focus:outline-none"
            />
          </div>
          <div className="relative flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-[#008CFF]" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter inquiries by date"
              className="min-h-[38px] rounded-lg border border-white/15 bg-[#020305] px-2.5 text-xs text-white focus:border-[#008CFF] focus:outline-none"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="text-xs text-[#BFEAFF] hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#05080D] p-12 text-center">
          <p className="font-display text-lg font-semibold text-white">No Inquiries Found</p>
          <p className="mt-1.5 text-sm text-[#DCE5EF]/70">
            Submitted project inquiries from the contact form will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* List */}
          <div className="space-y-2.5 lg:col-span-5">
            {filtered.map((inq) => {
              const isSelected = selected?.id === inq.id;
              return (
                <button
                  key={inq.id}
                  type="button"
                  onClick={() => setSelectedId(inq.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-[#008CFF] bg-[#071426]/65'
                      : 'border-white/10 bg-[#05080D] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-white">
                      {inq.fullName}
                    </span>
                    <span className={`rounded border px-2 py-0.5 text-[11px] font-medium ${statusTone(inq.status)}`}>
                      {inq.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#BFEAFF]">{inq.serviceRequired}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#DCE5EF]/60">
                    <span>{inq.estimatedBudget}</span>
                    <span className="tabular-nums">{inq.createdAt.slice(0, 10)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail Panel */}
          {selected && (
            <div className="rounded-2xl border border-white/10 bg-[#05080D] p-6 lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <p className="text-xs text-[#DCE5EF]/60 tabular-nums">
                    Inquiry #{selected.id} · Received {selected.createdAt.slice(0, 10)}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                    {selected.fullName}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="inq-status-select" className="sr-only">
                    Update inquiry status
                  </label>
                  <select
                    id="inq-status-select"
                    value={selected.status}
                    onChange={(e) => updateStatus(selected.id, e.target.value as InquiryStatus)}
                    className="min-h-[38px] rounded-lg border border-[#008CFF]/50 bg-[#020305] px-3 text-xs font-medium text-white focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(selected.id)}
                    aria-label={`Delete inquiry from ${selected.fullName}`}
                    className="inline-flex h-[38px] items-center gap-1.5 rounded-lg border border-red-500/30 px-3 text-xs text-red-300 hover:bg-red-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div className="rounded-lg border border-white/10 bg-[#020305] p-3.5">
                  <span className="text-xs text-[#DCE5EF]/60">Email</span>
                  <div className="mt-1 flex items-center gap-2 text-white">
                    <Mail className="h-3.5 w-3.5 text-[#008CFF]" />
                    <span className="break-all">{selected.email}</span>
                  </div>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#020305] p-3.5">
                  <span className="text-xs text-[#DCE5EF]/60">Phone / WhatsApp</span>
                  <div className="mt-1 flex items-center gap-2 text-white tabular-nums">
                    <Phone className="h-3.5 w-3.5 text-[#008CFF]" />
                    <span>{selected.phone}</span>
                  </div>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#020305] p-3.5">
                  <span className="text-xs text-[#DCE5EF]/60">Service Required</span>
                  <p className="mt-1 font-medium text-[#BFEAFF]">{selected.serviceRequired}</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#020305] p-3.5">
                  <span className="text-xs text-[#DCE5EF]/60">Budget & Timeline</span>
                  <p className="mt-1 text-white">
                    {selected.estimatedBudget} · {selected.startTimeline}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-white/10 bg-[#020305] p-4">
                <span className="text-xs font-medium text-[#DCE5EF]/60">Project Description</span>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#DCE5EF]">
                  {selected.description}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
