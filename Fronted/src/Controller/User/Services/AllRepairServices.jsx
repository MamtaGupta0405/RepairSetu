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
  { name: "Refrigerator Repair", icon: Refrigerator, code: "01" },
  { name: "Washing Machine Repair", icon: WashingMachine, code: "02" },
  { name: "AC Repair", icon: Snowflake, code: "03" },
  { name: "TV Repair", icon: Tv, code: "04" },
  { name: "Microwave Repair", icon: Microwave, code: "05" },
  { name: "Water Purifier Repair", icon: Droplets, code: "06" },
  { name: "Electrician", icon: Zap, code: "07" },
  { name: "Other Electronics Repair", icon: Wrench, code: "08" },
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
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        .ars-band {
          --teal: #0D3B38;
          --teal-mid: #134E4A;
          --ink: #141413;
          --steel: #3F3F46;
          --muted: #71717A;
          --paper: #FAF9F6;
          --gold: #D97706;
          --gold-bright: #EAB308;
          --emerald: #10B981;

          position: relative;
          font-family: 'Sora', sans-serif;
          background: radial-gradient(circle at 90% 10%, #F1F6F4 0%, #FAF9F6 55%, #F5F2EA 100%);
          border-top: 1px solid rgba(13, 59, 56, 0.12);
          border-bottom: 1px solid rgba(13, 59, 56, 0.12);
          overflow: hidden;
        }

        .ars-dots {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(13, 59, 56, 0.09) 1px, transparent 1px);
          background-size: 24px 24px;
          pointer-events: none;
        }

        .ars-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 10.5px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: var(--gold);
        }

        .ars-eyebrow::before {
          content: "";
          width: 22px;
          height: 2px;
          border-radius: 2px;
          background: linear-gradient(90deg, var(--teal), var(--gold-bright));
        }

        /* Service Card Base */
        .ars-tile {
          position: relative;
          overflow: hidden;
          transition: transform 0.34s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.34s ease,
                      border-color 0.3s ease,
                      background 0.3s ease;
          animation: tileRise 0.55s cubic-bezier(0.22, 1, 0.36, 1) backwards;
        }

        @keyframes tileRise {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Subtle Gold Bottom Bar Draw on Hover */
        .ars-tile::after {
          content: "";
          position: absolute;
          left: 16px;
          right: 16px;
          bottom: 0;
          height: 2.5px;
          border-radius: 2px 2px 0 0;
          background: linear-gradient(90deg, var(--teal), var(--gold-bright));
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .ars-tile:hover::after {
          transform: scaleX(1);
        }

        .ars-tile:hover {
          transform: translateY(-4px);
        }

        .ars-icon-box {
          transition: transform 0.38s cubic-bezier(0.34, 1.56, 0.64, 1),
                      background 0.3s ease,
                      color 0.3s ease;
        }

        .ars-tile:hover .ars-icon-box {
          transform: scale(1.08) rotate(-5deg);
        }

        .ars-arrow {
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      color 0.25s ease;
        }

        .ars-tile:hover .ars-arrow {
          transform: translate(3px, -3px);
        }
      `}</style>

      <section className="ars-band">
        <div className="ars-dots" />

        <div className="relative z-10 mx-auto max-w-[1350px] px-4 py-7 sm:px-6 lg:px-8">
          {/* Heading */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="ars-eyebrow mb-1.5">Service Directory</div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#141413] sm:text-2xl">
                All Repair <span className="text-[#0D3B38]">Services.</span>
              </h2>
              <p className="mt-1 text-xs font-medium text-[#71717A] sm:text-sm">
                Select a specialty to discover verified technicians near your
                doorstep
              </p>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full border border-[#EAB308]/45 bg-[#0D3B38] px-4 py-1.5 text-xs font-bold tracking-wide text-white shadow-[0_8px_20px_-6px_rgba(13,59,56,0.35)]">
              <span className="h-2 w-2 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
              08 Specialties
            </span>
          </div>

          {/* Services Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-3.5">
            {/* All Services Option */}
            <button
              type="button"
              onClick={() => navigate("/")}
              style={{ animationDelay: "0ms" }}
              className={`ars-tile group flex min-h-[76px] items-center gap-3 rounded-2xl border p-3.5 text-left ${
                isAllServicesActive
                  ? "border-[#EAB308] bg-gradient-to-br from-[#0D3B38] to-[#134E4A] text-white shadow-[0_14px_28px_-10px_rgba(13,59,56,0.45)]"
                  : "border-[#0D3B38]/12 bg-white/90 text-[#141413] hover:border-[#0D3B38]/40 hover:bg-white hover:shadow-[0_14px_28px_-12px_rgba(13,59,56,0.18)]"
              }`}
            >
              <div
                className={`ars-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  isAllServicesActive
                    ? "border border-[#EAB308]/50 bg-[#EAB308] text-[#141413] shadow-sm"
                    : "bg-[#0D3B38]/8 text-[#0D3B38] group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]"
                }`}
              >
                <Grid2X2 size={20} strokeWidth={2.2} />
              </div>

              <div className="min-w-0 flex-1">
                <span
                  className={`block text-[10px] font-bold uppercase tracking-widest ${
                    isAllServicesActive
                      ? "text-[#FEF08A]"
                      : "text-[#D97706]"
                  }`}
                >
                  All
                </span>
                <span
                  className={`block truncate text-xs font-bold leading-5 sm:text-sm ${
                    isAllServicesActive ? "text-white" : "text-[#141413]"
                  }`}
                >
                  All Services
                </span>
              </div>

              <ArrowUpRight
                size={16}
                className={`ars-arrow shrink-0 ${
                  isAllServicesActive
                    ? "text-[#EAB308]"
                    : "text-[#71717A] group-hover:text-[#0D3B38]"
                }`}
              />
            </button>

            {/* Individual Services */}
            {services.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeService === item.name.toLowerCase();

              return (
                <button
                  type="button"
                  key={item.name}
                  onClick={() => handleServiceClick(item.name)}
                  style={{ animationDelay: `${(idx + 1) * 45}ms` }}
                  className={`ars-tile group flex min-h-[76px] items-center gap-3 rounded-2xl border p-3.5 text-left ${
                    isActive
                      ? "border-[#EAB308] bg-gradient-to-br from-[#0D3B38] to-[#134E4A] text-white shadow-[0_14px_28px_-10px_rgba(13,59,56,0.45)]"
                      : "border-[#0D3B38]/12 bg-white/90 text-[#141413] hover:border-[#0D3B38]/40 hover:bg-white hover:shadow-[0_14px_28px_-12px_rgba(13,59,56,0.18)]"
                  }`}
                >
                  <div
                    className={`ars-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      isActive
                        ? "border border-[#EAB308]/50 bg-[#EAB308] text-[#141413] shadow-sm"
                        : "bg-[#0D3B38]/8 text-[#0D3B38] group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]"
                    }`}
                  >
                    <Icon size={20} strokeWidth={2.1} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <span
                      className={`block text-[10px] font-bold tracking-widest ${
                        isActive ? "text-[#FEF08A]" : "text-[#71717A]"
                      }`}
                    >
                      #{item.code}
                    </span>
                    <span
                      className={`line-clamp-2 text-xs font-bold leading-4 sm:text-sm sm:leading-5 ${
                        isActive ? "text-white" : "text-[#141413]"
                      }`}
                    >
                      {item.name}
                    </span>
                  </div>

                  <ArrowUpRight
                    size={16}
                    className={`ars-arrow shrink-0 ${
                      isActive
                        ? "text-[#EAB308]"
                        : "text-[#71717A] group-hover:text-[#0D3B38]"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};