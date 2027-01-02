import { useApp } from "./context";
import { Steps, Guide, Messages } from "./controls";
export function Setup() {
  const { s, steps, patch } = useApp();

  return (
    <aside
      className={
        "onboarding-pane " + (s.step && s.step !== "account" ? "open" : "")
      }
      id="onboardingPane"
      aria-label="Setup Step"
    >
      <div className="onboarding-pane-header">
        <h2 className="onboarding-pane-title" id="onboardingPaneTitle">
          {steps.find((x) => x.id === s.step)?.label}
        </h2>
        <button
          type="button"
          className="btn btn-subtle btn-sm"
          id="closeOnboardingPaneBtn"
          onClick={() => {
            patch({ step: "" });
          }}
          aria-label="Close setup pane"
          data-tooltip="Close setup pane"
          data-tooltip-pos="left"
        >
          ✕
        </button>
      </div>
      <div className="onboarding-pane-body" id="onboardingPaneBody">
        <Guide key={s.step} />
      </div>
      <div className="onboarding-pane-footer" id="onboardingPaneFooter"></div>
    </aside>
  );
}
export function Dock() {
  const {
    s,
    count,

    patch,
    send,

    update,
  } = useApp();

  return (
    <div className="floating-dock" id="floatingDock">
      <div className="ai-floating-wrap">
        <section
          className={"ai-floating-card " + (s.aiFloatingOpen ? "open" : "")}
          id="aiFloatingCard"
          aria-label="AI Assistant"
        >
          <div className="assistant-header">
            <div className="assistant-title">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0052CC"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                <path d="M20 3v4" />
                <path d="M22 5h-4" />
              </svg>
              <span>AI Assistant</span>
            </div>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              id="collapseFloatingAiBtn"
              onClick={() => {
                patch({ aiFloatingOpen: false });
              }}
              data-tooltip="Collapse AI Assistant"
              data-tooltip-pos="left"
              aria-label="Collapse AI Assistant"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </div>

          <div className="assistant-messages" id="assistantMessages">
            <Messages scoped={false} />
          </div>

          <div className="assistant-input-area">
            <form
              className="assistant-form"
              id="assistantForm"
              onSubmit={(e) => {
                e.preventDefault();
                send(false, e.currentTarget.querySelector("input")!.value);
                e.currentTarget.reset();
              }}
            >
              <input
                type="text"
                className="input-control"
                id="assistantInput"
                aria-label="Ask the AI assistant"
                placeholder="Ask about batches, tickets, blockers..."
                maxLength={1200}
                autoComplete="off"
              />
              <button
                disabled={s.asking}
                type="submit"
                className="btn btn-primary"
              >
                Send
              </button>
            </form>
          </div>
        </section>

        <button
          type="button"
          className="ai-launcher-btn"
          id="aiLauncherBtn"
          aria-expanded={s.aiFloatingOpen}
          onClick={() => patch({ aiFloatingOpen: !s.aiFloatingOpen })}
          data-tooltip="Open AI Assistant"
          data-tooltip-pos="left"
          aria-label="AI Assistant"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0052CC"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
            <path d="M20 3v4" />
            <path d="M22 5h-4" />
          </svg>
        </button>
      </div>

      <section
        className={
          "onboarding-card " +
          (s.onboarding.dismissed
            ? "hidden"
            : s.onboarding.collapsed
              ? "collapsed"
              : "")
        }
        id="onboardingCard"
        aria-label="Get started"
      >
        <div
          className="onboarding-card-header"
          id="onboardingCardToggle"
          aria-expanded={!s.onboarding.collapsed}
          onClick={() =>
            update((d) => {
              d.onboarding.collapsed = !d.onboarding.collapsed;
            })
          }
          onKeyDown={(e) => {
            if (
              e.target === e.currentTarget &&
              ["Enter", " "].includes(e.key)
            ) {
              e.preventDefault();
              e.currentTarget.click();
            }
          }}
          role="button"
          tabIndex={0}
        >
          <div className="onboarding-card-title-row">
            <span className="onboarding-card-title">Get started</span>
            <span className="onboarding-count" id="onboardingCount">
              {count + "/6"}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            id="onboardingCollapseBtn"
            data-tooltip="Toggle setup guide"
            data-tooltip-pos="left"
            aria-label="Collapse setup guide"
            style={{ height: "24px", padding: "0 6px" }}
          >
            <svg
              id="onboardingChevron"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
        <div className="onboarding-progress-track">
          <div
            className="onboarding-progress-fill"
            id="onboardingProgressFill"
            style={{ width: (count * 100) / 6 + "%" }}
          ></div>
        </div>
        <div className="onboarding-steps-list" id="onboardingStepsList">
          <Steps />
        </div>
      </section>
    </div>
  );
}
