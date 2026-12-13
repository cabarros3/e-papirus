export default function BannerBackground() {
  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 bg-cover bg-center bg-fixed"
        style={{ backgroundImage: "url('/img/banner-email.jpeg')" }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 bg-white/20 dark:bg-slate-950/70"
      />
    </>
  );
}
