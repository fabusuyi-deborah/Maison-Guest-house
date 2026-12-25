// A grey placeholder block shown while API data loads. Size and shape come
// from className, e.g. <Skeleton className="h-4 w-24" />.
// The pulse is skipped for people who prefer reduced motion.
const Skeleton = ({ className = "" }: { className?: string }) => (
  <div
    aria-hidden="true"
    className={`rounded-md bg-neutral-400/70 motion-safe:animate-pulse ${className}`}
  />
);

export default Skeleton;
