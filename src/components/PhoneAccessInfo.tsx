import { useCallback, useMemo, useState } from "react";

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function isLocalhost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1";
}

function getNetworkPhoneUrl() {
  const { hostname, port, protocol } = window.location;
  if (isLocalhost(hostname)) return null;
  const host = port ? `${hostname}:${port}` : hostname;
  return `${protocol}//${host}/`;
}

export function PhoneAccessInfo() {
  const [copied, setCopied] = useState(false);
  const phoneUrl = useMemo(() => getNetworkPhoneUrl(), []);
  const onLocalDev = isLocalhost(window.location.hostname);

  const copyUrl = useCallback(async () => {
    if (!phoneUrl) return;
    try {
      await navigator.clipboard.writeText(phoneUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard may be unavailable */
    }
  }, [phoneUrl]);

  if (isMobileDevice()) return null;

  if (!phoneUrl && !onLocalDev) return null;

  return (
    <aside
      className="phone-access"
      aria-labelledby="phone-access-heading"
    >
      <div className="phone-access-inner">
        <span className="phone-access-icon" aria-hidden="true">
          📱
        </span>
        <div className="phone-access-content">
          <h2 id="phone-access-heading">Use on your phone</h2>
          {phoneUrl ? (
            <>
              <p>
                Connect your phone to the <strong>same Wi‑Fi</strong>, then open
                this address in your browser:
              </p>
              <p className="phone-access-url">
                <a href={phoneUrl}>{phoneUrl}</a>
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void copyUrl()}
              >
                {copied ? "Copied!" : "Copy link"}
              </button>
              <p className="phone-access-note">
                Use <strong>Take photo</strong> for the camera when visiting over
                HTTP.
              </p>
            </>
          ) : (
            <p>
              Start the dev server with{" "}
              <code>npm run dev -- --host</code>, connect your phone to the{" "}
              <strong>same Wi‑Fi</strong>, then open the <strong>Network</strong>{" "}
              URL from your terminal (for example{" "}
              <code>http://10.0.0.0:5173</code>). Use{" "}
              <strong>Take photo</strong> for the camera.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
