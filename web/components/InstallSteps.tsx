/** Properties of the steps. */
interface InstallStepsProps {
  id: string;
  title: string;
  steps: string[];
  /** Name of the button that closes the window. */
  done: string;
}

/** Window with the steps of the installation in Safari. */
export function InstallSteps({ id, title, steps, done }: InstallStepsProps) {
  return (
    <dialog id={id} aria-label={title} className="ui-dialog">
      <h2 className="ui-dialog-title">{title}</h2>
      <ol className="flex list-decimal flex-col gap-2 pl-5">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <form method="dialog" className="ui-dialog-buttons">
        <button type="submit" className="ui-button ui-button-primary">
          {done}
        </button>
      </form>
    </dialog>
  );
}
