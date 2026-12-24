import { ACTION_BUTTON, WINDOW } from "@/lib/styles";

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
    <dialog id={id} aria-label={title} className={`max-w-dialog ${WINDOW}`}>
      <h2 className="text-lg">{title}</h2>
      <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <form method="dialog" className="mt-6">
        <button type="submit" className={ACTION_BUTTON}>
          {done}
        </button>
      </form>
    </dialog>
  );
}
