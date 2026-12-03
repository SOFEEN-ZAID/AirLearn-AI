
import { Link } from "react-router-dom";
import {
  Monitor,
  Code,
  ArrowLeft,
  BrainCircuit,
} from "lucide-react";

import { GITHUB_URL } from "../config";

export default function LocalFeature({ name }) {
  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>{name}</h1>
          <p>Full Local Edition Feature</p>
        </div>
      </div>

      <section className="panel demo-unavailable">
        <div className="demo-unavailable-icon">
          <BrainCircuit size={65} />
        </div>

        <h2>{name}</h2>

        <p>
          This feature requires the local AirLearn AI
          backend and is not available in the static
          online demonstration.
        </p>

        <p>
          Download the complete project from GitHub
          and follow the installation instructions
          to access all AI features.
        </p>

        <div className="demo-action-buttons">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="primary-button"
          >
            <Code size={18} />
            Get Full Project
          </a>

          <Link
            to="/desktop"
            className="primary-button"
          >
            <Monitor size={18} />
            Desktop Edition
          </Link>

          <Link
            to="/"
            className="primary-button"
          >
            <ArrowLeft size={18} />
            Dashboard
          </Link>
        </div>
      </section>
    </div>
  );
}
