"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const AVAILABLE_ICONS = ["Cloud", "Shield", "Award", "Database", "Code", "Building"];

export default function PopularProvidersAdmin() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    icon: "Cloud",
    slug: "",
    meta_title: "",
    meta_keywords: "",
    meta_description: "",
    order: 0,
    is_active: true
  });
  
  useEffect(() => {
    fetchProviders();
  }, []);
  
  const fetchProviders = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/providers/admin/list/`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        }
      });
      
      const data = await res.json();
      
      if (data.success) {
        setProviders(data.data);
      }
    } catch (error) {
      console.error("Error fetching providers:", error);
    }
  };
  
  const resetForm = () => {
    setFormData({
      name: "",
      icon: "Cloud",
      slug: "",
      meta_title: "",
      meta_keywords: "",
      meta_description: "",
      order: 0,
      is_active: true
    });
    setEditing(null);
  };
  
  const handleEdit = (provider) => {
    setEditing(provider);
    setFormData({
      name: provider.name || "",
      icon: provider.icon || "Cloud",
      slug: provider.slug || "",
      meta_title: provider.meta_title || "",
      meta_keywords: provider.meta_keywords || "",
      meta_description: provider.meta_description || "",
      order: provider.order || 0,
      is_active: provider.is_active !== false
    });
    setDialogOpen(true);
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    
    // Auto-generate slug if empty
    if (!formData.slug && formData.name) {
      formData.slug = formData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }
    
    try {
      const url = editing
        ? `${API_BASE_URL}/api/providers/admin/${editing.id}/update/`
        : `${API_BASE_URL}/api/providers/admin/create/`;
      
      const res = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      
      if (data.success || res.ok) {
        setMessage(`Provider ${editing ? 'updated' : 'created'} successfully! ✅`);
        setDialogOpen(false);
        resetForm();
        fetchProviders();
        setTimeout(() => setMessage(""), 3000);
      } else {
        setMessage("Error: " + (data.error || "Failed to save"));
      }
    } catch (err) {
      setMessage("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleDelete = async (providerId) => {
    if (!confirm("Are you sure you want to delete this provider?")) return;
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/providers/admin/${providerId}/delete/`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        }
      });
      
      const data = await res.json();
      
      if (data.success) {
        setMessage("Provider deleted successfully! ✅");
        fetchProviders();
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (error) {
      setMessage("Error deleting: " + error.message);
    }
  };
  
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#0C1A35]">Popular Providers Management</h1>
          <p className="text-[#0C1A35]/60 mt-1">Manage certification providers shown on home page</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => window.open("/", "_blank")}
            variant="outline"
            className="gap-2"
          >
            <Eye className="w-4 h-4" />
            Preview
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" onClick={resetForm}>
                <Plus className="w-4 h-4" />
                Add Provider
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editing ? "Edit Provider" : "Add New Provider"}
                </DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Basic Info */}
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Provider Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="AWS, Microsoft Azure, Cisco, etc."
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="icon">Icon *</Label>
                    <Select value={formData.icon} onValueChange={(val) => setFormData({...formData, icon: val})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {AVAILABLE_ICONS.map((icon) => (
                          <SelectItem key={icon} value={icon}>
                            {icon}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-500 mt-1">Icon displayed on home page</p>
                  </div>
                  
                  <div>
                    <Label htmlFor="slug">URL Slug *</Label>
                    <Input
                      id="slug"
                      value={formData.slug}
                      onChange={(e) => setFormData({...formData, slug: e.target.value})}
                      placeholder="aws, azure, cisco (auto-generated if empty)"
                    />
                    <p className="text-sm text-gray-500 mt-1">SEO-friendly URL (lowercase, hyphens only)</p>
                  </div>
                  
                  <div>
                    <Label htmlFor="order">Display Order</Label>
                    <Input
                      id="order"
                      type="number"
                      value={formData.order}
                      onChange={(e) => setFormData({...formData, order: parseInt(e.target.value) || 0})}
                      placeholder="0"
                    />
                    <p className="text-sm text-gray-500 mt-1">Lower numbers appear first</p>
                  </div>
                </div>
                
                {/* SEO Fields */}
                <div className="border-t pt-4 space-y-4">
                  <h3 className="font-semibold">SEO Settings (Optional)</h3>
                  
                  <div>
                    <Label htmlFor="meta_title">Meta Title</Label>
                    <Input
                      id="meta_title"
                      value={formData.meta_title}
                      onChange={(e) => setFormData({...formData, meta_title: e.target.value})}
                      placeholder="AWS Certification Practice Exams"
                    />
                    <p className="text-sm text-gray-500 mt-1">Recommended: 50-60 characters</p>
                  </div>
                  
                  <div>
                    <Label htmlFor="meta_keywords">Meta Keywords</Label>
                    <Input
                      id="meta_keywords"
                      value={formData.meta_keywords}
                      onChange={(e) => setFormData({...formData, meta_keywords: e.target.value})}
                      placeholder="AWS, certification, cloud computing"
                    />
                    <p className="text-sm text-gray-500 mt-1">Comma-separated keywords</p>
                  </div>
                  
                  <div>
                    <Label htmlFor="meta_description">Meta Description</Label>
                    <Textarea
                      id="meta_description"
                      value={formData.meta_description}
                      onChange={(e) => setFormData({...formData, meta_description: e.target.value})}
                      placeholder="Practice questions for AWS certification exams..."
                      rows={3}
                    />
                    <p className="text-sm text-gray-500 mt-1">Recommended: 150-160 characters</p>
                  </div>
                </div>
                
                <div className="flex gap-2 pt-4">
                  <Button type="submit" disabled={loading} className="flex-1">
                    {loading ? "Saving..." : (editing ? "Update Provider" : "Create Provider")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setDialogOpen(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      {message && (
        <div className={`p-4 rounded-lg mb-6 ${message.includes("✅") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
          {message}
        </div>
      )}
      
      {/* Providers Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Providers ({providers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Icon</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {providers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    No providers found. Click "Add Provider" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                providers.map((provider) => (
                  <TableRow key={provider.id}>
                    <TableCell>{provider.order}</TableCell>
                    <TableCell className="font-medium">{provider.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{provider.icon}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">{provider.slug}</TableCell>
                    <TableCell>
                      <Badge variant={provider.is_active ? "default" : "secondary"}>
                        {provider.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(provider)}
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(provider.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Preview Section */}
      {providers.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Preview (How it appears on home page)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {providers.filter(p => p.is_active).slice(0, 10).map((provider) => (
                <div
                  key={provider.id}
                  className="p-6 flex flex-col items-center justify-center gap-3 border border-gray-200 rounded-lg hover:shadow-md transition-shadow bg-white"
                >
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                    <span className="text-2xl">
                      {provider.icon === "Cloud" && "☁️"}
                      {provider.icon === "Shield" && "🛡️"}
                      {provider.icon === "Award" && "🏆"}
                      {provider.icon === "Database" && "🗄️"}
                      {provider.icon === "Code" && "💻"}
                      {provider.icon === "Building" && "🏢"}
                    </span>
                  </div>
                  <span className="font-semibold text-center text-sm">
                    {provider.name}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

