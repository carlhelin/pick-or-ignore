interface BubbleMachineProps {
  running: boolean;
  onToggle: () => void;
}

const tankBubbles = ["one", "two", "three", "four", "five"] as const;

/** Decorative bubble machine with its ON/OFF rocker switch. */
export function BubbleMachine({ running, onToggle }: BubbleMachineProps) {
  return (
    <div className={`bubble-machine${running ? " machine-running" : ""}`}>
      <div className="machine-nozzle"><span /></div>
      <div className="machine-tank">
        {tankBubbles.map((name) => <span key={name} className={`tank-bubble tank-bubble-${name}`} />)}
      </div>
      <div className="machine-base">
        <div className="machine-face">
          <span className="machine-eye" />
          <span className="machine-eye" />
          <span className="machine-mouth" />
        </div>
      </div>
      <button
        className={`power-switch${running ? " switch-on" : ""}`}
        type="button"
        role="switch"
        aria-checked={running}
        aria-label={running ? "Turn bubble machine off" : "Turn bubble machine on"}
        onClick={onToggle}
      >
        <span className="switch-label switch-on-label">ON</span>
        <span className="switch-track" aria-hidden="true">
          <span className="switch-screw switch-screw-top" />
          <span className="switch-rocker" />
          <span className="switch-screw switch-screw-bottom" />
        </span>
        <span className="switch-label switch-off-label">OFF</span>
      </button>
    </div>
  );
}
