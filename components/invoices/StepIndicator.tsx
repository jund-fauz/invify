// components/invoices/StepIndicator.tsx
"use client";

type Step = 1 | 2 | 3 | 4;

export function StepIndicator({ step }: { step: Step }) {
  // small guard for debugging (remove when stable)
  if (typeof window !== "undefined") {
    // eslint-disable-next-line no-console
    console.log("StepIndicator mounted, step =", step);
  }

  const steps: { id: Step; label: string }[] = [
    { id: 1, label: "Customer & Info" },
    { id: 2, label: "Item & Discount" },
    { id: 3, label: "Tax & Summary" },
    { id: 4, label: "Preview" },
  ];

  return (
    // self-contained container so parent padding/width doesn't change layout
    <div>
      <nav aria-label="Progress">
        <ol className="md:flex md:items-center md:justify-between grid grid-cols-1 gap-2">
          {steps.map((s, i) => {
            const isActive = s.id === step;
            const isDone = s.id < step;

            return (
              <li key={s.id} className="flex items-center gap-7">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${isActive
                        ? "bg-blue-600 text-white"
                        : isDone
                          ? "bg-green-500 text-white"
                          : "bg-white text-gray-600"
                      }`}
                  >
                    {s.id}
                  </div>
                  <div className={isActive ? "font-semibold text-gray-900" : "text-gray-500 text-sm"}>
                    {s.label}
                  </div>
                </div>

                {/* Connector: fixed width so it can't stretch to page edges */}
                {i < steps.length - 1 && (
                  <div
                    className="h-px bg-gray-200 hidden md:block"
                    aria-hidden
                    style={{ width: 120, minWidth: 60, marginLeft: 16, marginRight: 16 }}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}