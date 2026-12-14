"use client";

import { useEffect, useState } from "react";
import { fetchAuthApi } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { FileText, Printer, Receipt, X } from "lucide-react";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import Link from "next/link";
import { PageStatus } from "@/shared/components/feedback/page-status";

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  useEffect(() => {
    fetchInvoices();
  }, []);

  async function fetchInvoices() {
    try {
      const res = await fetchAuthApi("/api/v2/bookings?status=Completed");
      if (res.success && res.data) {
        setInvoices(res.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const handlePrintInvoice = (inv: any) => {
    setSelectedInvoice(inv);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  if (loading) return <PageStatus message="Loading invoices..." className="min-h-[70vh]" />;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="text-gray-500">View and download invoices for your completed services</p>
        </div>
      </div>

      <div className="space-y-4">
        {invoices.length > 0 ? (
          invoices.map((inv) => {
            const invoiceNumber = `INV-${inv._id.slice(-6).toUpperCase()}`;
            const amount = inv.totalAmount || inv.amount || 0;
            const gst = amount * 0.18; // 18% dummy GST calculation

            return (
              <Card key={inv._id} className="p-6 rounded-2xl shadow-sm border-gray-100 bg-white hover:shadow-md transition">
                <div className="flex flex-col md:flex-row justify-between gap-6">
                  
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <Receipt size={24} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{invoiceNumber}</h3>
                        <p className="text-sm text-gray-500 font-medium">{inv.serviceName || inv.title || 'Service Booking'}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Date</span>
                        <span className="text-sm text-gray-800 font-medium">{formatDateTime(inv.completedAt || inv.updatedAt || inv.createdAt)}</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Booking ID</span>
                        <span className="text-sm text-gray-800 font-medium">#{inv._id.slice(-8).toUpperCase()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col md:items-end justify-between gap-4 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6 shrink-0">
                    <div className="flex flex-col md:items-end gap-1">
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold w-fit">
                        Paid
                      </span>
                      <span className="text-2xl font-black text-gray-900 mt-2">
                        {formatCurrency(amount)}
                      </span>
                      <span className="text-xs text-gray-400 font-medium">Includes {formatCurrency(gst)} GST</span>
                    </div>
                    
                    <button 
                      onClick={() => handlePrintInvoice(inv)}
                      className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold text-sm rounded-lg transition print:hidden"
                    >
                      <Printer size={16} /> Print / Download PDF
                    </button>
                  </div>

                </div>
              </Card>
            );
          })
        ) : (
          <Card className="p-12 text-center border-dashed border-2 border-gray-200">
            <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-4">
              <FileText size={32} className="text-gray-300" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1">No invoices found</h3>
            <p className="text-gray-500 text-sm">You don't have any completed services yet.</p>
            <Link href="/services" className="inline-block mt-4 text-indigo-600 font-bold hover:underline">
              Book a Service &rarr;
            </Link>
          </Card>
        )}
      </div>

      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 print:static print:bg-transparent print:p-0">
          <Card className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-gray-200 print:shadow-none print:border-0">
            <div className="flex justify-between items-start pb-3 border-b border-gray-100">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Tax Invoice
                </span>
                <h3 className="text-xl font-black text-gray-900 mt-1">
                  INV-{selectedInvoice._id.slice(-6).toUpperCase()}
                </h3>
                <p className="text-xs text-gray-500">
                  Booking {selectedInvoice.bookingNumber || `#${selectedInvoice._id.slice(-8).toUpperCase()}`}
                </p>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full print:hidden"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Service</span>
                <span className="font-bold text-slate-900">{selectedInvoice.serviceName || selectedInvoice.title || "Service Booking"}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Completed Date</span>
                <span className="font-semibold text-slate-900">{formatDateTime(selectedInvoice.completedAt || selectedInvoice.updatedAt || selectedInvoice.createdAt)}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Technician</span>
                <span className="font-semibold text-slate-900">{selectedInvoice.assignedTechnician?.name || "TechBes Certified Technician"}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Amount Paid</span>
                <span className="font-black text-emerald-700">{formatCurrency(selectedInvoice.totalAmount || selectedInvoice.amount || 0)}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2 print:hidden">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-slate-900 hover:bg-black text-white font-bold rounded-xl text-xs py-2.5 flex items-center justify-center gap-1.5"
              >
                <Printer size={14} /> Print / Save as PDF
              </button>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="flex-1 border border-gray-200 rounded-xl text-xs font-bold py-2.5"
              >
                Close
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
