import React from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Refrigerator,
  WashingMachine,
  Snowflake,
  Tv,
  Microwave,
  Droplets,
  Zap,
  Wrench,
  ArrowUpRight,
  Grid2X2,
} from "lucide-react";

const services = [
  {
    name: "Refrigerator Repair",
    icon: Refrigerator,
    color:
      "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white",
  },
  {
    name: "Washing Machine Repair",
    icon: WashingMachine,
    color:
      "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white",
  },
  {
    name: "AC Repair",
    icon: Snowflake,
    color:
      "bg-cyan-50 text-cyan-600 group-hover:bg-cyan-600 group-hover:text-white",
  },
  {
    name: "TV Repair",
    icon: Tv,
    color:
      "bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white",
  },
  {
    name: "Microwave Repair",
    icon: Microwave,
    color:
      "bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white",
  },
  {
    name: "Water Purifier Repair",
    icon: Droplets,
    color:
      "bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white",
  },
  {
    name: "Electrician",
    icon: Zap,
    color:
      "bg-yellow-50 text-yellow-600 group-hover:bg-yellow-500 group-hover:text-white",
  },
  {
    name: "Other Electronics Repair",
    icon: Wrench,
    color:
      "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white",
  },
];

export const AllRepairServices = () => {
  const navigate = useNavigate();
  const { service } = useParams();

  const activeService = decodeURIComponent(service || "")
    .replace(/-/g, " ")
    .trim()
    .toLowerCase();

  const handleServiceClick = (name) => {
    const slug = name.replace(/\s+/g, "-");
    navigate(`/repair-services/${encodeURIComponent(slug)}`);
  };

  const isAllServicesActive = !service;

  return (
    <section
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      className="relative border-y border-slate-200/80 bg-white/85 backdrop-blur-md"
    >
      <div className="mx-auto max-w-[1350px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-6 w-1.5 rounded-full bg-gradient-to-b from-blue-600 to-sky-500" />
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                All Repair Services
              </h2>
            </div>

            <p className="ml-4 mt-1 text-xs font-medium text-slate-500 sm:text-sm">
              Select a category to discover verified technicians near your
              doorstep
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50/90 px-3.5 py-1.5 text-xs font-bold text-blue-700 shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            08 Categories
          </span>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-3.5">
          {/* All Services Option */}
          <button
            type="button"
            onClick={() => navigate("/")}
            className={`group relative flex min-h-[72px] items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-250 sm:p-3.5 ${
              isAllServicesActive
                ? "border-blue-400 bg-gradient-to-br from-blue-50 via-sky-50/70 to-white shadow-[0_8px_22px_rgba(37,99,235,0.12)]"
                : "border-slate-200/80 bg-slate-50/50 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white hover:shadow-[0_10px_25px_rgba(37,99,235,0.09)]"
            }`}
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-250 ${
                isAllServicesActive
                  ? "bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-sm"
                  : "bg-blue-100/80 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"
              }`}
            >
              <Grid2X2 size={21} strokeWidth={2} />
            </div>

            <span
              className={`min-w-0 flex-1 text-xs font-bold leading-5 sm:text-sm ${
                isAllServicesActive
                  ? "text-blue-700"
                  : "text-slate-700 group-hover:text-slate-900"
              }`}
            >
              All Services
            </span>

            <ArrowUpRight
              size={16}
              className={`shrink-0 transition-transform duration-250 ${
                isAllServicesActive
                  ? "text-blue-600"
                  : "text-slate-400 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600"
              }`}
            />
          </button>

          {/* Individual Services */}
          {services.map((item) => {
            const Icon = item.icon;
            const isActive = activeService === item.name.toLowerCase();

            return (
              <button
                type="button"
                key={item.name}
                onClick={() => handleServiceClick(item.name)}
                className={`group relative flex min-h-[72px] items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-250 sm:p-3.5 ${
                  isActive
                    ? "border-blue-400 bg-gradient-to-br from-blue-50 via-sky-50/70 to-white shadow-[0_8px_22px_rgba(37,99,235,0.12)]"
                    : "border-slate-200/80 bg-slate-50/50 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white hover:shadow-[0_10px_25px_rgba(37,99,235,0.09)]"
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-250 ${
                    isActive
                      ? "bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-sm"
                      : item.color
                  }`}
                >
                  <Icon size={21} strokeWidth={2} />
                </div>

                <span
                  className={`min-w-0 flex-1 text-xs font-bold leading-5 sm:text-sm ${
                    isActive
                      ? "text-blue-700"
                      : "text-slate-700 group-hover:text-slate-900"
                  }`}
                >
                  {item.name}
                </span>

                <ArrowUpRight
                  size={16}
                  className={`shrink-0 transition-transform duration-250 ${
                    isActive
                      ? "text-blue-600"
                      : "text-slate-400 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
