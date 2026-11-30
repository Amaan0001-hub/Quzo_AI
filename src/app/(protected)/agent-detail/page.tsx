"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PageLoader } from "@/components/common/PageLoader";
import LeaseModal from "@/app/components/LeaseModal";
import { RiSettings4Line } from "react-icons/ri";
import { FileText, Gift, CheckCircle, Sparkles, ArrowLeft, Shield, Clock3, CheckCircle2 } from "lucide-react";

interface ProductDetail {
  Id: number;
  ProductId: string;
  CategoryId: string;
  CategoryName: string;
  SubCategoryId: string;
  SubCategoryName: string | null;
  SubCategoryTypeId: string;
  SubCategoryTypeName: string;
  ProductName: string;
  SubName: string;
  Description: string;
  Rating: number;
  CreatedDate: string;
  UpdatedDate: string | null;
  Status: string;
  Active: boolean;
  ImageUrl: string | null;
  ImageUrls: string[] | null;
  Specification: string | null;
  AgentCaps?: { AgentCapName: string }[];
  Price?: number;
  Toatalmonth?: number;
  TotalReturn?: number;
  WeeklyReturn?: number;
  Unit?: string;
}

function AgentDetailContent() {
  const searchParams = useSearchParams();
  const productId = searchParams.get("id");
  const router = useRouter();
  const [mainImage, setMainImage] = useState<string | null>(null);
  const [thumbnailImages, setThumbnailImages] = useState<string[]>([]);
  const [productDetail, setProductDetail] = useState<ProductDetail | null>(null);
  console.log("TYTY", productId);
  const [loading, setLoading] = useState(true);
  const [showLeaseModal, setShowLeaseModal] = useState(false);

  useEffect(() => {
    const fetchProductDetail = async () => {
      if (!productId) return;

      try {
        const response = await fetch(`/api/FundManager/getAllProductDetails?id=${productId}`);
        const data = await response.json();

        if (data.statusCode === 200 && data.data) {
          setProductDetail(data.data[0]);
          if (data.data[0]?.ImageUrls?.length > 0) {
            setMainImage(data.data[0].ImageUrls[0]);
            setThumbnailImages(data.data[0].ImageUrls);
          } else if (data.data[0]?.ImageUrl) {
            setMainImage(data.data[0].ImageUrl);
            setThumbnailImages([data.data[0].ImageUrl]);
          }
        }
      } catch (error) {
        console.error("Failed to fetch product detail:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetail();
  }, [productId]);

  const statusIsAvailable = productDetail?.Status === "Active";

  if (loading) {
    return <PageLoader />;
  }

  if (!productDetail) {
    return (
      <div className="min-h-screen bg-[#F5F4FF] dark:bg-gray-950 flex items-center justify-center">
        <p className="text-[#5F5E5A] dark:text-gray-400">Product not found</p>
      </div>
    );
  }

  return (
    <>
      {showLeaseModal && (
        <LeaseModal
          agent={{
            productId: productDetail.ProductId,
            productName: productDetail.ProductName,
            imageUrl: productDetail.ImageUrls?.[0] || productDetail.ImageUrl || "/fallback-image.jpg",
            price: productDetail.Price,
            toatalmonth: productDetail.Toatalmonth,
            totalReturn: productDetail.TotalReturn,
            weeklyReturn: productDetail.WeeklyReturn,
            subName: productDetail.SubName,
            unit: productDetail.Unit,
            categoryName: productDetail.CategoryName,
            status: productDetail.Status,
            rating: productDetail.Rating,
          }}
          onClose={() => setShowLeaseModal(false)}
          productId={productDetail.ProductId}
          month={productDetail.Toatalmonth?.toString() || "0"}
        />
      )}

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

          {/* Main grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

            {/* ── Gallery ── */}
            <div className="lg:sticky lg:top-8 space-y-3">
              <div className="relative bg-white dark:bg-gray-900 border border-[#E0DEFC] dark:border-gray-900 rounded-2xl overflow-hidden">
                {mainImage ? (
                  <img src={mainImage} alt={productDetail.ProductName} className="w-full h-[340px] object-contain p-5" />
                ) : (
                  <div className="flex items-center justify-center h-[340px] bg-[#F5F4FF] dark:bg-gray-800">
                    <PageLoader />
                  </div>
                )}
                {/* Status badge */}
                <span
                  className={`absolute top-3 right-3 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-md backdrop-blur-sm ${statusIsAvailable
                      ? "bg-green-500 text-white border border-green-500"
                      : "bg-white/95 text-orange-600 border border-orange-200 dark:bg-zinc-900/95 dark:border-orange-500/30 dark:text-orange-300"
                    }`}
                >
                  {statusIsAvailable ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Clock3 className="h-3.5 w-3.5" />
                  )}
                  {productDetail.Status}
                </span>
                {/* Type badge */}
                <span className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 bg-[#EEEDFE] dark:bg-blue-900/30 text-[#3C3489] dark:text-blue-300 rounded-lg text-xs font-medium">
                  <Sparkles className="w-3 h-3" />
                  Subscribe Agent
                </span>
              </div>

              {/* Thumbnails */}
              {thumbnailImages.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2">
                  {thumbnailImages.map((image, i) => (
                    <div
                      key={i}
                      onMouseEnter={() => setMainImage(image)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 cursor-pointer transition-colors ${mainImage === image ? "border-[#7F77DD]" : "border-[#E0DEFC] dark:border-gray-700 hover:border-[#AFA9EC]"}`}
                    >
                      <img src={image} alt={`Thumb ${i + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}

              {/* CTA */}
              {statusIsAvailable ? (
                <button
                  onClick={() => setShowLeaseModal(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-500 shadow-md shadow-blue-500/25 hover:brightness-110 hover:shadow-lg hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all duration-300"
                >
                  Acquire License
                </button>
              ) : (
                <div className="w-full rounded-xl border border-orange-200 bg-orange-50/80 px-3 py-2 dark:border-orange-900 dark:bg-orange-950/30">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/40">
                      <Shield className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-orange-700 dark:text-orange-300">
                        Acquire License will open once this agent is launched.
                      </h3>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── Details ── */}
            <div className="space-y-5">
              <div>
                <span className="inline-flex px-3 py-1 bg-[#EEEDFE] dark:bg-blue-900/30 text-[#3C3489] dark:text-blue-300 rounded-full text-xs font-medium">
                  {productDetail.CategoryName}
                </span>
                <h1 className="mt-2 text-2xl font-semibold text-[#1a1a2e] dark:text-white leading-snug">
                  {productDetail.ProductName}
                </h1>
                <p className="flex items-center gap-2 text-sm font-medium text-[#1a1a2e] dark:text-white mt-3">{productDetail.SubName}</p>
              </div>

              {/* Stars */}
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <svg key={s} className={`w-4 h-4 ${s <= Math.round(productDetail.Rating) ? "text-amber-400" : "text-[#D3D1C7] dark:text-gray-600"}`} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-xs font-medium text-[#2C2C2A] dark:text-white">({productDetail.Rating || 0})</span>
              </div>

              <p className="text-sm text-[#5F5E5A] dark:text-gray-400 leading-relaxed">{productDetail.Description}</p>

              {/* Capabilities */}
              <div>
                <h3 className="flex items-center gap-2 text-sm font-medium text-[#1a1a2e] dark:text-white mb-3">
                  <RiSettings4Line className="text-[#7F77DD] text-base" />
                  Agent capabilities
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {productDetail.AgentCaps?.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 px-3 py-2.5 bg-white dark:bg-gray-900 border border-[#E0DEFC] dark:border-gray-800 rounded-xl hover:border-[#7F77DD] hover:bg-[#FAFAFF] dark:hover:border-blue-700 transition-colors">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#7F77DD] flex-shrink-0" />
                      <span className="text-xs text-[#2C2C2A] dark:text-gray-200">{item.AgentCapName}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── License + What you receive ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">
            <div className="bg-white dark:bg-gray-900 border border-[#E0DEFC] dark:border-gray-800 rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 flex items-center justify-center bg-[#E6F1FB] dark:bg-blue-900/30 rounded-lg">
                  <FileText className="w-4 h-4 text-[#0C447C] dark:text-blue-400" />
                </div>
                <h3 className="text-sm font-medium text-[#1a1a2e] dark:text-white">License details</h3>
              </div>
              {[
                { label: "Category", value: productDetail.CategoryName },
                { label: "License type", value: "Commercial deployment" },
                { label: "Status", value: productDetail.Status, colored: true },
              ].map(({ label, value, colored }) => (
                <div key={label} className="flex items-center justify-between px-4 py-2.5 bg-[#F5F4FF] dark:bg-gray-800 rounded-lg mb-2 last:mb-0">
                  <span className="text-xs font-medium text-[#2C2C2A] dark:text-white">{label}</span>
                  <span className={`text-xs font-medium ${colored ? (statusIsAvailable ? "text-[#085041] dark:text-green-400" : "text-[#993C1D] dark:text-red-400") : "text-[#2C2C2A] dark:text-white"}`}>
                    {value}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-white dark:bg-gray-900 border border-[#E0DEFC] dark:border-gray-800 rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 flex items-center justify-center bg-[#EEEDFE] dark:bg-blue-900/30 rounded-lg">
                  <Gift className="w-4 h-4 text-[#534AB7] dark:text-blue-400" />
                </div>
                <h3 className="text-sm font-medium text-[#1a1a2e] dark:text-white">What you receive</h3>
              </div>
              {["Agent license", "Marketplace access", "Deployment rights", "Compute credit eligibility", "Future upgrades"].map((item) => (
                <div key={item} className="flex items-center gap-3 px-4 py-2.5 bg-[#F5F4FF] dark:bg-gray-800 rounded-lg mb-2 last:mb-0">
                  <div className="w-5 h-5 flex items-center justify-center bg-[#EEEDFE] dark:bg-blue-900/40 rounded-full flex-shrink-0">
                    <CheckCircle className="w-3 h-3 text-[#534AB7] dark:text-blue-400" />
                  </div>
                  <span className="text-xs text-[#2C2C2A] dark:text-gray-300">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Specifications ── */}
          {productDetail.Specification && (
            <div className="mt-8">
              <h3 className="text-lg font-medium text-[#1a1a2e] dark:text-white mb-3">Specifications</h3>
              <div className="bg-white dark:bg-gray-900 border border-[#E0DEFC] dark:border-gray-800 rounded-2xl p-5">
                <div className="spec-content" dangerouslySetInnerHTML={{ __html: productDetail.Specification }} />
                <style jsx>{`
                  .spec-content p {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 10px 0;
                    border-bottom: 1px solid #F0EEFF;
                    margin: 0;
                    font-size: 13px;
                    color: #2C2C2A;
                  }
                  .spec-content p:last-child { border-bottom: none; }
                  .spec-content strong { font-weight: 500; min-width: 180px; color: #888780; }
                  @media (prefers-color-scheme: dark) {
                    .spec-content p { border-bottom-color: #1f2937; color: #d1d5db; }
                    .spec-content strong { color: #9ca3af; }
                  }
                `}</style>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function AgentDetail() {
  return (
    <Suspense fallback={<PageLoader />}>
      <AgentDetailContent />
    </Suspense>
  );
}
