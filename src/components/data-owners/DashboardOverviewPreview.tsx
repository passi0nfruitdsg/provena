"use client";

export const HERO_STREAM_SIDEBAR_ITEMS = [
  "Overview",
  "Catalog",
  "Usage",
  "Payouts",
  "Safety",
] as const;

export function HeroStreamTopBar() {
  return (
    <div className="flex w-full items-start justify-between">
      <img
        src="/assets/logo-mark.svg"
        alt="Provena workspace mark"
        draggable={false}
        className="block size-[42px]"
      />
      <div className="flex items-center">
        <span className="bg-[var(--neutral)] p-[12px] font-mono text-[16px] font-bold leading-none tracking-[-2px] text-[var(--white)]">
          JD
        </span>
        <span className="bg-[var(--foundation-red-r50)] p-[12px] font-mono text-[16px] font-light leading-none tracking-[-2px] text-[var(--neutral)]">
          Log Out
        </span>
      </div>
    </div>
  );
}

export function HeroStreamSidebar({
  activeIndex,
}: {
  activeIndex: number;
}) {
  return (
    <div className="flex w-[163px] shrink-0 flex-col">
      {HERO_STREAM_SIDEBAR_ITEMS.map((item, idx) => (
        <span
          key={item}
          className={`w-full p-[12px] font-mono text-[18px] font-light leading-none tracking-[-2px] text-[var(--neutral)] ${
            idx === activeIndex ? "bg-[var(--grey-2)]" : "bg-[var(--white)]"
          }`}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

export function HeroStreamKpiGrid() {
  return (
    <div className="w-full bg-[var(--grey-2)] p-[20px]">
      <div className="grid grid-cols-2 gap-[20px]">
        <div className="flex flex-col gap-[16px] bg-[var(--white)] p-[20px]">
          <span className="font-mono text-[18px] font-light leading-none tracking-[-1.5px] text-[var(--neutral-n75)]">
            Last Month’s Payout
          </span>
          <span className="font-sans text-[44px] font-medium leading-none tracking-[-2px] text-[var(--neutral-n500)] tabular-nums">
            $1,428.30
          </span>
        </div>

        <div className="flex flex-col gap-[16px] bg-[var(--white)] p-[20px]">
          <span className="font-mono text-[18px] font-light leading-none tracking-[-1.5px] text-[var(--neutral-n75)]">
            Pending buyer approvals
          </span>
          <span className="font-sans text-[44px] font-medium leading-none tracking-[-2px] text-[var(--neutral-n500)] tabular-nums">
            3
          </span>
        </div>

        <div className="flex flex-col gap-[16px] bg-[var(--white)] p-[20px]">
          <span className="font-mono text-[18px] font-light leading-none tracking-[-1.5px] text-[var(--neutral-n75)]">
            Active licensed files
          </span>
          <span className="font-sans font-medium leading-none tracking-[-2px] text-[var(--neutral-n500)] tabular-nums">
            <span className="text-[44px]">7</span>
            <span className="text-[22px] text-[var(--neutral-n75)]">/8</span>
          </span>
        </div>

        <div className="flex flex-col gap-[16px] bg-[var(--white)] p-[20px]">
          <span className="font-mono text-[18px] font-light leading-none tracking-[-1.5px] text-[var(--neutral-n75)]">
            Blocked unauthorized crawls
          </span>
          <span className="font-sans text-[44px] font-medium leading-none tracking-[-2px] text-[var(--neutral-n500)] tabular-nums">
            1
          </span>
        </div>
      </div>
    </div>
  );
}
