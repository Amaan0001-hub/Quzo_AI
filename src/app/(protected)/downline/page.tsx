"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useCommunityStore } from "@/store/community.store";

const DownlineAffilates = () => {
  const router = useRouter();
  const { leftRightData, loading, error, fetchLeftRightData } = useCommunityStore();

  const [selectedLevel, setSelectedLevel] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25;

  // ---------------- FETCH DATA (shared by mount + submit + reset) ----------------
  const fetchDownlineData = (lvl: string) => {
    fetchLeftRightData({
      uRank: "",
      lvl: lvl,
      statusId: ""
    });
  };

  // ---------------- INITIAL LOAD (only once on mount, no filters) ----------------
  useEffect(() => {
    fetchDownlineData("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------- LEVEL CHANGE HANDLER (auto-filter on change) ----------------
  const handleLevelChange = (value: string) => {
    setSelectedLevel(value);
    setCurrentPage(1);
    fetchDownlineData(value);
  };

  // ---------------- RESET HANDLER ----------------
  const handleReset = () => {
    setSearchTerm("");
    setSelectedLevel("");
    setCurrentPage(1);
    fetchDownlineData("");
  };

  // ---------------- CLEAN TABLE DATA ----------------
  const rawData = Array.isArray(leftRightData) ? leftRightData : [];

  // NOTE: level filtering ab server-side (Submit button) se hota hai.
  // Sirf search client-side rehta hai kyunki wo turant filter hona chahiye.
  const filteredData = rawData.filter((node) => {
    const s = searchTerm.toLowerCase();
    const matchesSearch = node.Name?.toLowerCase().includes(s) || node.Loginid?.toLowerCase().includes(s);
    return matchesSearch;
  });

  // Total pages
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  // Paginated data
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const getVisiblePages = (): (number | string)[] => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    let start = Math.max(currentPage - 2, 1);
    const end = Math.min(start + maxVisible - 1, totalPages);

    if (end - start < maxVisible - 1) {
      start = Math.max(end - maxVisible + 1, 1);
    }

    if (start > 1) pages.push(1);
    if (start > 2) pages.push("...");

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (end < totalPages - 1) pages.push("...");
    if (end < totalPages) pages.push(totalPages);

    return pages;
  };

  return (
    <>
      {/* Page wrapper — light: soft blue-tinted bg, dark: near-black */}
      <div className="min-h-screen bg-[#F5F4FF] dark:bg-gray-950 transition-colors duration-300">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* Back */}
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 px-4 py-2 mb-8 text-sm font-medium text-[#534AB7] dark:text-blue-300 bg-white dark:bg-gray-900 border border-[#E0DEFC] dark:border-gray-800 rounded-lg hover:bg-[#EEEDFE] dark:hover:bg-gray-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-[#1a1a2e] dark:text-white">
              Downline Affiliates
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <span className="h-px w-10 bg-[#534AB7] dark:bg-blue-400" />
              <p className="text-sm text-[#5F5E5A] dark:text-gray-400">
                View and manage your team members
              </p>
            </div>
          </div>

          {/* Card */}
          <div className="bg-white dark:bg-gray-900 border border-[#E0DEFC] dark:border-gray-800 rounded-2xl p-5">
            {/* Filters Container */}
            <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
              {/* Left Side */}
              <div className="flex items-end gap-4 flex-wrap">
                {/* Level */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-[#2C2C2A] dark:text-gray-300">Select Level</label>
                  <select
                    className="px-3 py-2 border border-[#E0DEFC] dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800 text-[#1a1a2e] dark:text-white focus:border-[#534AB7] focus:ring-2 focus:ring-[#534AB7]/20 outline-none transition-all"
                    value={selectedLevel}
                    onChange={(e) => handleLevelChange(e.target.value)}
                  >
                    <option value="">All</option>
                    {Array.from({ length: 50 }, (_, i) => (
                      <option key={i + 1} value={String(i + 1)}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Reset */}
                <button
                  onClick={handleReset}
                  className="px-4 py-2 bg-[#EEEDFE] text-[#534AB7] dark:bg-blue-900/30 dark:text-blue-300 rounded-lg text-sm hover:bg-[#E0DEFC] dark:hover:bg-blue-900/50 transition-all"
                >
                  Reset
                </button>
              </div>

              {/* Right Side - Search */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-[#2C2C2A] dark:text-gray-300">Search</label>
                <input
                  type="text"
                  placeholder="Search by Name, Login ID"
                  className="px-3 py-2 border border-[#E0DEFC] dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800 text-[#1a1a2e] dark:text-white placeholder-[#5F5E5A] focus:border-[#534AB7] focus:ring-2 focus:ring-[#534AB7]/20 outline-none transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mb-4 rounded-lg bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900 px-3 py-2 text-sm text-orange-700 dark:text-orange-300"
              >
                {error}
              </p>
            )}

            {/* TABLE */}
            <div className="overflow-x-auto rounded-xl border border-[#E0DEFC] dark:border-gray-700">
              <table className="min-w-full">
                <thead className="bg-[#F5F4FF] dark:bg-gray-800">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-[#2C2C2A] dark:text-gray-300 uppercase whitespace-nowrap rounded-tl-lg">S. No.</th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-[#2C2C2A] dark:text-gray-300 uppercase whitespace-nowrap">Login ID</th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-[#2C2C2A] dark:text-gray-300 uppercase whitespace-nowrap">Country Flag</th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-[#2C2C2A] dark:text-gray-300 uppercase whitespace-nowrap">Name</th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-[#2C2C2A] dark:text-gray-300 uppercase whitespace-nowrap">Reg Date</th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-[#2C2C2A] dark:text-gray-300 uppercase whitespace-nowrap">Topup Date</th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-[#2C2C2A] dark:text-gray-300 uppercase whitespace-nowrap">License Amount</th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-[#2C2C2A] dark:text-gray-300 uppercase whitespace-nowrap">Team Business</th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-[#2C2C2A] dark:text-gray-300 uppercase whitespace-nowrap rounded-tr-lg">Status</th>
                  </tr>
                </thead>

                <tbody className="bg-white dark:bg-gray-900 divide-y divide-[#E0DEFC] dark:divide-gray-700">
                  {loading && (
                    <tr>
                      <td colSpan={10} className="text-center p-8 text-[#5F5E5A] dark:text-gray-400">
                        Loading...
                      </td>
                    </tr>
                  )}

                  {!loading && filteredData.length === 0 && (
                    <tr>
                      <td colSpan={10} className="text-center p-8 text-[#5F5E5A] dark:text-gray-400">
                        No Data Found
                      </td>
                    </tr>
                  )}

                  {displayData.map((node, index) => (
                    <tr
                      key={index}
                      className="transition-colors hover:bg-[#F5F4FF] dark:hover:bg-gray-800"
                    >
                      <td className="px-4 py-3 text-sm text-[#1a1a2e] dark:text-gray-100 whitespace-nowrap">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>

                      <td className="px-4 py-3 text-sm text-[#1a1a2e] dark:text-gray-100 whitespace-nowrap">
                        {node.Loginid || "-"}
                      </td>
                      <td className="px-4 py-3 text-sm whitespace-nowrap dark:text-gray-100">
                        {node.CountryFlag ? (
                          <div className="flex items-center gap-2">
                            <img
                              src={node.CountryFlag}
                              alt={node.Country_Name}
                              className="w-6 h-4 object-cover rounded"
                            />
                            <span className="text-xs text-[#1a1a2e] dark:text-gray-300">{node.Country_Name || "-"}</span>
                          </div>
                        ) : (
                          "-"
                        )}
                      </td>

                      <td className="px-4 py-3 text-sm text-[#1a1a2e] dark:text-gray-100 whitespace-nowrap">
                        {node.Name || "-"}
                      </td>

                      <td className="px-4 py-3 text-sm text-[#1a1a2e] dark:text-gray-100 whitespace-nowrap">
                        {node.RegDate || "-"}
                      </td>

                      <td className="px-4 py-3 text-sm text-[#1a1a2e] dark:text-gray-100 whitespace-nowrap">
                        {node.TopupDate || "-"}
                      </td>

                      <td className="px-4 py-3 text-sm text-[#1a1a2e] dark:text-gray-100 whitespace-nowrap">
                        {(node.Package ?? 0) > 0 ? `$${node.Package}` : "$0"}
                      </td>

                      <td className="px-4 py-3 text-sm text-[#1a1a2e] dark:text-gray-100 whitespace-nowrap">
                        {(node.TeamBusiness ?? 0) > 0 ? `$${node.TeamBusiness}` : "$0"}
                      </td>

                      <td className="px-4 py-3 text-sm whitespace-nowrap dark:text-gray-100">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border ${
                            node.Topup === "Activated"
                              ? "text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900/40 border-green-200 dark:border-green-700/50"
                              : "text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900/40 border-red-200 dark:border-red-700/50"
                          }`}
                        >
                          {node.Topup || "-"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
                {/* Previous */}
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                  className="px-4 py-2 text-sm border border-[#E0DEFC] dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-[#1a1a2e] dark:text-gray-100 disabled:opacity-50 hover:border-[#534AB7] dark:hover:border-blue-500 transition-all"
                >
                  Previous
                </button>

                {getVisiblePages().map((page, index) =>
                  page === "..." ? (
                    <span key={`ellipsis-${index}`} className="px-2 text-[#5F5E5A] dark:text-gray-400">
                      ...
                    </span>
                  ) : (
                    <button
                      key={`page-${page}-${index}`}
                      onClick={() => typeof page === "number" && setCurrentPage(page)}
                      className={`px-4 py-2 text-sm rounded-lg border transition-all ${
                        typeof page === "number" && currentPage === page
                          ? "bg-[#534AB7] text-white border-[#534AB7] dark:bg-blue-600 dark:border-blue-600"
                          : "bg-white text-[#1a1a2e] border-[#E0DEFC] hover:bg-[#F5F4FF] dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700"
                        }`}
                    >
                      {page}
                    </button>
                  ),
                )}

                {/* Next */}
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  className="px-4 py-2 text-sm border border-[#E0DEFC] dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-[#1a1a2e] dark:text-gray-100 disabled:opacity-50 hover:border-[#534AB7] dark:hover:border-blue-500 transition-all"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default DownlineAffilates;
