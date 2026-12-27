export function LetterSkeletonGrid() {
  const heights = [
    "h-[248px]",
    "h-[272px]",
    "h-[236px]",
    "h-[264px]",
    "h-[244px]",
    "h-[258px]",
  ];

  return (
    <div
      aria-label="Loading letters"
      aria-busy="true"
      className="columns-1 md:columns-2 lg:columns-3 gap-6"
    >
      {heights.map((height, index) => (
        <div
          key={index}
          className={`break-inside-avoid mb-6 rounded-xl border p-6 sm:p-7 ${height} flex flex-col justify-between animate-pulse theme-transition`}
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <div
                className="h-3 w-24 rounded-full"
                style={{ backgroundColor: "var(--bg-elevated)" }}
              />
              <div
                className="h-4 w-16 rounded"
                style={{ backgroundColor: "var(--bg-elevated)" }}
              />
            </div>

            <div
              className="mt-5 h-5 w-4/5 rounded"
              style={{ backgroundColor: "var(--bg-elevated)" }}
            />
            <div
              className="mt-2.5 h-5 w-3/5 rounded"
              style={{ backgroundColor: "var(--bg-elevated)" }}
            />

            <div className="mt-5 space-y-2.5">
              <div
                className="h-3.5 w-full rounded"
                style={{ backgroundColor: "var(--bg-elevated)" }}
              />
              <div
                className="h-3.5 w-11/12 rounded"
                style={{ backgroundColor: "var(--bg-elevated)" }}
              />
              <div
                className="h-3.5 w-3/4 rounded"
                style={{ backgroundColor: "var(--bg-elevated)" }}
              />
            </div>
          </div>

          <div
            className="flex items-center justify-between border-t pt-4"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div
              className="h-3 w-28 rounded-full"
              style={{ backgroundColor: "var(--bg-elevated)" }}
            />
            <div
              className="h-6 w-14 rounded-full"
              style={{ backgroundColor: "var(--bg-elevated)" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
