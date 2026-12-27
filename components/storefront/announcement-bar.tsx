const messages = [
  "All perfumes are 100% original. Scan the barcode to confirm authenticity.",
  "Lagos · Benin City",
  "Delivery across Nigeria",
  "Giving you compliments in a bottle",
] as const;

function AnnouncementItems({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div className="announcement-group" data-duplicate={duplicate ? "true" : undefined}>
      {Array.from({ length: 3 }, (_, copy) =>
        messages.map((message) => (
          <p key={`${copy}-${message}`} className="announcement-item">
            <span className="announcement-spark" />
            {message}
          </p>
        )),
      )}
    </div>
  );
}

export function AnnouncementBar() {
  return (
    <div className="announcement-bar" role="region" aria-label="Store announcements">
      <p className="sr-only">{messages.join(" ")}</p>
      <div className="announcement-track" aria-hidden="true">
        <AnnouncementItems />
        <AnnouncementItems duplicate />
      </div>
    </div>
  );
}
