import { useEffect, useState, type FC, type FormEvent } from "react";
import step1Img from "./assets/Onboarding 1.png";
import step2Img from "./assets/Onboarding two.png";
import { useNavigate } from "react-router-dom";
import "./Onboarding.css";

type OnboardingProps = {
  onSubmitICal?: (url: string) => void; // optional callback for when they hit Continue
};

const Onboarding: FC<OnboardingProps> = ({ onSubmitICal }) => {
  const [icalUrl, setIcalUrl] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    document.body.classList.add("onboarding-theme");
    return () => {
      document.body.classList.remove("onboarding-theme");
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!icalUrl.trim()) {
      setError("Please paste your schedule text first.");
      return;
    }

    setError("");

    if (onSubmitICal) {
      onSubmitICal(icalUrl.trim());
    }
    
    navigate("/map");

    // you can also add any extra behaviour here (e.g. navigate to map page)
  };

  return (
    <div className="onboarding-page">
      {/* Animated background elements */}
      <div className="bg-animation">
        <div className="shape shape-1" />
        <div className="shape shape-2" />
        <div className="shape shape-3" />
        <div className="shape shape-4" />
        <div className="particle particle-1" />
        <div className="particle particle-2" />
        <div className="particle particle-3" />
        <div className="particle particle-4" />
      </div>

      <main className="onboarding-container">
        <header className="animate-fade-in">
          <h1 className="onboarding-title">Connect your Portal calendar</h1>
          <p className="onboarding-subtitle">
            Just three quick steps and UWay will start mapping routes between
            all your classes.
          </p>
        </header>

        <section className="onboarding-grid animate-fade-in-delay-2">
          {/* Step 1 */}
          <article className="onboarding-step-card">
            <div className="step-badge">1</div>
            <h2 className="step-title">Login to Quest and click "Class Schedule"</h2>
            <div className="step-illustration">
              <img
                className="step-illustration-img"
                src={step1Img}
                alt="Quest Class Schedule page"
              />
            </div>
          </article>

          {/* Step 2 */}
          <article className="onboarding-step-card">
            <div className="step-badge">2</div>
            <h2 className="step-title">Pick your term then select all (Ctrl+A) and copy (Ctrl+C)</h2>
            <div className="step-illustration">
              <img
                className="step-illustration-img"
                src={step2Img}
                alt="Quest term selection and schedule"
              />
            </div>
          </article>

          {/* Step 3 */}
          <article className="onboarding-step-card onboarding-step-3">
            <div className="step-badge">3</div>
            <h2 className="step-title">Paste into the box below</h2>

            <form className="ical-form" onSubmit={handleSubmit}>
              <label className="ical-label" htmlFor="ical-url">
                Class schedule
              </label>
              <input
                id="ical-url"
                type="text"
                className="ical-input"
                placeholder="Paste your copied schedule text here"
                value={icalUrl}
                onChange={(e) => setIcalUrl(e.target.value)}
              />
              {error && <p className="error-text">{error}</p>}

              <button type="submit" className="cta-button cta-button-small">
                Continue
              </button>
            </form>
          </article>
        </section>
      </main>
    </div>
  );
};

export default Onboarding;
