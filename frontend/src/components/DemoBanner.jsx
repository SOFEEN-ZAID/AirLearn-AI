
import { Globe, Code, Monitor } from "lucide-react";
import { DEMO_MODE, GITHUB_URL } from "../config";

export default function DemoBanner() {
  if (!DEMO_MODE) return null;

  return (
    <div className="demo-banner">
      <div className="demo-banner-icon">
        <Globe size={26} />
      </div>

      <div className="demo-banner-content">
        <h3>AirLearn AI — Online Demo Edition</h3>

        <p>
          Experience live hand tracking, air writing,
          gesture controls, smart whiteboard and
          voice assistance directly in your browser.
        </p>

        <span>
          <Monitor size={15} />
          Full AI features are available in the
          local edition.
        </span>
      </div>

      <a
        href={GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="demo-github-button"
      >
        <Code size={19} />
        View Source Code
      </a>
    </div>
  );
}
