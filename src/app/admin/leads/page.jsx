"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import {
  Phone,
  Mail,
  Trash2,
  FileText,
  Calendar,
  CheckCircle2,
  XCircle,
  Search,
  Gift,
} from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function LeadsPage() {
  const { token } = useAuth();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedLead, setSelectedLead] = useState(null);
  const [notes, setNotes] = useState("");
  const [showNotesDialog, setShowNotesDialog] = useState(false);
  const [showCouponDialog, setShowCouponDialog] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [coupons, setCoupons] = useState([]);

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

  useEffect(() => {
    fetchLeads();
    fetchCoupons();
  }, [statusFilter, token]);

  const fetchCoupons = async () => {
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/reviews/admin/coupons/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setCoupons(data.coupons || []);
        }
      }
    } catch (err) {
      console.error("Error fetching coupons:", err);
    }
  };

  const assignCouponToLead = async (leadId) => {
    if (!token || !couponCode.trim()) {
      alert("Please enter a coupon code");
      return;
    }

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/reviews/admin/coupons/assign/lead/${leadId}/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            coupon_code: couponCode.toUpperCase().trim(),
          }),
        }
      );

      const data = await res.json();
      if (data.success) {
        alert(`Coupon ${couponCode.toUpperCase()} assigned successfully!`);
        setShowCouponDialog(false);
        setCouponCode("");
        fetchLeads();
      } else {
        alert(data.message || "Failed to assign coupon");
      }
    } catch (err) {
      console.error("Error assigning coupon:", err);
      alert("Failed to assign coupon");
    }
  };

  const fetchLeads = async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const url =
        statusFilter === "all"
          ? `${API_BASE_URL}/api/leads/`
          : `${API_BASE_URL}/api/leads/?status=${statusFilter}`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to fetch leads");

      const data = await res.json();
      if (data.success) {
        setLeads(data.leads || []);
      } else {
        throw new Error(data.message || "Failed to fetch leads");
      }
    } catch (err) {
      setError(err.message || "Failed to load leads");
      console.error("Error fetching leads:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateLeadStatus = async (leadId, newStatus, leadNotes) => {
    if (!token) return;

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/leads/${leadId}/update/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: newStatus,
            notes: leadNotes || notes,
          }),
        }
      );

      const data = await res.json();
      if (data.success) {
        fetchLeads();
        setShowNotesDialog(false);
        setNotes("");
      } else {
        alert(data.message || "Failed to update lead");
      }
    } catch (err) {
      console.error("Error updating lead:", err);
      alert("Failed to update lead");
    }
  };

  const deleteLead = async (leadId) => {
    if (!token || !confirm("Are you sure you want to delete this lead?")) return;

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/leads/${leadId}/delete/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      if (data.success) {
        fetchLeads();
      } else {
        alert(data.message || "Failed to delete lead");
      }
    } catch (err) {
      console.error("Error deleting lead:", err);
      alert("Failed to delete lead");
    }
  };

  const openNotesDialog = (lead) => {
    setSelectedLead(lead);
    setNotes(lead.notes || "");
    setShowNotesDialog(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "new":
        return "bg-blue-100 text-blue-800";
      case "contacted":
        return "bg-yellow-100 text-yellow-800";
      case "converted":
        return "bg-green-100 text-green-800";
      case "closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredLeads =
    statusFilter === "all"
      ? leads
      : leads.filter((lead) => lead.status === statusFilter);

  const stats = {
    total: leads.length,
    new: leads.filter((l) => l.status === "new").length,
    contacted: leads.filter((l) => l.status === "contacted").length,
    converted: leads.filter((l) => l.status === "converted").length,
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-500 text-lg">
        Loading leads...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-8">
      <div className="max-w-7xl mx-auto">
        <motion.h2
          className="text-4xl font-bold mb-8 text-gray-900"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Lead Management
        </motion.h2>

        {/* --- STATS --- */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-gray-900">
                {stats.total}
              </div>
              <div className="text-sm text-gray-600 mt-1">Total Leads</div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-blue-600">{stats.new}</div>
              <div className="text-sm text-gray-600 mt-1">New</div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-yellow-600">
                {stats.contacted}
              </div>
              <div className="text-sm text-gray-600 mt-1">Contacted</div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-green-600">
                {stats.converted}
              </div>
              <div className="text-sm text-gray-600 mt-1">Converted</div>
            </CardContent>
          </Card>
        </div>

        {/* FILTER */}
        <div className="mb-6 flex gap-4 items-center">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Leads</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="converted">Converted</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* --- LEADS LIST --- */}
        {filteredLeads.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center text-gray-500">
              No leads found
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredLeads.map((lead, index) => (
              <motion.div
                key={lead.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      {/* LEFT SIDE */}
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3">
                          <h3 className="text-xl font-bold text-gray-900">
                            {lead.name}
                          </h3>

                          <Badge
                            className={`${getStatusColor(
                              lead.status
                            )} font-semibold`}
                          >
                            {lead.status.charAt(0).toUpperCase() +
                              lead.status.slice(1)}
                          </Badge>

                          {lead.is_enrolled && (
                            <Badge className="bg-green-100 text-green-800 font-semibold flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              Enrolled
                            </Badge>
                          )}

                          {lead.is_enrolled === false && (
                            <Badge className="bg-gray-100 text-gray-600 font-semibold flex items-center gap-1">
                              <XCircle className="h-3 w-3" />
                              Not Enrolled
                            </Badge>
                          )}
                        </div>

                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-gray-700">
                            <Mail className="h-4 w-4 text-gray-500" />
                            <a
                              href={`mailto:${lead.email}`}
                              className="hover:text-blue-600 hover:underline"
                            >
                              {lead.email}
                            </a>
                          </div>

                          <div className="flex items-center gap-2 text-gray-700">
                            <Phone className="h-4 w-4 text-gray-500" />
                            <a
                              href={`https://wa.me/${lead.whatsapp_number.replace(
                                /[^0-9]/g,
                                ""
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-green-600 hover:underline"
                            >
                              {lead.whatsapp_number}
                            </a>
                          </div>

                          <div className="flex items-center gap-2 text-gray-700">
                            <FileText className="h-4 w-4 text-gray-500" />
                            <span className="font-medium">
                              Course:{" "}
                              <span className="font-normal">{lead.course}</span>
                            </span>
                          </div>

                          {lead.search_query && (
                            <div className="flex items-center gap-2 text-gray-700 bg-blue-50 p-2 rounded-lg border border-blue-100">
                              <Search className="h-4 w-4 text-blue-600" />
                              <span className="font-medium">
                                Searched:{" "}
                                <span className="text-blue-700">
                                  "{lead.search_query}"
                                </span>
                              </span>
                            </div>
                          )}

                          {lead.is_enrolled && lead.enrollment_info && (
                            <div className="flex items-center gap-2 text-sm bg-green-50 p-2 rounded-lg border border-green-200">
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                              <span className="text-gray-700">
                                <span className="font-semibold text-green-700">
                                  Enrolled:{" "}
                                </span>
                                <span className="text-green-800">
                                  {lead.enrollment_info.course_name}
                                </span>
                                {lead.enrollment_info.status === "expired" && (
                                  <span className="text-red-600 ml-2 font-medium">
                                    (Expired)
                                  </span>
                                )}
                              </span>
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-gray-500 text-xs">
                            <Calendar className="h-3 w-3" />
                            <span>{formatDate(lead.created_at)}</span>
                          </div>
                        </div>
                      </div>

                      {/* RIGHT SIDE ACTION BUTTONS */}
                      <div className="flex flex-col gap-2 min-w-[200px]">
                        <div className="flex flex-col gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateLeadStatus(lead.id, "contacted")
                            }
                            className="w-full"
                          >
                            Mark Contacted
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateLeadStatus(lead.id, "converted")
                            }
                            className="w-full"
                          >
                            Mark Converted
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateLeadStatus(lead.id, "closed")}
                            className="w-full"
                          >
                            Close
                          </Button>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openNotesDialog(lead)}
                            className="flex-1"
                          >
                            <FileText className="h-4 w-4 mr-1" />
                            Notes
                          </Button>

                          {!lead.is_enrolled && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedLead(lead);
                                setShowCouponDialog(true);
                              }}
                              className="flex-1"
                            >
                              <Gift className="h-4 w-4 mr-1" />
                              Assign Coupon
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deleteLead(lead.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* NOTES DIALOG */}
        <Dialog open={showNotesDialog} onOpenChange={setShowNotesDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Add/Edit Notes - {selectedLead?.name}
              </DialogTitle>
              <DialogDescription>
                Add notes about your interaction with this lead
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <Textarea
                placeholder="Enter notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={6}
              />

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowNotesDialog(false)}>
                  Cancel
                </Button>

                <Button
                  onClick={() => {
                    if (selectedLead) {
                      updateLeadStatus(
                        selectedLead.id,
                        selectedLead.status,
                        notes
                      );
                    }
                  }}
                >
                  Save Notes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* COUPON ASSIGN DIALOG */}
        <Dialog open={showCouponDialog} onOpenChange={setShowCouponDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Assign Coupon to {selectedLead?.name}
              </DialogTitle>
              <DialogDescription>
                Assign a coupon code to this lead. They can use it when enrolling.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label>Coupon Code *</Label>
                <Input
                  value={couponCode}
                  onChange={(e) =>
                    setCouponCode(e.target.value.toUpperCase())
                  }
                  placeholder="Enter coupon code"
                  list="coupon-list"
                />

                <datalist id="coupon-list">
                  {coupons.map((coupon) => (
                    <option key={coupon.code} value={coupon.code}>
                      {coupon.code} - {coupon.discount_value}
                      {coupon.discount_type === "percentage" ? "%" : "₹"}
                    </option>
                  ))}
                </datalist>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowCouponDialog(false);
                    setCouponCode("");
                  }}
                >
                  Cancel
                </Button>

                <Button
                  onClick={() => {
                    if (selectedLead) {
                      assignCouponToLead(selectedLead.id);
                    }
                  }}
                >
                  Assign Coupon
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
