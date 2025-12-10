"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { FiSearch, FiArrowLeft, FiRefreshCw } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SearchLogsPage() {
  const router = useRouter();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

  useEffect(() => {
    fetchLogs();
  }, [page, searchQuery]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      const params = new URLSearchParams({
        page: page.toString(),
        limit: "50",
      });

      if (searchQuery.trim()) {
        params.append("search", searchQuery.trim());
      }

      const response = await axios.get(
        `${baseUrl}/api/search-logs/?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data && response.data.success) {
        setLogs(response.data.logs || []);

        if (response.data.pagination) {
          setTotalPages(response.data.pagination.pages || 1);
          setTotal(response.data.pagination.total || 0);
        }
      }
    } catch (error) {
      console.error("Error fetching search logs:", error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setPage(1);
    fetchLogs();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={() => router.push("/admin")}
                className="flex items-center gap-2"
              >
                <FiArrowLeft /> Back
              </Button>
              <h1 className="text-3xl font-bold text-gray-800">Search Logs</h1>
            </div>

            <Button
              onClick={handleRefresh}
              className="flex items-center gap-2"
              disabled={loading}
            >
              <FiRefreshCw className={loading ? "animate-spin" : ""} />
              Refresh
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search logs by query..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Total Logs</p>
              <p className="text-2xl font-bold text-blue-700">{total}</p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Current Page</p>
              <p className="text-2xl font-bold text-green-700">
                {page} / {totalPages}
              </p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Showing</p>
              <p className="text-2xl font-bold text-purple-700">
                {logs.length} logs
              </p>
            </div>
          </div>
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500">
              Loading search logs...
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              No search logs found
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold">Query</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold">User</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold">IP</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold">
                        User Agent
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold">
                        Date & Time
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-200">
                    {logs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900">
                          {log.query}
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {log.user_name || "Anonymous"}
                        </td>
                        <td className="px-6 py-4 text-gray-600 text-sm">
                          {log.ip_address || "N/A"}
                        </td>
                        <td className="px-6 py-4 text-gray-600 text-sm max-w-xs truncate">
                          {log.user_agent || "N/A"}
                        </td>
                        <td className="px-6 py-4 text-gray-600 text-sm">
                          {log.created_at
                            ? new Date(log.created_at).toLocaleString()
                            : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="p-4 border-t border-gray-200 flex items-center justify-between">
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>

                  <span className="text-gray-600">
                    Page {page} of {totalPages}
                  </span>

                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
}
