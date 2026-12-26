import { Download, Info, Smartphone } from "lucide-react";

const APK_URL = "/downloads/vornexchain-android.apk";
const APK_FILENAME = "VornexChain-Android.apk";

/**
 * Mobile app download band shown below the footer on every public page.
 * The button points straight at the signed APK so the browser downloads it
 * immediately without leaving for an app store.
 */
export function AppDownloadCard() {
  return (
    <section
      aria-labelledby="download-app-title"
      className="border-t border-white/[0.06] bg-[#0a0a14] px-5 pb-12 pt-10 sm:px-8"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#12121c] p-6 shadow-panel sm:p-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-brand/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-vx-accent/10 blur-3xl"
          />

          <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-black/30 p-2 shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icon.png"
                  alt="VornexChain mobile app icon"
                  width={48}
                  height={48}
                  className="h-12 w-12 object-contain"
                />
              </div>
              <div>
                <p className="eyebrow flex items-center gap-2">
                  <Smartphone className="h-3.5 w-3.5" /> Mobile app
                </p>
                <h2
                  id="download-app-title"
                  className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl"
                >
                  Download the VornexChain Android app
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
                  Take VornexChain with you. Sign in, follow your SpotGride Bots and auto
                  trading plans, manage your Trade Portfolio and reach support — right from
                  your phone.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-stretch gap-2.5 sm:items-end">
              <a
                href={APK_URL}
                download={APK_FILENAME}
                aria-label="Download the VornexChain Android app (APK)"
                className="btn-primary group h-12 px-6 text-sm"
              >
                <Download className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                Download for Android
              </a>
              <p className="text-center text-[11px] font-medium text-slate-500 sm:text-right">
                Free APK · Android 7.0+ · v1.0.0 · ~340 KB
              </p>
            </div>
          </div>

          <div className="relative mt-6 rounded-2xl border border-white/[0.08] bg-black/25 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-vx-accent/30 bg-vx-accent/10 text-vx-accent">
                <Info className="h-4 w-4" />
              </span>
              <div className="space-y-2 text-xs leading-relaxed text-slate-400 sm:text-[13px]">
                <p>
                  <strong className="font-semibold text-white">Android only for now.</strong>{" "}
                  The VornexChain mobile app is currently available for Android devices only.
                  Versions for iOS (iPhone and iPad) and other platforms are still under
                  development and will be available soon.
                </p>
                <p>
                  Tapping the button downloads the APK file straight to your device — no Play
                  Store account or redirect needed. When the download finishes, open the file
                  and allow installation from your browser or Files app if prompted; the app
                  will install and launch normally.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
