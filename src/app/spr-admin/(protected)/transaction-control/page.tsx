"use client";

import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  Search,
  Shield,
  UserRound,
  UserRoundX,
} from "lucide-react";
import { ConfirmDialog } from "@/spr-admin/components/common/ConfirmDialog";
import { Spinner } from "@/spr-admin/components/ui/Spinner";
import { blockUserService } from "@/spr-admin/features/block-user/services/blockUser.service";
import { useToastStore } from "@/spr-admin/store/toast.store";
import { proxyApiClient } from "@/spr-admin/lib/proxy-client";

type UserRecord = Record<string, unknown>;

type TransactionType = 1 | 2 | 3 | 4;

interface UpdateTransactionControlPayload {
  AuthLogin: string;
  Types: TransactionType;
  Status: 0 | 1; // 0 = Block, 1 = Unblock
}

interface UpdateTransactionControlResponse {
  statusCode?: number;
  message?: string;
  Message?: string;
  success?: boolean;
  Success?: boolean;
  data?: unknown;
}

const TRANSACTION_TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: 1, label: "Withdrawal" },
  { value: 2, label: "Auto Deposit" },
  { value: 3, label: "Income Transfer" },
  { value: 4, label: "p2p" },
];

function isRecord(value: unknown): value is UserRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getUserRecord(value: unknown, depth = 0): UserRecord | null {
  if (Array.isArray(value)) return value.find(isRecord) ?? null;
  if (!isRecord(value) || depth > 4) return null;
  if (
    Object.keys(value).some((key) =>
      ["authlogin", "userid", "username", "name", "fname"].includes(
        key.toLowerCase(),
      ),
    )
  ) {
    return value;
  }
  for (const key of ["data", "user", "users", "result", "items"]) {
    if (key in value) {
      const user = getUserRecord(value[key], depth + 1);
      if (user) return user;
    }
  }
  return null;
}

function getUserField(user: UserRecord, names: string[]): unknown {
  const entries = Object.entries(user);
  for (const name of names) {
    const match = entries.find(
      ([key]) => key.toLowerCase() === name.toLowerCase(),
    );
    if (match && match[1] !== null && match[1] !== undefined) return match[1];
  }
  return undefined;
}

function getText(value: unknown): string {
  return typeof value === "string" || typeof value === "number"
    ? String(value).trim()
    : "";
}

function getStatus(user: UserRecord): {
  label: string;
  isActive: boolean | null;
} {
  const value = getUserField(user, [
    "activeStatus",
    "Active",
    "Status",
    "IsActive",
  ]);
  const normalized = String(value ?? "").toLowerCase();
  if (value === true || ["1", "true", "active", "yes"].includes(normalized)) {
    return { label: "Active", isActive: true };
  }
  if (
    value === false ||
    ["0", "false", "inactive", "deactive", "blocked", "no"].includes(
      normalized,
    )
  ) {
    return { label: "Blocked", isActive: false };
  }
  return { label: "Unknown", isActive: null };
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return error instanceof Error ? error.message : "The request failed.";
}

function getLookupErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error) && error.response?.status === 404) {
    return "User not found.";
  }
  return getErrorMessage(error);
}

function getResponseMessage(response: unknown, fallback: string): string {
  if (!isRecord(response)) return fallback;
  for (const key of ["message", "Message", "detail", "Detail"]) {
    if (typeof response[key] === "string" && response[key].trim()) {
      return response[key] as string;
    }
  }
  return fallback;
}

function isFailedResponse(response: unknown): boolean {
  return (
    isRecord(response) &&
    (response.success === false ||
      response.Success === false ||
      (typeof response.statusCode === "number" &&
        response.statusCode >= 400))
  );
}

export default function Transactioncontrol() {
  const showToast = useToastStore((state) => state.showToast);
  const [authLogin, setAuthLogin] = useState("");
  const [debouncedLogin, setDebouncedLogin] = useState("");
  const [active, setActive] = useState<0 | 1>(0); // 0 = Block, 1 = Unblock
  const [transactionType, setTransactionType] = useState<TransactionType | null>(
    null,
  );
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedLogin(authLogin.trim());
    }, 400);
    return () => window.clearTimeout(timeoutId);
  }, [authLogin]);

  const lookupQuery = useQuery({
    queryKey: ["admin-user-lookup", debouncedLogin],
    queryFn: () => blockUserService.lookup(debouncedLogin),
    enabled: Boolean(debouncedLogin),
    retry: false,
  });
  const user =
    lookupQuery.data === undefined ? null : getUserRecord(lookupQuery.data);
  const isLookupCurrent = authLogin.trim() === debouncedLogin;
  const selectedUser = isLookupCurrent ? user : null;
  const status = selectedUser ? getStatus(selectedUser) : null;

  const updateStatus = useMutation({
    mutationFn: async (payload: UpdateTransactionControlPayload) => {
      console.log("📤 Sending payload:", payload);
      const response =
        await proxyApiClient.post<UpdateTransactionControlResponse>(
          "/proxy/AdminManageFund/updateUserTransactionControls",
          payload,
        );
      if (isFailedResponse(response)) {
        throw new Error(
          getResponseMessage(
            response,
            "Failed to update transaction control.",
          ),
        );
      }
      return response;
    },
    onSuccess: (response, payload) => {
      const typeLabel =
        TRANSACTION_TYPE_OPTIONS.find((opt) => opt.value === payload.Types)
          ?.label ?? "";
      showToast(
        getResponseMessage(
          response,
          payload.Status === 0
            ? `${typeLabel} blocked successfully.`
            : `${typeLabel} unblocked successfully.`,
        ),
      );
      setAuthLogin("");
      setDebouncedLogin("");
      setActive(0);
      setTransactionType(null);
      setIsConfirmOpen(false);
    },
    onError: (error) => {
      showToast(getErrorMessage(error), "error");
      setIsConfirmOpen(false); // fail hone par bhi modal close
    },
  });

  function submitStatus() {
    if (!selectedUser || updateStatus.isPending) return;
    if (transactionType === null) {
      showToast("Please select a transaction type.", "error");
      return;
    }
    if (active === 0) {
      setIsConfirmOpen(true); // Block => confirm dialog
      return;
    }
    updateStatus.mutate({
      AuthLogin: authLogin.trim(),
      Types: transactionType,
      Status: 1, // Unblock
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitStatus();
  }

  function confirmBlock() {
    if (transactionType === null) return;
    updateStatus.mutate({
      AuthLogin: authLogin.trim(),
      Types: transactionType,
      Status: 0, // Block
    });
  }

  const userName = selectedUser
    ? getText(
        getUserField(selectedUser, [
          "name",
          "userName",
          "Fname",
          "FullName",
          "FirstName",
        ]),
      )
    : "";
  const userEmail = selectedUser
    ? getText(getUserField(selectedUser, ["email", "EmailId"]))
    : "";
  const userMobile = selectedUser
    ? getText(getUserField(selectedUser, ["mobile", "MobileNo", "Phone"]))
    : "";
  const userCountry = selectedUser
    ? getText(
        getUserField(selectedUser, ["country_Name", "countryName", "Country"]),
      )
    : "";
  const canSubmit = Boolean(
    selectedUser &&
      isLookupCurrent &&
      !lookupQuery.isFetching &&
      transactionType !== null,
  );

  return (
    <div className="w-full">
      <div className="flex w-full max-w-3xl flex-col gap-5 px-2">
        <header className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <UserRoundX className="h-6 w-6" aria-hidden />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Transaction Control
            </h1>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
              Block or restore transaction access for a user
            </p>
          </div>
        </header>

        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-[#111318]">
          <div className="border-b border-blue-100 bg-blue-50 px-5 py-4 dark:border-blue-900/50 dark:bg-blue-950/30">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400"
                aria-hidden
              />
              <div>
                <h2 className="text-sm font-semibold text-blue-900 dark:text-blue-200">
                  Review the user before changing transaction access
                </h2>
                <p className="mt-1 text-sm text-blue-800 dark:text-blue-300">
                  Blocking prevents the user from performing the selected
                  transaction type. You can unblock them later.
                </p>
              </div>
            </div>
          </div>

          <form className="space-y-6 p-5 sm:p-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="block-user-login"
                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
              >
                User ID
              </label>
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                  aria-hidden
                />
                <input
                  id="block-user-login"
                  type="search"
                  autoComplete="off"
                  value={authLogin}
                  onChange={(event) => setAuthLogin(event.target.value)}
                  placeholder="Enter user ID"
                  disabled={updateStatus.isPending}
                  aria-describedby="block-user-lookup-status"
                  className="h-11 w-full rounded-md border border-gray-300 bg-white pl-10 pr-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-gray-600 dark:bg-[#0b0d12] dark:text-gray-100"
                />
              </div>
              <div
                id="block-user-lookup-status"
                className="mt-2 min-h-5 text-sm"
                aria-live="polite"
              >
                {authLogin.trim() &&
                  (!isLookupCurrent || lookupQuery.isFetching) && (
                    <span className="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400">
                      <Spinner className="h-4 w-4" />
                      Searching for user...
                    </span>
                  )}
                {isLookupCurrent && lookupQuery.isError && (
                  <span className="text-red-600 dark:text-red-400">
                    {getLookupErrorMessage(lookupQuery.error)}
                  </span>
                )}
                {isLookupCurrent && lookupQuery.isSuccess && !selectedUser && (
                  <span className="text-red-600 dark:text-red-400">
                    User not found.
                  </span>
                )}
                {selectedUser && isLookupCurrent && !lookupQuery.isFetching && (
                  <span className="inline-flex items-center gap-1.5 text-green-700 dark:text-green-400">
                    <CheckCircle2 className="h-4 w-4" aria-hidden />
                    User found
                  </span>
                )}
              </div>
            </div>

            {selectedUser && status && (
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/60">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                      <UserRound className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900 dark:text-gray-100">
                        {userName || authLogin.trim()}
                      </p>
                      <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                        {authLogin.trim()}
                      </p>
                    </div>
                  </div>
                </div>
                <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Email
                    </dt>
                    <dd className="mt-1 break-all text-gray-800 dark:text-gray-200">
                      {userEmail || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Mobile
                    </dt>
                    <dd className="mt-1 text-gray-800 dark:text-gray-200">
                      {userMobile || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Country
                    </dt>
                    <dd className="mt-1 text-gray-800 dark:text-gray-200">
                      {userCountry || "—"}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {selectedUser && (
              <>
                <div>
                  <label
                    htmlFor="transaction-type"
                    className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
                  >
                    Transaction Type
                  </label>
                  <select
                    id="transaction-type"
                    value={
                      transactionType === null ? "" : String(transactionType)
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      console.log("🔄 Dropdown changed:", val);
                      setTransactionType(
                        val === "" ? null : (Number(val) as TransactionType),
                      );
                    }}
                    disabled={updateStatus.isPending}
                    className="h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-gray-600 dark:bg-[#0b0d12] dark:text-gray-100"
                  >
                    <option value="">Select transaction type</option>
                    {TRANSACTION_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <fieldset>
                  <legend className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Choose an action
                  </legend>
                  <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <input
                        type="radio"
                        name="user-status"
                        value="block"
                        checked={active === 0}
                        onChange={() => setActive(0)}
                        disabled={updateStatus.isPending}
                        className="h-4 w-4 accent-red-600"
                      />
                      Block
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <input
                        type="radio"
                        name="user-status"
                        value="unblock"
                        checked={active === 1}
                        onChange={() => setActive(1)}
                        disabled={updateStatus.isPending}
                        className="h-4 w-4 accent-green-600"
                      />
                      Unblock
                    </label>
                  </div>
                </fieldset>
              </>
            )}

            <button
              type="submit"
              disabled={!canSubmit || updateStatus.isPending}
              className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-gray-300 ${
                active === 0
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {updateStatus.isPending ? (
                <>
                  <Spinner className="h-4 w-4 text-white" />
                  Updating status...
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4" aria-hidden />
                  {active === 0 ? "Block" : "Unblock"}
                </>
              )}
            </button>
          </form>
        </section>
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="Block this transaction type?"
        description={`This will block ${
          transactionType !== null
            ? TRANSACTION_TYPE_OPTIONS.find((o) => o.value === transactionType)
                ?.label
            : "the selected transaction type"
        } for ${userName || authLogin.trim()}. Continue?`}
        confirmLabel="Block"
        isDestructive
        isLoading={updateStatus.isPending}
        onConfirm={confirmBlock}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </div>
  );
}